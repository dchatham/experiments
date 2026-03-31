/**
 * QuarterlyTaxWorkflowV2.tsx  —  BCN A21 Alex V2
 * ─────────────────────────────────────────────────────────────────────────────
 * Figma reference: node 9308-12022
 *
 * Three interactive flows:
 *   "main service"       → 4-step phase tracker reflecting client journey stages
 *   "manage checklist"   → Add / delete tax form obligations per client
 *   "exclude documents"  → Move documents to Issues tab manually
 */

import React, { useState } from 'react';
import {
  Banknote, Trash2, Euro, CornerDownRight, Search, FileText,
  ChevronDown, MoreVertical, UploadCloud, LogOut, User, Bell,
  Plus, Check, AlertCircle, LayoutGrid, ArrowDown,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { ThemeToggle, VersionSwitcher } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type DocStatus   = 'pendiente' | 'listo' | 'revisado';
type DocCategory = 'ventas' | 'compras' | 'extractos' | 'nominas';
type Phase       = 1 | 2 | 3 | 4;

interface TaxDoc {
  id:       string;
  name:     string;
  issuedTo: string;
  status:   DocStatus;
  category: DocCategory;
  filename: string;
  date:     string;
  excluded: boolean;
}

interface TaxForm {
  id:     string;
  label:  string;
  amount: string;
}

interface ClientFolderV1 {
  id:       string;
  name:     string;
  nif:      string;
  activity: string;
  gestor:   string;
  quarter:  string;
  year:     number;
  phase:    Phase;
  docs:     TaxDoc[];
  forms:    TaxForm[];
  notes:    string;
}

// ─── Translations ─────────────────────────────────────────────────────────────

const TR = {
  en: {
    appTitle:        'Quarterly Tax',
    selectClient:    'Select a client from the list to open their workspace.',
    noClientTitle:   'Quarterly Portfolio',
    phase1Label:     'Document upload',
    phase1Desc:      'Client can upload documents',
    phase2Label:     'Document confirmation',
    phase2Desc:      'Pending client confirmation',
    phase3Label:     'Candosa review',
    phase3Desc:      'Send results once you finish the review',
    phase4Label:     'Results confirmation',
    phase4Desc:      'Pending client confirmation',
    taxResults:      'Tax results',
    formsNote:       'These are the forms you will need to prepare',
    addForm:         'Add form',
    description:     'Description',
    descPlaceholder: 'Enter a description…',
    selectForm:      'Select form',
    confirmAdd:      'Confirm',
    cancelAdd:       'Cancel',
    sales:           'Sales',
    purchases:       'Purchases',
    bankStmt:        'Bank statements',
    payslips:        'Payslips',
    issues:          'Issues',
    upload:          'Upload',
    allDocs:         'All',
    flagged:         'Flagged',
    searchPlaceholder: 'Search',
    colName:         'Name',
    colIssuedTo:     'Issued to',
    colStatus:       'Status',
    colDate:         'Date',
    colActions:      'Actions',
    exclude:         'Exclude',
    restore:         'Restore',
    noDocs:          'No documents in this category',
    confirmUpload:   'Confirm upload',
    sendResults:     'Send results',
    autosaved:       'Autosaved 1 min ago',
    activity:        'Activity',
    statusPending:   'Pending',
    statusReady:     'Ready',
    statusReviewed:  'Reviewed',
  },
  es: {
    appTitle:        'Renta Trimestral',
    selectClient:    'Selecciona un cliente de la lista para abrir su espacio de trabajo.',
    noClientTitle:   'Cartera Trimestral',
    phase1Label:     'Subida de documentos',
    phase1Desc:      'El cliente puede subir documentos',
    phase2Label:     'Confirmación de documentos',
    phase2Desc:      'Pendiente de confirmación del cliente',
    phase3Label:     'Revisión Candosa',
    phase3Desc:      'Envía los resultados cuando termines la revisión',
    phase4Label:     'Confirmación de resultados',
    phase4Desc:      'Pendiente de confirmación del cliente',
    taxResults:      'Resultados fiscales',
    formsNote:       'Estos son los modelos que deberás preparar',
    addForm:         'Añadir modelo',
    description:     'Descripción',
    descPlaceholder: 'Introduce una descripción…',
    selectForm:      'Seleccionar modelo',
    confirmAdd:      'Confirmar',
    cancelAdd:       'Cancelar',
    sales:           'Ventas',
    purchases:       'Compras',
    bankStmt:        'Extractos',
    payslips:        'Nóminas',
    issues:          'Incidencias',
    upload:          'Subir',
    allDocs:         'Todos',
    flagged:         'Marcados',
    searchPlaceholder: 'Buscar',
    colName:         'Nombre',
    colIssuedTo:     'Emisor',
    colStatus:       'Estado',
    colDate:         'Fecha',
    colActions:      'Acciones',
    exclude:         'Excluir',
    restore:         'Restaurar',
    noDocs:          'Sin documentos en esta categoría',
    confirmUpload:   'Confirmar subida',
    sendResults:     'Enviar resultados',
    autosaved:       'Guardado hace 1 min',
    activity:        'Actividad',
    statusPending:   'Pendiente',
    statusReady:     'Listo',
    statusReviewed:  'Revisado',
  },
} as const;

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_CLIENTS: ClientFolderV1[] = [
  {
    id: 'c1', name: 'María García López', nif: '45678901-A',
    activity: 'Estética', gestor: 'Ana Martínez', quarter: 'Q2', year: 2025, phase: 2,
    docs: [
      { id: 'd1', name: 'Factura_Proveedor_001', issuedTo: 'Belleza Pro S.L.',         status: 'listo',     category: 'ventas',    filename: 'factura_001.pdf',      date: '15 abr', excluded: false },
      { id: 'd2', name: 'Factura_Proveedor_002', issuedTo: 'Distribuciones Mar S.A.',  status: 'listo',     category: 'ventas',    filename: 'factura_002.pdf',      date: '22 abr', excluded: false },
      { id: 'd3', name: 'Factura_Compra_001',    issuedTo: 'Suministros López S.L.',   status: 'pendiente', category: 'compras',   filename: 'compra_001.pdf',       date: '05 abr', excluded: false },
      { id: 'd4', name: 'Extracto_BBVA_Abr',     issuedTo: 'BBVA',                    status: 'pendiente', category: 'extractos', filename: 'extracto_abr.webp',    date: '30 abr', excluded: false },
      { id: 'd5', name: 'Nómina_Abril',          issuedTo: 'Candosa Gestoría',         status: 'revisado',  category: 'nominas',   filename: 'nomina_abr.jpeg',      date: '30 abr', excluded: false },
    ],
    forms: [
      { id: 'f1', label: 'Mod.111 (Ret. profesionales)', amount: '' },
      { id: 'f2', label: 'Mod.130 (IRPF)',               amount: '' },
      { id: 'f3', label: 'Mod.303 (IVA)',                amount: '' },
    ],
    notes: '',
  },
  {
    id: 'c2', name: 'Carlos Martínez Ruiz', nif: '23456789-B',
    activity: 'Fontanería', gestor: 'Luis García', quarter: 'Q2', year: 2025, phase: 1,
    docs: [
      { id: 'd6', name: 'Factura_Cliente_001',        issuedTo: 'Construcciones Norte S.A.',  status: 'pendiente', category: 'ventas',  filename: 'factura_c001.pdf',   date: '10 abr', excluded: false },
      { id: 'd7', name: 'Factura_Materiales_Ferretería', issuedTo: 'Ferretería Madrid S.L.',  status: 'pendiente', category: 'compras', filename: 'materiales_001.pdf', date: '08 abr', excluded: false },
    ],
    forms: [
      { id: 'f4', label: 'Mod.130 (IRPF)', amount: '' },
      { id: 'f5', label: 'Mod.303 (IVA)',  amount: '' },
    ],
    notes: '',
  },
  {
    id: 'c3', name: 'Laura Sánchez Pérez', nif: '67890123-C',
    activity: 'Consultoría', gestor: 'Ana Martínez', quarter: 'Q2', year: 2025, phase: 3,
    docs: [
      { id: 'd8',  name: 'Factura_Tech_Consulting', issuedTo: 'TechCorp S.A.',       status: 'listo', category: 'ventas',    filename: 'factura_tc001.pdf',  date: '02 may', excluded: false },
      { id: 'd9',  name: 'Factura_Innova_SL',       issuedTo: 'Innova S.L.',         status: 'listo', category: 'ventas',    filename: 'factura_inn001.pdf', date: '14 may', excluded: false },
      { id: 'd10', name: 'Extracto_Santander_May',  issuedTo: 'Santander',           status: 'listo', category: 'extractos', filename: 'extracto_may.webp',  date: '31 may', excluded: false },
    ],
    forms: [
      { id: 'f6', label: 'Mod.111 (Ret. profesionales)', amount: '1.840' },
      { id: 'f7', label: 'Mod.130 (IRPF)',               amount: '2.100' },
      { id: 'f8', label: 'Mod.303 (IVA)',                amount: '3.450' },
    ],
    notes: 'Revisar operaciones con TechCorp para verificar retenciones.',
  },
  {
    id: 'c4', name: 'Antonio Fernández Gómez', nif: '89012345-D',
    activity: 'Hostelería', gestor: 'Luis García', quarter: 'Q2', year: 2025, phase: 4,
    docs: [
      { id: 'd11', name: 'Ticket_Proveedor_Verduras', issuedTo: 'Mercabar S.L.', status: 'revisado', category: 'compras', filename: 'ticket_verd.jpeg', date: '15 abr', excluded: false },
    ],
    forms: [
      { id: 'f9',  label: 'Mod.303 (IVA)',          amount: '890' },
      { id: 'f10', label: 'Mod.115 (Ret. alquiler)', amount: '250' },
    ],
    notes: '',
  },
  {
    id: 'c5', name: 'Isabel Torres Navarro', nif: '12345678-E',
    activity: 'Arquitectura', gestor: 'Ana Martínez', quarter: 'Q2', year: 2025, phase: 2,
    docs: [
      { id: 'd12', name: 'Factura_Proyecto_Vivienda', issuedTo: 'Promotora BCN S.A.',  status: 'listo',     category: 'ventas',  filename: 'proy_vivienda.pdf', date: '30 abr', excluded: false },
      { id: 'd13', name: 'Factura_Software_CAD',      issuedTo: 'Autodesk Spain S.L.', status: 'pendiente', category: 'compras', filename: 'autodesk.pdf',      date: '12 abr', excluded: false },
    ],
    forms: [
      { id: 'f11', label: 'Mod.111 (Ret. profesionales)', amount: '' },
      { id: 'f12', label: 'Mod.303 (IVA)',                amount: '' },
    ],
    notes: '',
  },
  {
    id: 'c6', name: 'Diego Ramírez Vega', nif: '34567890-F',
    activity: 'Transporte', gestor: 'Luis García', quarter: 'Q2', year: 2025, phase: 1,
    docs: [],
    forms: [
      { id: 'f13', label: 'Mod.130 (IRPF)', amount: '' },
      { id: 'f14', label: 'Mod.303 (IVA)',  amount: '' },
    ],
    notes: '',
  },
];

const AVAILABLE_FORMS = [
  'Mod.111 (Ret. profesionales)',
  'Mod.115 (Ret. alquiler)',
  'Mod.123 (Ret. capital mobiliario)',
  'Mod.130 (IRPF)',
  'Mod.131 (IRPF módulos)',
  'Mod.303 (IVA)',
  'Mod.347 (Operaciones con terceros)',
  'Mod.349 (Operaciones intracomunit.)',
  'Mod.390 (Resumen anual IVA)',
];

const PHASE_BADGE_COLORS: Record<Phase, string> = {
  1: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  2: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  3: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  4: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

// ─── FileBadge ────────────────────────────────────────────────────────────────

const FileBadge: React.FC<{ filename: string }> = ({ filename }) => {
  const ext = filename.split('.').pop()?.toLowerCase() ?? 'doc';
  const cfg: Record<string, { label: string; bg: string; text: string }> = {
    pdf:  { label: 'PDF',  bg: 'bg-red-100 dark:bg-red-900/30',    text: 'text-red-700 dark:text-red-300'    },
    jpg:  { label: 'JPEG', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300' },
    jpeg: { label: 'JPEG', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300' },
    png:  { label: 'PNG',  bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300' },
    webp: { label: 'WEBP', bg: 'bg-violet-100 dark:bg-violet-900/30', text: 'text-violet-700 dark:text-violet-300' },
  };
  const c = cfg[ext] ?? { label: ext.toUpperCase(), bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-600 dark:text-gray-300' };
  return (
    <div className="flex items-center justify-center w-9 h-10 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded relative shrink-0">
      <FileText size={13} className="text-gray-400 dark:text-gray-500 mb-2.5" />
      <span className={cn('absolute bottom-0.5 left-0.5 right-0.5 text-center text-[7px] font-bold py-px rounded', c.bg, c.text)}>
        {c.label}
      </span>
    </div>
  );
};

// ─── StatusDot ────────────────────────────────────────────────────────────────

const STATUS_DOT: Record<DocStatus, string> = {
  pendiente: 'bg-amber-400',
  listo:     'bg-emerald-500',
  revisado:  'bg-blue-500',
};

const StatusCell: React.FC<{ status: DocStatus; lang: 'en' | 'es' }> = ({ status, lang }) => {
  const tr = TR[lang];
  const labels: Record<DocStatus, string> = {
    pendiente: tr.statusPending,
    listo:     tr.statusReady,
    revisado:  tr.statusReviewed,
  };
  return (
    <button className="flex items-center gap-1.5 px-2 py-1 border border-gray-200 dark:border-gray-600 rounded-lg text-xs text-gray-700 dark:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500 transition-colors">
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', STATUS_DOT[status])} />
      {labels[status]}
      <ChevronDown size={11} className="text-gray-400 ml-0.5" />
    </button>
  );
};

// ─── PhaseTrackerV1 ───────────────────────────────────────────────────────────

const PHASE_STEPS: Array<{
  phase: Phase;
  labelKey: 'phase1Label' | 'phase2Label' | 'phase3Label' | 'phase4Label';
  descKey:  'phase1Desc'  | 'phase2Desc'  | 'phase3Desc'  | 'phase4Desc';
}> = [
  { phase: 1, labelKey: 'phase1Label', descKey: 'phase1Desc' },
  { phase: 2, labelKey: 'phase2Label', descKey: 'phase2Desc' },
  { phase: 3, labelKey: 'phase3Label', descKey: 'phase3Desc' },
  { phase: 4, labelKey: 'phase4Label', descKey: 'phase4Desc' },
];

const PhaseTrackerV1: React.FC<{ current: Phase; lang: 'en' | 'es' }> = ({ current, lang }) => {
  const tr = TR[lang];
  return (
    <div className="flex gap-4">
      {PHASE_STEPS.map(({ phase, labelKey, descKey }) => {
        const isCompleted = current > phase;
        const isActive    = current === phase;
        return (
          <div
            key={phase}
            className={cn(
              'flex-1 border-t-4 pt-3',
              isCompleted || isActive ? 'border-[#293746] dark:border-gray-300' : 'border-gray-200 dark:border-gray-700',
            )}
          >
            <p className={cn(
              'text-sm font-semibold leading-snug',
              isActive   ? 'text-[#293746] dark:text-gray-100' : 'text-gray-500 dark:text-gray-400',
            )}>
              {tr[labelKey]}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 leading-snug">
              {tr[descKey]}
            </p>
          </div>
        );
      })}
    </div>
  );
};

// ─── ChecklistPanel ───────────────────────────────────────────────────────────

interface ChecklistPanelProps {
  client:           ClientFolderV1;
  lang:             'en' | 'es';
  onAddForm:        (label: string) => void;
  onRemoveForm:     (id: string) => void;
  onUpdateAmount:   (id: string, amount: string) => void;
  onUpdateNotes:    (notes: string) => void;
}

const ChecklistPanel: React.FC<ChecklistPanelProps> = ({
  client, lang, onAddForm, onRemoveForm, onUpdateAmount, onUpdateNotes,
}) => {
  const tr = TR[lang];
  const [showAddRow, setShowAddRow] = useState(false);
  const [pendingLabel, setPendingLabel] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const existingLabels = new Set(client.forms.map(f => f.label));
  const available = AVAILABLE_FORMS.filter(f => !existingLabels.has(f));

  const allFilled = client.forms.length > 0 && client.forms.every(f => f.amount.trim() !== '');

  const handleConfirmAdd = () => {
    if (!pendingLabel) return;
    onAddForm(pendingLabel);
    setPendingLabel('');
    setShowAddRow(false);
  };

  return (
    <div className="w-[360px] shrink-0 flex flex-col overflow-y-auto border-r border-gray-200 dark:border-gray-700">
      {/* Card header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
        <div className="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center shrink-0 shadow-sm">
          <Banknote size={18} className="text-gray-500 dark:text-gray-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">{tr.taxResults}</p>
          <span className={cn(
            'inline-block mt-0.5 px-2.5 py-0.5 rounded-lg text-xs font-medium border',
            allFilled
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
              : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
          )}>
            {allFilled
              ? (lang === 'es' ? 'Completo' : 'Complete')
              : (lang === 'es' ? 'Pendiente' : 'Pending')}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-4 p-5 flex-1">
        <p className="text-xs text-gray-500 dark:text-gray-400">{tr.formsNote}</p>

        {/* Forms list */}
        <div className="flex flex-col gap-2">
          {client.forms.map(form => (
            <div key={form.id} className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-1.5 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 shadow-sm">
                <Euro size={14} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  value={form.amount}
                  onChange={e => onUpdateAmount(form.id, e.target.value)}
                  placeholder={form.label}
                  className="flex-1 text-sm bg-transparent text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 outline-none min-w-0"
                />
              </div>
              <button
                onClick={() => onRemoveForm(form.id)}
                className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-red-300 hover:text-red-500 dark:hover:border-red-800 dark:hover:text-red-400 text-gray-400 transition-colors shadow-sm"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-gray-700" />

        {/* Add row (pending new form) */}
        {showAddRow && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-full flex items-center justify-between gap-2 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-sm shadow-sm"
              >
                <span className={pendingLabel ? 'text-gray-700 dark:text-gray-200' : 'text-gray-400 dark:text-gray-500'}>
                  {pendingLabel || tr.selectForm}
                </span>
                <ChevronDown size={14} className="text-gray-400 shrink-0" />
              </button>
              {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg z-50 max-h-52 overflow-y-auto">
                  {available.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-gray-400">
                      {lang === 'es' ? 'No hay más modelos disponibles' : 'No more forms available'}
                    </p>
                  ) : (
                    available.map(opt => (
                      <button
                        key={opt}
                        onClick={() => { setPendingLabel(opt); setShowDropdown(false); }}
                        className="block w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        {opt}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleConfirmAdd}
                disabled={!pendingLabel}
                className={cn(
                  'w-9 h-9 flex items-center justify-center rounded-lg border shadow-sm transition-colors',
                  pendingLabel
                    ? 'border-[#293746] bg-[#293746] dark:border-gray-300 dark:bg-gray-300 text-white dark:text-gray-900 hover:bg-[#1e2a35]'
                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-300 dark:text-gray-600 cursor-not-allowed',
                )}
              >
                <CornerDownRight size={15} />
              </button>
              <button
                onClick={() => { setShowAddRow(false); setPendingLabel(''); setShowDropdown(false); }}
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-400 hover:text-red-500 hover:border-red-300 dark:hover:border-red-800 dark:hover:text-red-400 shadow-sm transition-colors"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        )}

        {/* Add form button */}
        {!showAddRow && (
          <button
            onClick={() => setShowAddRow(true)}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500 shadow-sm transition-colors"
          >
            <Plus size={14} />
            {tr.addForm}
          </button>
        )}

        {/* Notes textarea */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {tr.description}
          </label>
          <textarea
            value={client.notes}
            onChange={e => onUpdateNotes(e.target.value)}
            placeholder={tr.descPlaceholder}
            rows={5}
            className="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-800 resize-y outline-none focus:ring-2 focus:ring-[#293746]/20 dark:focus:ring-gray-400/20 focus:border-[#293746] dark:focus:border-gray-400 shadow-sm transition-colors"
          />
        </div>
      </div>
    </div>
  );
};

// ─── DocumentTableV1 ──────────────────────────────────────────────────────────

interface DocumentTableV1Props {
  docs:      TaxDoc[];
  lang:      'en' | 'es';
  onExclude: (docId: string) => void;
  onRestore: (docId: string) => void;
}

type ActiveTab = DocCategory | 'incidencias';

const DocumentTableV1: React.FC<DocumentTableV1Props> = ({ docs, lang, onExclude, onRestore }) => {
  const tr = TR[lang];
  const [activeTab,   setActiveTab]   = useState<ActiveTab>('ventas');
  const [searchQuery, setSearchQuery] = useState('');
  const [subFilter,   setSubFilter]   = useState<'all' | 'flagged'>('all');
  const [excludeModal, setExcludeModal] = useState<string | null>(null);

  const count = (cat: DocCategory | 'incidencias') =>
    cat === 'incidencias'
      ? docs.filter(d => d.excluded).length
      : docs.filter(d => !d.excluded && d.category === cat).length;

  const visibleDocs = (() => {
    const base = activeTab === 'incidencias'
      ? docs.filter(d => d.excluded)
      : docs.filter(d => !d.excluded && d.category === activeTab);
    const filtered = subFilter === 'flagged'
      ? base.filter(d => d.status === 'pendiente')
      : base;
    if (!searchQuery.trim()) return filtered;
    const q = searchQuery.toLowerCase();
    return filtered.filter(d => d.name.toLowerCase().includes(q) || d.issuedTo.toLowerCase().includes(q));
  })();

  const TABS: { key: ActiveTab; label: string }[] = [
    { key: 'ventas',     label: tr.sales     },
    { key: 'compras',    label: tr.purchases  },
    { key: 'extractos',  label: tr.bankStmt   },
    { key: 'nominas',    label: tr.payslips   },
    { key: 'incidencias', label: tr.issues    },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-4">
      {/* Card container */}
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">

        {/* Tab bar + Upload button */}
        <div className="flex items-center justify-between px-4 pt-1 border-b border-gray-200 dark:border-gray-700 shrink-0">
          <div className="flex items-center gap-0.5">
            {TABS.map(tab => {
              const c = count(tab.key);
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 transition-colors',
                    isActive
                      ? 'border-[#293746] dark:border-gray-200 text-gray-900 dark:text-white'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200',
                  )}
                >
                  {tab.label}
                  {c > 0 && (
                    <span className={cn(
                      'text-xs px-1.5 py-0.5 rounded-full font-medium',
                      isActive
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400',
                    )}>
                      {c}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500 shadow-sm transition-colors">
            <UploadCloud size={13} />
            {tr.upload}
          </button>
        </div>

        {/* Sub-filter + search */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 dark:border-gray-700/50 shrink-0">
          <div className="flex items-center gap-1">
            {(['all', 'flagged'] as const).map(f => (
              <button
                key={f}
                onClick={() => setSubFilter(f)}
                className={cn(
                  'px-3 py-1 rounded-lg text-xs font-medium transition-colors',
                  subFilter === f
                    ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50',
                )}
              >
                {f === 'all' ? tr.allDocs : tr.flagged}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 shadow-sm">
            <Search size={13} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={tr.searchPlaceholder}
              className="w-36 text-xs bg-transparent text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 outline-none"
            />
            <span className="text-[10px] text-gray-300 dark:text-gray-600 font-mono">⌘K</span>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-white dark:bg-gray-800 z-10">
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="w-10 px-4 py-2.5">
                  <input type="checkbox" className="rounded border-gray-300 dark:border-gray-600" />
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                  <button className="flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                    {tr.colName} <ArrowDown size={11} />
                  </button>
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 dark:text-gray-400 w-40">
                  {tr.colIssuedTo}
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 dark:text-gray-400 w-36">
                  {tr.colStatus}
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 dark:text-gray-400 w-20">
                  {tr.colDate}
                </th>
                <th className="w-12 px-3 py-2.5" />
                <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 dark:text-gray-400 w-28">
                  {tr.colActions}
                </th>
                <th className="w-8 px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {visibleDocs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-sm text-gray-400 dark:text-gray-500">
                    {tr.noDocs}
                  </td>
                </tr>
              ) : (
                visibleDocs.map(doc => (
                  <tr key={doc.id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-gray-300 dark:border-gray-600" />
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate max-w-[180px] block">
                        {doc.name}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-600 dark:text-gray-300 truncate max-w-[160px]">
                      {doc.issuedTo}
                    </td>
                    <td className="px-3 py-3">
                      <StatusCell status={doc.status} lang={lang} />
                    </td>
                    <td className="px-3 py-3 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {doc.date}
                    </td>
                    <td className="px-3 py-3">
                      <FileBadge filename={doc.filename} />
                    </td>
                    <td className="px-3 py-3">
                      {doc.excluded ? (
                        <button
                          onClick={() => onRestore(doc.id)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                        >
                          <Check size={11} />
                          {tr.restore}
                        </button>
                      ) : (
                        <button
                          onClick={() => setExcludeModal(doc.id)}
                          className="px-2.5 py-1 rounded-lg border border-gray-200 dark:border-gray-600 text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500 hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
                        >
                          {tr.exclude}
                        </button>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                        <MoreVertical size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Exclude confirmation modal */}
      {excludeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl p-6 w-80">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                <AlertCircle size={18} className="text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {lang === 'es' ? 'Excluir documento' : 'Exclude document'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {lang === 'es'
                    ? 'El documento se moverá a la pestaña de incidencias.'
                    : 'The document will be moved to the Issues tab.'}
                </p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setExcludeModal(null)}
                className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                {lang === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                onClick={() => { onExclude(excludeModal); setExcludeModal(null); setActiveTab('incidencias'); }}
                className="px-3 py-1.5 text-sm font-medium text-white bg-candosa-orange rounded-lg hover:bg-candosa-orange/90 transition-colors"
              >
                {tr.exclude}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── ClientSidebarV1 ─────────────────────────────────────────────────────────

interface ClientSidebarV1Props {
  clients:    ClientFolderV1[];
  selectedId: string | null;
  onSelect:   (id: string) => void;
  lang:       'en' | 'es';
}

const ClientSidebarV1: React.FC<ClientSidebarV1Props> = ({ clients, selectedId, onSelect, lang }) => {
  const [search, setSearch] = useState('');
  const filtered = search.trim()
    ? clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.nif.toLowerCase().includes(search.toLowerCase()))
    : clients;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
      <div className="p-3 border-b border-gray-100 dark:border-gray-700 shrink-0">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600">
          <Search size={13} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={lang === 'es' ? 'Buscar cliente…' : 'Search client…'}
            className="flex-1 text-xs bg-transparent text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 outline-none"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.map(c => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={cn(
              'w-full text-left px-3 py-3 border-b border-gray-50 dark:border-gray-800 transition-colors',
              selectedId === c.id
                ? 'bg-gray-50 dark:bg-gray-800'
                : 'hover:bg-gray-50/60 dark:hover:bg-gray-800/60',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-gray-800 dark:text-gray-100 truncate flex-1">{c.name}</span>
              <span className={cn('text-[9px] font-semibold px-1.5 py-0.5 rounded-full shrink-0', PHASE_BADGE_COLORS[c.phase])}>
                F{c.phase}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] text-gray-400 dark:text-gray-500">{c.nif}</span>
              <span className="w-0.5 h-0.5 rounded-full bg-gray-300 dark:bg-gray-600" />
              <span className="text-[10px] text-gray-400 dark:text-gray-500 truncate">{c.activity}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

// ─── QuarterlyTaxWorkflowV1 ───────────────────────────────────────────────────

export const QuarterlyTaxWorkflowV2: React.FC = () => {
  const { theme } = useTheme();
  const lang: 'en' | 'es' = 'es';
  const tr = TR[lang];

  const [clients,          setClients]          = useState<ClientFolderV1[]>(INITIAL_CLIENTS);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [userMenuOpen,     setUserMenuOpen]      = useState(false);

  const selectedClient = clients.find(c => c.id === selectedClientId) ?? null;

  // ── Handlers ──────────────────────────────────────────────────────────────

  const updateClient = (id: string, updater: (c: ClientFolderV1) => ClientFolderV1) =>
    setClients(prev => prev.map(c => c.id === id ? updater(c) : c));

  const handleAddForm = (clientId: string, label: string) => {
    updateClient(clientId, c => ({
      ...c,
      forms: [...c.forms, { id: `f-${Date.now()}`, label, amount: '' }],
    }));
  };

  const handleRemoveForm = (clientId: string, formId: string) => {
    updateClient(clientId, c => ({ ...c, forms: c.forms.filter(f => f.id !== formId) }));
  };

  const handleUpdateAmount = (clientId: string, formId: string, amount: string) => {
    updateClient(clientId, c => ({
      ...c,
      forms: c.forms.map(f => f.id === formId ? { ...f, amount } : f),
    }));
  };

  const handleUpdateNotes = (clientId: string, notes: string) => {
    updateClient(clientId, c => ({ ...c, notes }));
  };

  const handleExclude = (clientId: string, docId: string) => {
    updateClient(clientId, c => ({
      ...c,
      docs: c.docs.map(d => d.id === docId ? { ...d, excluded: true } : d),
    }));
  };

  const handleRestore = (clientId: string, docId: string) => {
    updateClient(clientId, c => ({
      ...c,
      docs: c.docs.map(d => d.id === docId ? { ...d, excluded: false } : d),
    }));
  };

  const handlePhaseAdvance = (clientId: string) => {
    updateClient(clientId, c => ({
      ...c,
      phase: Math.min(c.phase + 1, 4) as Phase,
    }));
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-950 overflow-hidden">

      {/* ── Sticky header ───────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 shrink-0 flex items-center justify-between h-14 px-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3">
          <img
            src={theme === 'dark' ? candosaLogoDark : candosaLogo}
            alt="Candosa"
            className="h-6"
          />
          <VersionSwitcher />
        </div>
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <Bell size={16} />
          </button>
          <ThemeToggle />
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-[#293746] flex items-center justify-center shrink-0">
                <User size={12} className="text-white" />
              </div>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-200">Ana Martínez</span>
              <ChevronDown size={12} className="text-gray-400" />
            </button>
            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg py-1 z-50">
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

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Client sidebar */}
        <div className="w-60 shrink-0 overflow-hidden flex flex-col">
          <ClientSidebarV1
            clients={clients}
            selectedId={selectedClientId}
            onSelect={setSelectedClientId}
            lang={lang}
          />
        </div>

        {/* Workspace */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedClient ? (
            <>
              {/* Workspace sub-header (Figma: simplified 3-part) */}
              <div className="shrink-0 px-6 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                <div className="flex items-center justify-between mb-4">
                  {/* Left: client info */}
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{selectedClient.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {tr.activity}: <span className="font-medium text-gray-700 dark:text-gray-300">{selectedClient.activity}</span>
                    </p>
                  </div>
                  {/* Center: quarter title */}
                  <p className="text-base font-semibold text-gray-900 dark:text-white">
                    {lang === 'es' ? 'Renta trimestral' : 'Quarterly filling'} {selectedClient.quarter} {selectedClient.year}
                  </p>
                  {/* Right: autosave + advance phase */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
                      <span className="w-4 h-4 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <Check size={9} className="text-gray-500 dark:text-gray-400" />
                      </span>
                      {tr.autosaved}
                    </div>
                    {selectedClient.phase < 4 && (
                      <button
                        onClick={() => handlePhaseAdvance(selectedClient.id)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#293746] dark:bg-gray-200 dark:text-gray-900 rounded-lg hover:bg-[#1e2a35] dark:hover:bg-white transition-colors"
                      >
                        {lang === 'es' ? 'Avanzar fase' : 'Advance phase'} →
                      </button>
                    )}
                  </div>
                </div>
                {/* Phase tracker */}
                <PhaseTrackerV1 current={selectedClient.phase} lang={lang} />
              </div>

              {/* 2-column content */}
              <div className="flex flex-1 overflow-hidden">
                <ChecklistPanel
                  client={selectedClient}
                  lang={lang}
                  onAddForm={label => handleAddForm(selectedClient.id, label)}
                  onRemoveForm={formId => handleRemoveForm(selectedClient.id, formId)}
                  onUpdateAmount={(formId, amount) => handleUpdateAmount(selectedClient.id, formId, amount)}
                  onUpdateNotes={notes => handleUpdateNotes(selectedClient.id, notes)}
                />
                <DocumentTableV1
                  docs={selectedClient.docs}
                  lang={lang}
                  onExclude={docId => handleExclude(selectedClient.id, docId)}
                  onRestore={docId => handleRestore(selectedClient.id, docId)}
                />
              </div>

              {/* Bottom action bar */}
              <div className="shrink-0 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-6 py-3 flex items-center justify-end gap-3">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  {tr.confirmUpload}
                </button>
                <button
                  disabled
                  className="px-4 py-2 text-sm font-medium text-white bg-candosa-orange rounded-lg opacity-40 cursor-not-allowed"
                >
                  {tr.sendResults}
                </button>
              </div>
            </>
          ) : (
            /* Empty state */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <LayoutGrid size={28} className="text-gray-400" />
              </div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">{tr.noClientTitle}</h2>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-xs">{tr.selectClient}</p>
            </div>
          )}
        </div>
      </div>

      {/* Click-outside for user menu */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
      )}
    </div>
  );
};

export default QuarterlyTaxWorkflowV2;
