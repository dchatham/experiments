/**
 * QuarterlyTaxWorkflow.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Gestor's Quarterly Tax Compliance Workspace
 *
 * Implements the full 8-phase state machine for the Spanish fiscal calendar:
 *   Phase 0 → Portfolio Dashboard + urgency banners
 *   Phase 1 → Carpeta abierta (auto, Day 1)
 *   Phase 2 → Recopilación omnicanal (WhatsApp + Web)
 *   Phase 3 → Revisión y triage del gestor
 *   Phase 4 → Resolución de incidencias
 *   Phase 5 → Exportación Inmatic + bloqueo "Procesado"
 *   Phase 6 → Revisión y aprobación fiscal del cliente
 *   Phase 7 → Cierre definitivo y archivo
 *   Phase 8 → Histórico (read-only)
 *
 * DATA SCHEMA — key types exported at bottom for API layer integration:
 *   TaxDocument, Incidence, WhatsAppMessage, QuarterlyFolder
 *
 * OMNICHANNEL INTERACTION MAP:
 *   Client → [WhatsApp / Web Portal] → OCR Engine → Document Store → Gestor Backoffice
 *   Gestor → [Flag + reason] → WhatsApp Template (auto-send) → Client
 *   Client → [Reply / re-upload via WhatsApp] → Incidence resolved → Gestor notified
 *   Gestor → [Approve + Tax Summary] → Magic Link → Client approval → AEAT submission
 *
 * WHATSAPP TEMPLATES (Spanish, BSP-compliant):
 *   candosa_q_open:       "¡Hola {{1}}! 📋 Tu carpeta fiscal *{{2}} {{3}}* ya está abierta.
 *                          Tienes hasta el *{{4}}* para subir tus documentos. ¡Recuerda facturas
 *                          de ventas y compras! Responde con tus documentos cuando estés listo."
 *   candosa_q_reminder:   "⏰ Recordatorio: Quedan *{{1}} días* para la fecha límite de entrega
 *                          ({{2}}). Aún faltan {{3}} documentos. Súbelos aquí ➜ {{4}}"
 *   candosa_q_incidence:  "⚠️ Hemos revisado tus documentos y encontramos una incidencia en
 *                          *{{1}}*: {{2}}. ¿Puedes enviarnos la versión corregida? Gracias 🙏"
 *   candosa_q_approval:   "✅ Tu declaración trimestral está lista. Resumen: IVA {{1}}€ |
 *                          IRPF {{2}}€. Pulsa el enlace para seleccionar la forma de pago y
 *                          aprobar: {{3}} — Plazo: {{4}}"
 *   candosa_q_closed:     "🗂️ ¡Listo! Tu declaración *{{1}} {{2}}* ha sido presentada. El
 *                          justificante está disponible en tu portal Candosa."
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  AlertTriangle, AlertCircle, CheckCircle, Clock, Upload, Download,
  FolderOpen, Archive, History, LayoutGrid, MessageSquare, FileText,
  Search, Flag, MoreVertical, ChevronDown, ChevronRight, X, Send,
  Paperclip, Eye, Check, Filter, Bell,
  LogOut, User, Zap, Package, Lock, ExternalLink, Plus,
  Phone, Calendar
} from 'lucide-react';
import { ThemeToggle, VersionSwitcher } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import { cn } from '../utils/cn';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types & Interfaces ────────────────────────────────────────────────────────

export type WorkflowPhase = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DocSource = 'whatsapp' | 'web' | 'email' | 'api';
export type DocStatus = 'pending' | 'ocr_processing' | 'ready' | 'flagged' | 'approved' | 'rejected' | 'processed';
export type DocCategory = 'ventas' | 'compras' | 'nominas' | 'otros';
export type IncidenceType = 'missing_field' | 'blurry' | 'wrong_document' | 'date_mismatch' | 'amount_mismatch';

export interface TaxDocument {
  id: string;
  name: string;
  source: DocSource;
  category: DocCategory;
  status: DocStatus;
  uploadedAt: Date;
  size: string;
  ocrConfidence?: number;
  flagReason?: string;
  whatsappMsgId?: string;
  sender?: string;
  nif?: string;
  amount?: number;
  invoiceDate?: string;
}

export interface Incidence {
  id: string;
  documentId: string;
  type: IncidenceType;
  message: string;
  status: 'open' | 'resolved' | 'pending_client';
  createdAt: Date;
  resolvedAt?: Date;
  gestorNote?: string;
}

export interface WhatsAppMessage {
  id: string;
  direction: 'inbound' | 'outbound';
  type: 'text' | 'document' | 'image' | 'template';
  content: string;
  timestamp: Date;
  documentRef?: string;
  status?: 'sent' | 'delivered' | 'read';
  templateId?: string;
}

export interface TaxSummary {
  ivaRepercutido: number;
  ivaSoportado: number;
  ivaAPagar: number;
  irpfRetenido: number;
  baseImponible: number;
  cuotaIRPF: number;
  paymentStrategy?: 'domiciliacion' | 'ingreso_directo' | 'aplazamiento';
  approvedAt?: Date;
}

export interface QuarterlyFolder {
  clientId: string;
  clientName: string;
  nif: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  year: number;
  phase: WorkflowPhase;
  uploadDeadline: Date;
  filingDeadline: Date;
  documents: TaxDocument[];
  incidences: Incidence[];
  whatsappThread: WhatsAppMessage[];
  gestor: string;
  gestorAvatar: string;
  taxSummary?: TaxSummary;
  closedAt?: Date;
}

// ─── Phase Definitions ─────────────────────────────────────────────────────────

interface PhaseInfo {
  id: WorkflowPhase;
  keyEN: string;
  labelES: string;
  labelEN: string;
  icon: React.ElementType;
  color: string;
}

const PHASES: PhaseInfo[] = [
  { id: 0, keyEN: 'portfolio',    labelES: 'Portfolio',      labelEN: 'Portfolio',    icon: LayoutGrid,   color: 'text-gray-500' },
  { id: 1, keyEN: 'open',         labelES: 'Apertura',       labelEN: 'Opening',      icon: FolderOpen,   color: 'text-blue-500' },
  { id: 2, keyEN: 'collection',   labelES: 'Recopilación',   labelEN: 'Collection',   icon: Upload,       color: 'text-amber-500' },
  { id: 3, keyEN: 'review',       labelES: 'Revisión',       labelEN: 'Review',       icon: Search,       color: 'text-violet-500' },
  { id: 4, keyEN: 'incidences',   labelES: 'Incidencias',    labelEN: 'Incidences',   icon: AlertTriangle,color: 'text-red-500' },
  { id: 5, keyEN: 'export',       labelES: 'Exportación',    labelEN: 'Export',       icon: Package,      color: 'text-candosa-orange' },
  { id: 6, keyEN: 'approval',     labelES: 'Aprobación',     labelEN: 'Approval',     icon: CheckCircle,  color: 'text-emerald-500' },
  { id: 7, keyEN: 'closing',      labelES: 'Cierre',         labelEN: 'Closing',      icon: Archive,      color: 'text-gray-600' },
  { id: 8, keyEN: 'history',      labelES: 'Histórico',      labelEN: 'History',      icon: History,      color: 'text-gray-400' },
];

// ─── Mock Data ─────────────────────────────────────────────────────────────────

const NOW = new Date('2026-02-26T10:00:00');
const Q1_UPLOAD_DEADLINE = new Date('2026-04-05T23:59:00');
const Q1_FILING_DEADLINE = new Date('2026-04-20T23:59:00');
// Q1_DD_DEADLINE = April 15 (domiciliación cut-off, surfaced in payment strategy UI)

const mockDocuments = (phase: WorkflowPhase): TaxDocument[] => {
  const base: TaxDocument[] = [
    {
      id: 'doc-001', name: 'Factura_Venta_FV2026-001.pdf',
      source: 'whatsapp', category: 'ventas', status: phase >= 3 ? 'ready' : 'ocr_processing',
      uploadedAt: new Date('2026-02-20T09:15:00'), size: '284 KB',
      ocrConfidence: 96, sender: 'Juan García', nif: 'B-12345678',
      amount: 4840.00, invoiceDate: '2026-02-15',
    },
    {
      id: 'doc-002', name: 'Factura_Venta_FV2026-002.pdf',
      source: 'web', category: 'ventas', status: phase >= 3 ? 'ready' : 'pending',
      uploadedAt: new Date('2026-02-21T14:30:00'), size: '156 KB',
      ocrConfidence: 99, sender: 'Portal Web', nif: 'B-12345678',
      amount: 2420.00, invoiceDate: '2026-02-18',
    },
    {
      id: 'doc-003', name: 'Factura_Compra_FC2026-017.jpg',
      source: 'whatsapp', category: 'compras', status: phase >= 4 ? 'flagged' : phase >= 3 ? 'flagged' : 'ready',
      uploadedAt: new Date('2026-02-22T11:00:00'), size: '2.1 MB',
      ocrConfidence: 61, sender: 'María López', flagReason: 'Imagen borrosa — no se puede leer el NIF del emisor.',
      amount: 847.80, invoiceDate: '2026-02-10',
    },
    {
      id: 'doc-004', name: 'Ticket_Gasolinera_REP.jpg',
      source: 'whatsapp', category: 'compras', status: 'ready',
      uploadedAt: new Date('2026-02-23T08:45:00'), size: '890 KB',
      ocrConfidence: 88, sender: 'Juan García',
      amount: 124.50, invoiceDate: '2026-02-22',
    },
    {
      id: 'doc-005', name: 'Factura_Compra_Hosting.pdf',
      source: 'email', category: 'compras', status: phase >= 5 ? 'processed' : 'approved',
      uploadedAt: new Date('2026-02-19T16:20:00'), size: '445 KB',
      ocrConfidence: 100, nif: 'A-99887766',
      amount: 290.40, invoiceDate: '2026-02-01',
    },
    {
      id: 'doc-006', name: 'Nomina_Feb2026_JG.pdf',
      source: 'web', category: 'nominas', status: 'ready',
      uploadedAt: new Date('2026-02-25T10:00:00'), size: '320 KB',
      ocrConfidence: 97, sender: 'Portal Web',
      amount: 2100.00, invoiceDate: '2026-02-28',
    },
  ];
  return base;
};

const mockWhatsApp = (): WhatsAppMessage[] => [
  {
    id: 'wa-001', direction: 'outbound', type: 'template',
    content: '¡Hola Juan! 📋 Tu carpeta fiscal *Q1 2026* ya está abierta. Tienes hasta el *5 de abril* para subir tus documentos. ¡Recuerda facturas de ventas y compras! Responde con tus documentos cuando estés listo.',
    timestamp: new Date('2026-02-01T09:00:00'), status: 'read', templateId: 'candosa_q_open',
  },
  {
    id: 'wa-002', direction: 'inbound', type: 'document',
    content: 'Aquí os mando las facturas de ventas de enero',
    timestamp: new Date('2026-02-20T09:14:00'), documentRef: 'doc-001',
  },
  {
    id: 'wa-003', direction: 'outbound', type: 'text',
    content: '✅ Recibido. Estamos procesando la factura FV2026-001. Te confirmaremos en breve.',
    timestamp: new Date('2026-02-20T09:20:00'), status: 'read',
  },
  {
    id: 'wa-004', direction: 'inbound', type: 'document',
    content: 'Y esta de compras, espero que se vea bien',
    timestamp: new Date('2026-02-22T11:00:00'), documentRef: 'doc-003',
  },
  {
    id: 'wa-005', direction: 'outbound', type: 'template',
    content: '⚠️ Hemos revisado tus documentos y encontramos una incidencia en *Factura_Compra_FC2026-017.jpg*: Imagen borrosa — no se puede leer el NIF del emisor. ¿Puedes enviarnos la versión corregida? Gracias 🙏',
    timestamp: new Date('2026-02-22T14:30:00'), status: 'read', templateId: 'candosa_q_incidence',
  },
  {
    id: 'wa-006', direction: 'inbound', type: 'text',
    content: 'Perdona, ahora mismo os mando la foto mejor',
    timestamp: new Date('2026-02-22T18:45:00'),
  },
];

const mockIncidences = (): Incidence[] => [
  {
    id: 'inc-001', documentId: 'doc-003', type: 'blurry',
    message: 'Imagen borrosa — no se puede leer el NIF del emisor.',
    status: 'pending_client', createdAt: new Date('2026-02-22T14:30:00'),
    gestorNote: 'Solicitado al cliente por WhatsApp. Esperando reenvío.',
  },
];

const MOCK_CLIENTS: QuarterlyFolder[] = [
  {
    clientId: 'cli-001', clientName: 'Juan García Autónomos', nif: '12345678A',
    quarter: 'Q1', year: 2026, phase: 3,
    uploadDeadline: Q1_UPLOAD_DEADLINE, filingDeadline: Q1_FILING_DEADLINE,
    documents: mockDocuments(3), incidences: mockIncidences(), whatsappThread: mockWhatsApp(),
    gestor: 'Ana Martínez', gestorAvatar: 'AM',
  },
  {
    clientId: 'cli-002', clientName: 'TechStart Solutions S.L.', nif: 'B-87654321',
    quarter: 'Q1', year: 2026, phase: 2,
    uploadDeadline: Q1_UPLOAD_DEADLINE, filingDeadline: Q1_FILING_DEADLINE,
    documents: mockDocuments(2), incidences: [], whatsappThread: mockWhatsApp().slice(0, 2),
    gestor: 'Carlos Vega', gestorAvatar: 'CV',
  },
  {
    clientId: 'cli-003', clientName: 'Restaurante El Patio S.L.', nif: 'B-11223344',
    quarter: 'Q1', year: 2026, phase: 5,
    uploadDeadline: Q1_UPLOAD_DEADLINE, filingDeadline: Q1_FILING_DEADLINE,
    documents: mockDocuments(5).map(d => ({ ...d, status: 'processed' as DocStatus })),
    incidences: [], whatsappThread: mockWhatsApp(),
    gestor: 'Ana Martínez', gestorAvatar: 'AM',
    taxSummary: { ivaRepercutido: 14520.00, ivaSoportado: 6320.00, ivaAPagar: 8200.00, irpfRetenido: 1840.00, baseImponible: 69600.00, cuotaIRPF: 10440.00 },
  },
  {
    clientId: 'cli-004', clientName: 'Clínica Dental Sonrisa', nif: 'B-55667788',
    quarter: 'Q1', year: 2026, phase: 6,
    uploadDeadline: Q1_UPLOAD_DEADLINE, filingDeadline: Q1_FILING_DEADLINE,
    documents: mockDocuments(6).map(d => ({ ...d, status: 'approved' as DocStatus })),
    incidences: [], whatsappThread: mockWhatsApp(),
    gestor: 'Carlos Vega', gestorAvatar: 'CV',
    taxSummary: { ivaRepercutido: 9240.00, ivaSoportado: 3120.00, ivaAPagar: 6120.00, irpfRetenido: 920.00, baseImponible: 44000.00, cuotaIRPF: 6600.00 },
  },
  {
    clientId: 'cli-005', clientName: 'Consultoría Orbea & Asoc.', nif: 'B-99001122',
    quarter: 'Q4', year: 2025, phase: 8,
    uploadDeadline: new Date('2026-01-05'), filingDeadline: new Date('2026-01-30'),
    documents: mockDocuments(8).map(d => ({ ...d, status: 'processed' as DocStatus })),
    incidences: [], whatsappThread: mockWhatsApp(),
    gestor: 'Ana Martínez', gestorAvatar: 'AM',
    closedAt: new Date('2026-01-18'),
  },
];

// ─── Translations ──────────────────────────────────────────────────────────────

const t = {
  en: {
    pageTitle: 'Quarterly Tax Workflow',
    portfolio: 'Portfolio',
    phase: 'Phase',
    all: 'All',
    ventas: 'Sales',
    compras: 'Purchases',
    nominas: 'Payroll',
    incidencias: 'Incidences',
    otros: 'Other',
    document: 'Document',
    source: 'Source',
    ocr: 'OCR',
    status: 'Status',
    date: 'Date',
    actions: 'Actions',
    uploadDeadline: 'Upload Deadline',
    filingDeadline: 'Filing Deadline',
    daysLeft: 'days left',
    urgentAlert: 'Urgent — deadline approaching',
    newQuarter: 'New Quarter Open',
    selectClient: 'Select a client from the portfolio to view their workspace',
    bulkApprove: 'Approve',
    bulkFlag: 'Flag',
    bulkDownload: 'Download ZIP',
    selected: 'selected',
    sendReminder: 'Send Reminder',
    exportInmatic: 'Export to Inmatic',
    sendApproval: 'Send for Approval',
    finalClose: 'Final Close',
    whatsappInbox: 'WhatsApp Inbox',
    typeMessage: 'Type a message…',
    send: 'Send',
    template: 'Template',
    incidences: 'Incidences',
    openIncidences: 'Open incidences',
    resolve: 'Resolve',
    taxSummary: 'Tax Summary',
    ivaRepercutido: 'Output VAT',
    ivaSoportado: 'Input VAT',
    ivaAPagar: 'VAT Payable',
    irpf: 'IRPF Withholding',
    baseImponible: 'Taxable Base',
    paymentStrategy: 'Payment Strategy',
    domiciliacion: 'Direct Debit (by 15th)',
    ingresoDirecto: 'Bank Transfer',
    aplazamiento: 'Payment Plan',
    sendToClient: 'Send to Client',
    closeAndArchive: 'Close & Archive',
    quarter: 'Quarter',
    daysToUpload: 'days to upload deadline',
    daysToFiling: 'days to filing deadline',
    readOnly: 'Read-only — period closed',
    backToPortfolio: 'Back to Portfolio',
    gestor: 'Assigned Gestor',
    clientNif: 'NIF',
    docsReady: 'Ready',
    docsTotal: 'Total docs',
    openIncidence: 'Open incidence',
    phase2Info: 'Waiting for client to upload documents',
    phase3Info: 'Review and triage uploaded documents',
    phase5Info: 'Download Inmatic ZIP — documents will be locked',
    phase6Info: 'Client approval pending',
    phase7Info: 'Period closed',
    noDocs: 'No documents uploaded yet',
    noDocsDesc: 'Documents will appear here once the client uploads via WhatsApp or the portal',
  },
  es: {
    pageTitle: 'Flujo Fiscal Trimestral',
    portfolio: 'Cartera',
    phase: 'Fase',
    all: 'Todos',
    ventas: 'Ventas',
    compras: 'Compras',
    nominas: 'Nóminas',
    incidencias: 'Incidencias',
    otros: 'Otros',
    document: 'Documento',
    source: 'Origen',
    ocr: 'OCR',
    status: 'Estado',
    date: 'Fecha',
    actions: 'Acciones',
    uploadDeadline: 'Límite de entrega',
    filingDeadline: 'Fecha de presentación',
    daysLeft: 'días',
    urgentAlert: 'Urgente — se acerca el plazo',
    newQuarter: 'Nuevo Trimestre Abierto',
    selectClient: 'Selecciona un cliente para ver su espacio de trabajo',
    bulkApprove: 'Aprobar',
    bulkFlag: 'Marcar incidencia',
    bulkDownload: 'Descargar ZIP',
    selected: 'seleccionados',
    sendReminder: 'Enviar recordatorio',
    exportInmatic: 'Exportar a Inmatic',
    sendApproval: 'Enviar para aprobación',
    finalClose: 'Cierre definitivo',
    whatsappInbox: 'Bandeja WhatsApp',
    typeMessage: 'Escribe un mensaje…',
    send: 'Enviar',
    template: 'Plantilla',
    incidences: 'Incidencias',
    openIncidences: 'Incidencias abiertas',
    resolve: 'Resolver',
    taxSummary: 'Resumen Fiscal',
    ivaRepercutido: 'IVA repercutido',
    ivaSoportado: 'IVA soportado',
    ivaAPagar: 'IVA a pagar',
    irpf: 'Retenciones IRPF',
    baseImponible: 'Base imponible',
    paymentStrategy: 'Forma de pago',
    domiciliacion: 'Domiciliación (hasta el 15)',
    ingresoDirecto: 'Ingreso en cuenta',
    aplazamiento: 'Aplazamiento',
    sendToClient: 'Enviar al cliente',
    closeAndArchive: 'Cerrar y archivar',
    quarter: 'Trimestre',
    daysToUpload: 'días para el límite de entrega',
    daysToFiling: 'días para la presentación',
    readOnly: 'Solo lectura — período cerrado',
    backToPortfolio: 'Volver a la cartera',
    gestor: 'Gestor asignado',
    clientNif: 'NIF',
    docsReady: 'Listos',
    docsTotal: 'Total docs',
    openIncidence: 'Con incidencia',
    phase2Info: 'Esperando a que el cliente suba documentación',
    phase3Info: 'Revisa y clasifica los documentos recibidos',
    phase5Info: 'Descarga el ZIP para Inmatic — los documentos quedarán bloqueados',
    phase6Info: 'Pendiente de aprobación del cliente',
    phase7Info: 'Período cerrado',
    noDocs: 'Sin documentos aún',
    noDocsDesc: 'Los documentos aparecerán aquí cuando el cliente los suba por WhatsApp o el portal',
  },
} as const;

// ─── Small Helper Components ───────────────────────────────────────────────────

const SourceBadge: React.FC<{ source: DocSource }> = ({ source }) => {
  const configs: Record<DocSource, { label: string; classes: string; icon?: string }> = {
    whatsapp: { label: 'WhatsApp', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800' },
    web:      { label: 'Portal',    classes: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' },
    email:    { label: 'Email',     classes: 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700' },
    api:      { label: 'API',       classes: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/20 dark:text-violet-400 dark:border-violet-800' },
  };
  const c = configs[source];
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border', c.classes)}>
      {source === 'whatsapp' && <span className="mr-1">📱</span>}
      {c.label}
    </span>
  );
};

const StatusBadge: React.FC<{ status: DocStatus; lang: 'en' | 'es' }> = ({ status, lang }) => {
  const configs: Record<DocStatus, { labelES: string; labelEN: string; classes: string }> = {
    pending:       { labelES: 'Pendiente',   labelEN: 'Pending',    classes: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800' },
    ocr_processing:{ labelES: 'Procesando',  labelEN: 'Processing', classes: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' },
    ready:         { labelES: 'Listo',       labelEN: 'Ready',      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800' },
    flagged:       { labelES: 'Incidencia',  labelEN: 'Flagged',    classes: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800' },
    approved:      { labelES: 'Aprobado',    labelEN: 'Approved',   classes: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700' },
    rejected:      { labelES: 'Rechazado',   labelEN: 'Rejected',   classes: 'bg-gray-100 text-gray-600 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700' },
    processed:     { labelES: 'Procesado',   labelEN: 'Processed',  classes: 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600' },
  };
  const c = configs[status];
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border', c.classes)}>
      {status === 'flagged' && <AlertCircle size={10} />}
      {status === 'ready' && <Check size={10} />}
      {status === 'approved' && <CheckCircle size={10} />}
      {status === 'processed' && <Lock size={10} />}
      {lang === 'es' ? c.labelES : c.labelEN}
    </span>
  );
};

const OcrBar: React.FC<{ confidence: number }> = ({ confidence }) => {
  const color = confidence >= 90 ? 'bg-emerald-500' : confidence >= 70 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${confidence}%` }} />
      </div>
      <span className={cn('text-xs font-medium tabular-nums',
        confidence >= 90 ? 'text-emerald-600 dark:text-emerald-400'
        : confidence >= 70 ? 'text-amber-600 dark:text-amber-400'
        : 'text-red-600 dark:text-red-400'
      )}>
        {confidence}%
      </span>
    </div>
  );
};

const daysUntil = (date: Date): number =>
  Math.ceil((date.getTime() - NOW.getTime()) / (1000 * 60 * 60 * 24));

const fmtDate = (d: Date): string =>
  d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

const fmtTime = (d: Date): string =>
  d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

const fmtCurrency = (n: number): string =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);

// ─── Phase Tracker ─────────────────────────────────────────────────────────────

const PhaseTracker: React.FC<{ current: WorkflowPhase; lang: 'en' | 'es' }> = ({ current, lang }) => {
  const visiblePhases = PHASES.filter(p => p.id >= 1 && p.id <= 7);
  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-1">
      {visiblePhases.map((phase, i) => {
        const isCompleted = current > phase.id;
        const isActive = current === phase.id;
        const Icon = phase.icon;
        return (
          <React.Fragment key={phase.id}>
            <div className="flex flex-col items-center min-w-[72px]">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all',
                isCompleted ? 'bg-candosa-orange border-candosa-orange text-white' :
                isActive     ? 'bg-white dark:bg-gray-800 border-candosa-orange text-candosa-orange shadow-sm' :
                               'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-400'
              )}>
                {isCompleted ? <Check size={14} /> : <Icon size={14} />}
              </div>
              <span className={cn('mt-1 text-[10px] font-medium text-center leading-tight w-16',
                isActive    ? 'text-gray-900 dark:text-white' :
                isCompleted ? 'text-candosa-orange' :
                              'text-gray-400 dark:text-gray-500'
              )}>
                {lang === 'es' ? phase.labelES : phase.labelEN}
              </span>
            </div>
            {i < visiblePhases.length - 1 && (
              <div className={cn('flex-1 min-w-[16px] h-0.5 mb-5',
                current > phase.id ? 'bg-candosa-orange' : 'bg-gray-200 dark:bg-gray-700'
              )} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ─── Deadline Banner ───────────────────────────────────────────────────────────

const DeadlineBanner: React.FC<{
  folder: QuarterlyFolder;
  lang: 'en' | 'es';
}> = ({ folder, lang }) => {
  const tr = t[lang];
  const uploadDays = daysUntil(folder.uploadDeadline);
  const filingDays = daysUntil(folder.filingDeadline);

  if (folder.phase >= 7) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <Lock size={14} className="text-gray-500" />
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{tr.readOnly}</span>
      </div>
    );
  }

  if (uploadDays <= 0 || filingDays <= 0) {
    return (
      <div className="flex items-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <AlertCircle size={16} className="text-red-600 dark:text-red-400 shrink-0" />
        <span className="text-sm font-semibold text-red-700 dark:text-red-400">{tr.urgentAlert}</span>
        <span className="text-xs text-red-600 dark:text-red-400 ml-1">
          {tr.filingDeadline}: {fmtDate(folder.filingDeadline)}
        </span>
      </div>
    );
  }

  const urgency = filingDays <= 5 ? 'red' : uploadDays <= 5 ? 'amber' : 'blue';
  const colors = {
    red:   'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
    amber: 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800',
    blue:  'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800',
  };
  const textColors = {
    red:   'text-red-700 dark:text-red-400',
    amber: 'text-amber-700 dark:text-amber-400',
    blue:  'text-blue-700 dark:text-blue-400',
  };
  const iconColors = {
    red:   'text-red-600 dark:text-red-400',
    amber: 'text-amber-600 dark:text-amber-400',
    blue:  'text-blue-600 dark:text-blue-400',
  };
  const Icon = urgency === 'red' ? AlertCircle : urgency === 'amber' ? AlertTriangle : Calendar;

  return (
    <div className={cn('flex items-center gap-3 px-4 py-2.5 border rounded-lg', colors[urgency])}>
      <Icon size={16} className={cn('shrink-0', iconColors[urgency])} />
      <div className="flex items-center gap-4 flex-wrap">
        <span className={cn('text-sm font-medium', textColors[urgency])}>
          {tr.uploadDeadline}: <strong>{fmtDate(folder.uploadDeadline)}</strong>
          {uploadDays > 0 && <span className="ml-1 font-normal">({uploadDays} {tr.daysLeft})</span>}
        </span>
        <span className="w-px h-4 bg-current opacity-20" />
        <span className={cn('text-sm font-medium', textColors[urgency])}>
          {tr.filingDeadline}: <strong>{fmtDate(folder.filingDeadline)}</strong>
          {filingDays > 0 && <span className="ml-1 font-normal">({filingDays} {tr.daysLeft})</span>}
        </span>
        {urgency !== 'blue' && (
          <>
            <span className="w-px h-4 bg-current opacity-20" />
            <span className={cn('text-xs font-semibold uppercase tracking-wide', textColors[urgency])}>
              {tr.urgentAlert}
            </span>
          </>
        )}
      </div>
    </div>
  );
};

// ─── Document Table ────────────────────────────────────────────────────────────

// ─── Filter group definitions ──────────────────────────────────────────────────

interface FilterGroupDef {
  id: string;
  labelES: string;
  labelEN: string;
  statuses: { key: DocStatus; labelES: string; labelEN: string }[];
}

const FILTER_GROUPS: FilterGroupDef[] = [
  {
    id: 'onboarding',
    labelES: 'Onboarding',
    labelEN: 'Onboarding',
    statuses: [
      { key: 'pending',        labelES: 'Pendiente',      labelEN: 'Pending' },
      { key: 'ocr_processing', labelES: 'OCR en proceso', labelEN: 'OCR Processing' },
      { key: 'ready',          labelES: 'Listo',          labelEN: 'Ready' },
    ],
  },
  {
    id: 'accounting',
    labelES: 'Contabilidad',
    labelEN: 'Accounting',
    statuses: [
      { key: 'flagged',   labelES: 'Con incidencia', labelEN: 'Flagged' },
      { key: 'approved',  labelES: 'Aprobado',       labelEN: 'Approved' },
      { key: 'rejected',  labelES: 'Rechazado',      labelEN: 'Rejected' },
    ],
  },
  {
    id: 'offboarding',
    labelES: 'Offboarding',
    labelEN: 'Offboarding',
    statuses: [
      { key: 'processed', labelES: 'Procesado', labelEN: 'Processed' },
    ],
  },
];

// ─── Filter types ──────────────────────────────────────────────────────────────

interface DocFilters {
  statuses: Set<DocStatus>;
}

const activeFilterCount = (f: DocFilters): number => f.statuses.size;

// ─── DocumentTable ─────────────────────────────────────────────────────────────

const DocumentTable: React.FC<{
  folder: QuarterlyFolder;
  lang: 'en' | 'es';
  onFlagDoc: (docId: string, reason: string) => void;
  onApproveDoc: (docId: string) => void;
}> = ({ folder, lang, onFlagDoc, onApproveDoc }) => {
  const tr = t[lang];
  const [activeTab, setActiveTab] = useState<'all' | DocCategory | 'incidencias'>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showFlagModal, setShowFlagModal] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<DocFilters>({ statuses: new Set() });
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(['onboarding', 'accounting', 'offboarding']));

  const tabs = [
    { key: 'all' as const,          label: tr.all },
    { key: 'ventas' as const,        label: tr.ventas },
    { key: 'compras' as const,       label: tr.compras },
    { key: 'nominas' as const,       label: tr.nominas },
    { key: 'incidencias' as const,   label: tr.incidencias },
  ];

  const filterCount = activeFilterCount(filters);

  const toggleStatus = (key: DocStatus) => {
    setFilters(prev => {
      const next = new Set(prev.statuses);
      next.has(key) ? next.delete(key) : next.add(key);
      return { statuses: next };
    });
  };

  const toggleGroup = (groupId: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      next.has(groupId) ? next.delete(groupId) : next.add(groupId);
      return next;
    });
  };

  const clearFilters = () => setFilters({ statuses: new Set() });

  const filtered = useMemo(() => {
    let docs =
      activeTab === 'all'         ? folder.documents :
      activeTab === 'incidencias' ? folder.documents.filter(d => d.status === 'flagged' || d.status === 'rejected') :
      folder.documents.filter(d => d.category === activeTab);
    if (filters.statuses.size > 0)
      docs = docs.filter(d => filters.statuses.has(d.status));
    return docs;
  }, [folder.documents, activeTab, filters]);

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(d => d.id)));
  };

  const isLocked = folder.phase >= 5;

  const countByStatus = useMemo(() => ({
    ready:    folder.documents.filter(d => d.status === 'ready' || d.status === 'approved').length,
    flagged:  folder.documents.filter(d => d.status === 'flagged').length,
    pending:  folder.documents.filter(d => d.status === 'pending' || d.status === 'ocr_processing').length,
  }), [folder.documents]);


  return (
    <div className="flex flex-col h-full">
      {/* Stats + toolbar row */}
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
          <CheckCircle size={13} className="text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{countByStatus.ready} {tr.docsReady}</span>
        </div>
        {countByStatus.flagged > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <AlertCircle size={13} className="text-red-600 dark:text-red-400" />
            <span className="text-xs font-medium text-red-700 dark:text-red-300">{countByStatus.flagged} {tr.openIncidence}</span>
          </div>
        )}
        {countByStatus.pending > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <Clock size={13} className="text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-medium text-amber-700 dark:text-amber-300">{countByStatus.pending} Pendiente</span>
          </div>
        )}
        <div className="ml-auto flex items-center gap-2">
          {filterCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-xs text-candosa-orange hover:underline font-medium"
            >
              {lang === 'es' ? 'Limpiar filtros' : 'Clear filters'}
            </button>
          )}
          <span className="text-xs text-gray-400 dark:text-gray-500">{tr.docsTotal}: {folder.documents.length}{filtered.length !== folder.documents.length && ` (${filtered.length} ${lang === 'es' ? 'filtrados' : 'filtered'})`}</span>
          <button
            onClick={() => setShowFilters(f => !f)}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors',
              showFilters || filterCount > 0
                ? 'bg-candosa-orange/10 border-candosa-orange/40 text-candosa-orange dark:bg-candosa-orange/15'
                : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
          >
            <Filter size={12} />
            {lang === 'es' ? 'Filtrar' : 'Filter'}
            {filterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-candosa-orange text-white text-[9px] font-bold flex items-center justify-center ml-0.5">
                {filterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── Filter panel ───────────────────────────────────────────────── */}
      {showFilters && (
        <div className="mb-3 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden divide-y divide-gray-200 dark:divide-gray-700">
          {FILTER_GROUPS.map(group => {
            const activeInGroup = group.statuses.filter(s => filters.statuses.has(s.key)).length;
            const isOpen = openGroups.has(group.id);
            return (
              <div key={group.id}>
                {/* Group header */}
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-3 py-2.5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                >
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wide">
                    {lang === 'es' ? group.labelES : group.labelEN}
                  </span>
                  <div className="flex items-center gap-2">
                    {activeInGroup > 0 && (
                      <span className="w-4 h-4 rounded-full bg-candosa-orange text-white text-[9px] font-bold flex items-center justify-center">
                        {activeInGroup}
                      </span>
                    )}
                    <ChevronDown size={12} className={cn('text-gray-400 transition-transform duration-150', isOpen && 'rotate-180')} />
                  </div>
                </button>
                {/* Group body */}
                {isOpen && (
                  <div className="px-3 py-2.5 bg-gray-50 dark:bg-gray-800/40 flex flex-wrap gap-1.5">
                    {group.statuses.map(opt => (
                      <button
                        key={opt.key}
                        onClick={() => toggleStatus(opt.key)}
                        className={cn(
                          'px-2.5 py-1 text-[10px] font-medium rounded-full border transition-colors',
                          filters.statuses.has(opt.key)
                            ? 'bg-candosa-orange text-white border-candosa-orange'
                            : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-candosa-orange/50'
                        )}
                      >
                        {lang === 'es' ? opt.labelES : opt.labelEN}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-3 border-b border-gray-200 dark:border-gray-700">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'px-3 py-2 text-sm font-medium border-b-2 transition-colors -mb-px',
              activeTab === tab.key
                ? 'border-candosa-orange text-candosa-orange'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            {tab.label}
            <span className={cn(
              'ml-1.5 text-xs px-1.5 py-0.5 rounded-full',
              tab.key === 'incidencias' && folder.documents.filter(d => d.status === 'flagged' || d.status === 'rejected').length > 0
                ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
            )}>
              {tab.key === 'all'
                ? folder.documents.length
                : tab.key === 'incidencias'
                  ? folder.documents.filter(d => d.status === 'flagged' || d.status === 'rejected').length
                  : folder.documents.filter(d => d.category === tab.key).length}
            </span>
          </button>
        ))}
      </div>

      {/* Bulk actions bar */}
      {selected.size > 0 && !isLocked && (
        <div className="flex items-center gap-2 px-3 py-2 mb-2 bg-candosa-orange/5 border border-candosa-orange/20 rounded-lg">
          <span className="text-xs font-medium text-candosa-orange">{selected.size} {tr.selected}</span>
          <div className="flex-1" />
          <button
            onClick={() => { selected.forEach(id => onApproveDoc(id)); setSelected(new Set()); }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors"
          >
            <Check size={12} /> {tr.bulkApprove}
          </button>
          <button
            onClick={() => setShowFlagModal('bulk')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors"
          >
            <Flag size={12} /> {tr.bulkFlag}
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-700 hover:bg-gray-800 text-white text-xs font-medium rounded-lg transition-colors">
            <Download size={12} /> {tr.bulkDownload}
          </button>
        </div>
      )}

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
            <FileText size={20} className="text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{tr.noDocs}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-xs">{tr.noDocsDesc}</p>
        </div>
      ) : (
        /* Table */
        <div className="flex-1 overflow-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
                {!isLocked && (
                  <th className="w-8 px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selected.size === filtered.length && filtered.length > 0}
                      onChange={toggleAll}
                      className="w-3.5 h-3.5 accent-candosa-orange"
                    />
                  </th>
                )}
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{tr.document}</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{tr.source}</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{tr.ocr}</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{tr.status}</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{tr.date}</th>
                <th className="px-3 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{tr.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
              {filtered.map(doc => (
                <tr
                  key={doc.id}
                  className={cn(
                    'group transition-colors',
                    selected.has(doc.id) ? 'bg-candosa-orange/5 dark:bg-candosa-orange/5' : 'hover:bg-gray-50 dark:hover:bg-gray-800/40',
                    doc.status === 'flagged' && 'bg-red-50/50 dark:bg-red-900/10 hover:bg-red-50 dark:hover:bg-red-900/20'
                  )}
                >
                  {!isLocked && (
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(doc.id)}
                        onChange={() => toggleSelect(doc.id)}
                        className="w-3.5 h-3.5 accent-candosa-orange"
                      />
                    </td>
                  )}
                  <td className="px-3 py-3 max-w-[200px]">
                    <div className="flex items-start gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0 mt-0.5">
                        <FileText size={13} className="text-gray-500 dark:text-gray-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-900 dark:text-white truncate">{doc.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs text-gray-400">{doc.size}</span>
                          {doc.amount && (
                            <>
                              <span className="text-gray-300 dark:text-gray-600">·</span>
                              <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{fmtCurrency(doc.amount)}</span>
                            </>
                          )}
                        </div>
                        {doc.status === 'flagged' && doc.flagReason && (
                          <div className="flex items-start gap-1 mt-1 p-1.5 bg-red-50 dark:bg-red-900/20 rounded border border-red-100 dark:border-red-900">
                            <AlertCircle size={10} className="text-red-500 mt-0.5 shrink-0" />
                            <span className="text-[10px] text-red-600 dark:text-red-400 leading-tight">{doc.flagReason}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <SourceBadge source={doc.source} />
                  </td>
                  <td className="px-3 py-3">
                    {doc.ocrConfidence !== undefined
                      ? <OcrBar confidence={doc.ocrConfidence} />
                      : <span className="text-xs text-gray-400">—</span>
                    }
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={doc.status} lang={lang} />
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {fmtDate(doc.uploadedAt)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200" title="Ver">
                        <Eye size={13} />
                      </button>
                      {!isLocked && doc.status !== 'approved' && doc.status !== 'processed' && (
                        <>
                          <button
                            onClick={() => onApproveDoc(doc.id)}
                            className="p-1 rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                            title="Aprobar"
                          >
                            <Check size={13} />
                          </button>
                          <button
                            onClick={() => { setShowFlagModal(doc.id); setFlagReason(''); }}
                            className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                            title="Marcar incidencia"
                          >
                            <Flag size={13} />
                          </button>
                        </>
                      )}
                      <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                        <MoreVertical size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Flag modal */}
      {showFlagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowFlagModal(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
                <Flag size={16} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                {lang === 'es' ? 'Marcar incidencia' : 'Flag document'}
              </h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              {lang === 'es'
                ? 'Describe el problema. Se notificará al cliente automáticamente por WhatsApp.'
                : 'Describe the issue. The client will be notified automatically via WhatsApp.'}
            </p>
            <textarea
              value={flagReason}
              onChange={e => setFlagReason(e.target.value)}
              placeholder={lang === 'es' ? 'Ej: Imagen borrosa, falta el NIF del emisor...' : 'E.g. Blurry image, missing issuer NIF...'}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange resize-none h-24"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowFlagModal(null)}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                {lang === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  if (flagReason.trim() && showFlagModal !== 'bulk') {
                    onFlagDoc(showFlagModal, flagReason.trim());
                  } else if (showFlagModal === 'bulk') {
                    selected.forEach(id => onFlagDoc(id, flagReason.trim()));
                    setSelected(new Set());
                  }
                  setShowFlagModal(null);
                  setFlagReason('');
                }}
                disabled={!flagReason.trim()}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                {lang === 'es' ? 'Notificar cliente' : 'Notify client'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── WhatsApp Slide-Over ───────────────────────────────────────────────────────

const WhatsAppPanel: React.FC<{
  folder: QuarterlyFolder;
  lang: 'en' | 'es';
  onClose: () => void;
}> = ({ folder, lang, onClose }) => {
  const tr = t[lang];
  const [message, setMessage] = useState('');
  const [activeSection, setActiveSection] = useState<'chat' | 'incidences'>('chat');

  const templates = [
    { id: 'reminder',  labelES: 'Recordatorio', labelEN: 'Reminder',   text: `⏰ Recordatorio: Quedan ${daysUntil(folder.uploadDeadline)} días para la fecha límite de entrega (${fmtDate(folder.uploadDeadline)}). Por favor, sube tus facturas pendientes.` },
    { id: 'request',   labelES: 'Solicitar doc.', labelEN: 'Request doc', text: '📎 Necesitamos que nos envíes el siguiente documento: ' },
    { id: 'approved',  labelES: 'Aprobado',      labelEN: 'Approved',   text: '✅ Hemos revisado toda tu documentación. Estamos preparando tu declaración.' },
    { id: 'approval_link', labelES: 'Link aprobación', labelEN: 'Approval link', text: '🔗 Tu declaración está lista para aprobar: https://portal.candosa.com/approve/...' },
  ];

  const openIncidences = folder.incidences.filter(i => i.status !== 'resolved');

  return (
    <div className="flex flex-col h-full border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center">
            <MessageSquare size={13} className="text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-900 dark:text-white">{folder.clientName}</p>
            <p className="text-[10px] text-gray-400">{tr.whatsappInbox}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
            <Phone size={14} />
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {(['chat', 'incidences'] as const).map(section => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={cn(
              'flex-1 py-2.5 text-xs font-medium transition-colors',
              activeSection === section
                ? 'border-b-2 border-candosa-orange text-candosa-orange'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            {section === 'chat'
              ? (lang === 'es' ? 'Chat' : 'Chat')
              : (lang === 'es' ? `Incidencias ${openIncidences.length > 0 ? `(${openIncidences.length})` : ''}` : `Issues ${openIncidences.length > 0 ? `(${openIncidences.length})` : ''}`)}
          </button>
        ))}
      </div>

      {activeSection === 'chat' ? (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {folder.whatsappThread.map(msg => (
              <div key={msg.id} className={cn('flex', msg.direction === 'outbound' ? 'justify-end' : 'justify-start')}>
                <div className={cn(
                  'max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed',
                  msg.direction === 'outbound'
                    ? 'bg-candosa-orange/10 dark:bg-candosa-orange/20 text-gray-800 dark:text-gray-200 rounded-tr-sm'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm',
                  msg.type === 'template' && 'border border-dashed border-current opacity-80'
                )}>
                  {msg.type === 'template' && (
                    <div className="flex items-center gap-1 mb-1 opacity-60">
                      <Zap size={9} />
                      <span className="text-[9px] font-semibold uppercase tracking-wide">Template</span>
                    </div>
                  )}
                  {msg.documentRef && (
                    <div className="flex items-center gap-1.5 mb-1.5 p-1.5 bg-white/60 dark:bg-gray-700/60 rounded-lg border border-gray-200 dark:border-gray-600">
                      <FileText size={11} className="text-gray-500 shrink-0" />
                      <span className="text-[10px] font-medium text-gray-700 dark:text-gray-300 truncate">
                        {folder.documents.find(d => d.id === msg.documentRef)?.name ?? 'documento'}
                      </span>
                    </div>
                  )}
                  <p>{msg.content}</p>
                  <div className={cn('flex items-center gap-1 mt-1', msg.direction === 'outbound' ? 'justify-end' : 'justify-start')}>
                    <span className="text-[9px] text-gray-400">{fmtTime(msg.timestamp)}</span>
                    {msg.direction === 'outbound' && msg.status && (
                      <span className="text-[9px] text-gray-400">{msg.status === 'read' ? '✓✓' : '✓'}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Template quick-send */}
          <div className="px-3 py-2 border-t border-gray-100 dark:border-gray-700">
            <div className="flex gap-1 flex-wrap">
              {templates.map(tpl => (
                <button
                  key={tpl.id}
                  onClick={() => setMessage(tpl.text)}
                  className="px-2 py-1 text-[10px] font-medium rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-candosa-orange hover:text-candosa-orange transition-colors"
                >
                  {lang === 'es' ? tpl.labelES : tpl.labelEN}
                </button>
              ))}
            </div>
          </div>

          {/* Compose */}
          <div className="px-3 py-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-end gap-2">
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 shrink-0">
                <Paperclip size={15} />
              </button>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder={tr.typeMessage}
                rows={2}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange resize-none"
              />
              <button
                onClick={() => setMessage('')}
                disabled={!message.trim()}
                className="p-2 bg-candosa-orange hover:bg-candosa-orange/90 disabled:opacity-40 text-white rounded-xl shrink-0 transition-colors"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </>
      ) : (
        /* Incidences list */
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {openIncidences.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle size={24} className="text-emerald-500 mb-2" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {lang === 'es' ? 'Sin incidencias abiertas' : 'No open incidences'}
              </p>
            </div>
          ) : (
            openIncidences.map(inc => (
              <div key={inc.id} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={14} className="text-red-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-0.5">
                        {folder.documents.find(d => d.id === inc.documentId)?.name ?? inc.documentId}
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-400">{inc.message}</p>
                      {inc.gestorNote && (
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 italic">{inc.gestorNote}</p>
                      )}
                    </div>
                  </div>
                  <span className={cn(
                    'shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full',
                    inc.status === 'pending_client'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  )}>
                    {inc.status === 'pending_client'
                      ? (lang === 'es' ? 'Esperando cliente' : 'Awaiting client')
                      : (lang === 'es' ? 'Abierta' : 'Open')}
                  </span>
                </div>
                <div className="flex gap-2 mt-2">
                  <button className="flex-1 py-1.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg border border-emerald-200 dark:border-emerald-800 transition-colors">
                    {tr.resolve}
                  </button>
                  <button className="flex-1 py-1.5 text-[10px] font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors">
                    {lang === 'es' ? 'Contactar' : 'Contact'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// ─── Tax Approval Card ─────────────────────────────────────────────────────────

const TaxApprovalCard: React.FC<{
  folder: QuarterlyFolder;
  lang: 'en' | 'es';
}> = ({ folder, lang }) => {
  const tr = t[lang];
  const [strategy, setStrategy] = useState<TaxSummary['paymentStrategy']>('domiciliacion');
  const summary = folder.taxSummary;
  if (!summary) return null;

  const strategies: { key: NonNullable<TaxSummary['paymentStrategy']>; labelES: string; labelEN: string; desc: string }[] = [
    { key: 'domiciliacion',  labelES: tr.domiciliacion,   labelEN: 'Direct Debit',    desc: lang === 'es' ? 'Cargo automático antes del 15' : 'Auto-debit before 15th' },
    { key: 'ingreso_directo', labelES: tr.ingresoDirecto, labelEN: 'Bank Transfer',   desc: lang === 'es' ? 'Transferencia hasta el 20' : 'Transfer by 20th' },
    { key: 'aplazamiento',   labelES: tr.aplazamiento,    labelEN: 'Payment Plan',    desc: lang === 'es' ? 'Solicitar fraccionamiento' : 'Request installment plan' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-4">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
          <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{tr.taxSummary}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{folder.quarter} {folder.year} · {folder.clientName}</p>
        </div>
      </div>

      {/* Summary grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { key: 'ivaRepercutido', label: tr.ivaRepercutido, value: summary.ivaRepercutido, color: 'text-gray-900 dark:text-white' },
          { key: 'ivaSoportado',   label: tr.ivaSoportado,   value: summary.ivaSoportado,   color: 'text-gray-900 dark:text-white' },
          { key: 'ivaAPagar',      label: tr.ivaAPagar,      value: summary.ivaAPagar,      color: 'text-red-600 dark:text-red-400 font-semibold' },
          { key: 'irpf',           label: tr.irpf,           value: summary.irpfRetenido,   color: 'text-gray-900 dark:text-white' },
          { key: 'base',           label: tr.baseImponible,  value: summary.baseImponible,  color: 'text-gray-900 dark:text-white' },
        ].map(row => (
          <div key={row.key} className="px-3 py-2.5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-0.5">{row.label}</p>
            <p className={cn('text-sm tabular-nums', row.color)}>{fmtCurrency(row.value)}</p>
          </div>
        ))}
      </div>

      {/* Payment strategy */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">{tr.paymentStrategy}</p>
        <div className="space-y-2">
          {strategies.map(s => (
            <label
              key={s.key}
              className={cn(
                'flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                strategy === s.key
                  ? 'border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
              )}
            >
              <input
                type="radio"
                name="strategy"
                value={s.key}
                checked={strategy === s.key}
                onChange={() => setStrategy(s.key)}
                className="mt-0.5 accent-candosa-orange"
              />
              <div>
                <p className="text-xs font-semibold text-gray-900 dark:text-white">
                  {lang === 'es' ? s.labelES : s.labelEN}
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">{s.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-candosa-orange hover:bg-candosa-orange/90 text-white text-sm font-medium rounded-lg transition-colors">
          <Send size={14} />
          {tr.sendToClient}
        </button>
        <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-medium rounded-lg transition-colors">
          <ExternalLink size={14} />
        </button>
      </div>
    </div>
  );
};

// ─── Client Sidebar ────────────────────────────────────────────────────────────

const phaseColor = (phase: WorkflowPhase): string => {
  if (phase >= 7) return 'text-gray-400 dark:text-gray-500';
  if (phase >= 5) return 'text-candosa-orange';
  if (phase >= 3) return 'text-violet-600 dark:text-violet-400';
  return 'text-amber-600 dark:text-amber-400';
};

const phaseLabel = (phase: WorkflowPhase, lang: 'en' | 'es'): string => {
  const p = PHASES.find(ph => ph.id === phase);
  if (!p) return '';
  return lang === 'es' ? p.labelES : p.labelEN;
};

const ClientSidebar: React.FC<{
  clients: QuarterlyFolder[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  lang: 'en' | 'es';
}> = ({ clients, selectedId, onSelect, lang }) => {
  const [search, setSearch] = useState('');
  const filtered = clients.filter(c =>
    c.clientName.toLowerCase().includes(search.toLowerCase()) ||
    c.nif.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={lang === 'es' ? 'Buscar cliente…' : 'Search client…'}
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.map(client => {
          const openInc = client.incidences.filter(i => i.status !== 'resolved').length;
          const isSelected = client.clientId === selectedId;
          return (
            <button
              key={client.clientId}
              onClick={() => onSelect(client.clientId)}
              className={cn(
                'w-full text-left px-3 py-3 border-b border-gray-100 dark:border-gray-800 transition-colors',
                isSelected
                  ? 'bg-candosa-orange/8 dark:bg-candosa-orange/10 border-l-2 border-l-candosa-orange'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800/40 border-l-2 border-l-transparent'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className={cn('text-xs font-semibold truncate', isSelected ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300')}>
                    {client.clientName}
                  </p>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{client.nif}</p>
                </div>
                {openInc > 0 && (
                  <span className="shrink-0 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {openInc}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <span className={cn('text-[10px] font-medium', phaseColor(client.phase))}>
                  F{client.phase}: {phaseLabel(client.phase, lang)}
                </span>
                <span className="text-[10px] text-gray-400">{client.quarter} {client.year}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ─── Phase Action Banner ───────────────────────────────────────────────────────

const PhaseActionBanner: React.FC<{
  folder: QuarterlyFolder;
  lang: 'en' | 'es';
  onPhaseAdvance: () => void;
}> = ({ folder, lang, onPhaseAdvance }) => {
  const tr = t[lang];
  const { phase } = folder;

  const configs: Partial<Record<WorkflowPhase, {
    info: string;
    actionLabel: string;
    actionIcon: React.ElementType;
    variant: 'orange' | 'emerald' | 'blue' | 'gray';
  }>> = {
    2: { info: tr.phase2Info, actionLabel: tr.sendReminder, actionIcon: Bell, variant: 'blue' },
    3: { info: tr.phase3Info, actionLabel: tr.exportInmatic, actionIcon: Package, variant: 'orange' },
    5: { info: tr.phase5Info, actionLabel: tr.sendApproval, actionIcon: Send, variant: 'emerald' },
    6: { info: tr.phase6Info, actionLabel: tr.closeAndArchive, actionIcon: Archive, variant: 'gray' },
  };

  const config = configs[phase as keyof typeof configs];
  if (!config) return null;

  const variantClasses = {
    orange:  'bg-candosa-orange/8 border-candosa-orange/30 dark:bg-candosa-orange/10 dark:border-candosa-orange/30',
    emerald: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800',
    blue:    'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800',
    gray:    'bg-gray-50 border-gray-200 dark:bg-gray-800/60 dark:border-gray-700',
  };
  const btnClasses = {
    orange:  'bg-candosa-orange hover:bg-candosa-orange/90 text-white',
    emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    blue:    'bg-blue-600 hover:bg-blue-700 text-white',
    gray:    'bg-gray-600 hover:bg-gray-700 text-white',
  };
  const textClasses = {
    orange:  'text-gray-700 dark:text-gray-300',
    emerald: 'text-emerald-700 dark:text-emerald-300',
    blue:    'text-blue-700 dark:text-blue-300',
    gray:    'text-gray-600 dark:text-gray-400',
  };

  const Icon = config.actionIcon;

  return (
    <div className={cn('flex items-center justify-between gap-3 px-4 py-3 rounded-xl border mb-4', variantClasses[config.variant])}>
      <p className={cn('text-sm', textClasses[config.variant])}>{config.info}</p>
      <button
        onClick={onPhaseAdvance}
        className={cn('flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors shrink-0', btnClasses[config.variant])}
      >
        <Icon size={14} />
        {config.actionLabel}
      </button>
    </div>
  );
};

// ─── Main Page Component ───────────────────────────────────────────────────────

export const QuarterlyTaxWorkflowV1: React.FC = () => {
  const { theme } = useTheme();
  const lang: 'en' | 'es' = 'es';
  const tr = t[lang];

  const [clients, setClients] = useState<QuarterlyFolder[]>(MOCK_CLIENTS);
  const [selectedClientId, setSelectedClientId] = useState<string | null>('cli-001');
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const selectedFolder = useMemo(
    () => clients.find(c => c.clientId === selectedClientId) ?? null,
    [clients, selectedClientId]
  );

  const handleFlagDoc = useCallback((docId: string, reason: string) => {
    setClients(prev => prev.map(client => {
      if (client.clientId !== selectedClientId) return client;
      return {
        ...client,
        documents: client.documents.map(doc =>
          doc.id === docId ? { ...doc, status: 'flagged' as DocStatus, flagReason: reason } : doc
        ),
        incidences: [
          ...client.incidences,
          {
            id: `inc-${Date.now()}`,
            documentId: docId,
            type: 'missing_field' as IncidenceType,
            message: reason,
            status: 'pending_client' as const,
            createdAt: new Date(),
            gestorNote: 'Notificado por WhatsApp automáticamente.',
          },
        ],
      };
    }));
  }, [selectedClientId]);

  const handleApproveDoc = useCallback((docId: string) => {
    setClients(prev => prev.map(client => {
      if (client.clientId !== selectedClientId) return client;
      return {
        ...client,
        documents: client.documents.map(doc =>
          doc.id === docId ? { ...doc, status: 'approved' as DocStatus } : doc
        ),
      };
    }));
  }, [selectedClientId]);

  const handlePhaseAdvance = useCallback(() => {
    setClients(prev => prev.map(client => {
      if (client.clientId !== selectedClientId) return client;
      const nextPhase = Math.min(client.phase + 1, 8) as WorkflowPhase;
      return { ...client, phase: nextPhase };
    }));
  }, [selectedClientId]);

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-950">
      {/* ── Sticky Header ──────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-4 h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
        <div className="flex items-center gap-3">
          <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-6" />
          <span className="w-px h-5 bg-gray-200 dark:bg-gray-700" />
          <nav className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <span className="hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer">
              {lang === 'es' ? 'Impuestos' : 'Taxes'}
            </span>
            <ChevronRight size={12} />
            <span className="font-semibold text-gray-900 dark:text-white">{tr.pageTitle}</span>
            {selectedFolder && (
              <>
                <ChevronRight size={12} />
                <span className="font-medium text-candosa-orange truncate max-w-[200px]">
                  {selectedFolder.clientName}
                </span>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-candosa-orange" />
          </button>
          <VersionSwitcher />
          <ThemeToggle />
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <div className="w-7 h-7 rounded-full bg-candosa-orange/15 flex items-center justify-center">
                <span className="text-xs font-semibold text-candosa-orange">AM</span>
              </div>
              <ChevronDown size={12} className="text-gray-400" />
            </button>
            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg py-1 z-50">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Ana Martínez</p>
                  <p className="text-[10px] text-gray-400">ana.martinez@candosa.com</p>
                </div>
                <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <User size={13} /> {lang === 'es' ? 'Mi perfil' : 'My profile'}
                </button>
                <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <LogOut size={13} /> {lang === 'es' ? 'Cerrar sesión' : 'Sign out'}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: client list */}
        <div className="w-60 shrink-0 overflow-hidden">
          <ClientSidebar
            clients={clients}
            selectedId={selectedClientId}
            onSelect={setSelectedClientId}
            lang={lang}
          />
        </div>

        {/* Center: workspace */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedFolder ? (
            <>
              {/* Workspace header */}
              <div className="px-5 pt-4 pb-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedFolder.clientName}</h1>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{tr.clientNif}: <strong className="text-gray-700 dark:text-gray-300">{selectedFolder.nif}</strong></span>
                      <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">{tr.gestor}: <strong className="text-gray-700 dark:text-gray-300">{selectedFolder.gestor}</strong></span>
                      <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                      <span className="text-xs font-semibold text-candosa-orange">{selectedFolder.quarter} {selectedFolder.year}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setShowWhatsApp(!showWhatsApp)}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors',
                        showWhatsApp
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400'
                          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300'
                      )}
                    >
                      <MessageSquare size={13} />
                      WhatsApp
                      {selectedFolder.incidences.filter(i => i.status !== 'resolved').length > 0 && (
                        <span className="w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center ml-1">
                          {selectedFolder.incidences.filter(i => i.status !== 'resolved').length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Deadline banner */}
                <DeadlineBanner folder={selectedFolder} lang={lang} />

                {/* Phase tracker */}
                <div className="mt-4">
                  <PhaseTracker current={selectedFolder.phase} lang={lang} />
                </div>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {/* Phase action */}
                <PhaseActionBanner folder={selectedFolder} lang={lang} onPhaseAdvance={handlePhaseAdvance} />

                {/* Phase 6: show tax approval card */}
                {selectedFolder.phase === 6 && selectedFolder.taxSummary && (
                  <TaxApprovalCard folder={selectedFolder} lang={lang} />
                )}

                {/* Document workspace */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 min-h-[400px] flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                      {lang === 'es' ? 'Documentación' : 'Documents'}
                    </h2>
                    {selectedFolder.phase < 5 && (
                      <button className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-candosa-orange hover:bg-candosa-orange/90 rounded-lg transition-colors">
                        <Plus size={12} /> {lang === 'es' ? 'Subir' : 'Upload'}
                      </button>
                    )}
                  </div>
                  <DocumentTable
                    folder={selectedFolder}
                    lang={lang}
                    onFlagDoc={handleFlagDoc}
                    onApproveDoc={handleApproveDoc}
                  />
                </div>
              </div>
            </>
          ) : (
            /* Empty state: no client selected */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <LayoutGrid size={28} className="text-gray-400" />
              </div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                {lang === 'es' ? 'Cartera trimestral' : 'Quarterly Portfolio'}
              </h2>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-xs">{tr.selectClient}</p>
            </div>
          )}
        </div>

        {/* Right: WhatsApp panel */}
        {selectedFolder && showWhatsApp && (
          <div className="w-80 shrink-0 overflow-hidden flex flex-col">
            <WhatsAppPanel
              folder={selectedFolder}
              lang={lang}
              onClose={() => setShowWhatsApp(false)}
            />
          </div>
        )}
      </div>

      {/* Click-outside for user menu */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
      )}
    </div>
  );
};

export default QuarterlyTaxWorkflowV1;
