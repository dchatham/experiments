import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, FileText, Users, Plus, Building2, User, MapPin, Home, Hash,
  RefreshCw, Pause, Trash2, Play, RotateCcw, Info, X, AlertCircle,
  Clock, UserCheck,
} from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types ──────────────────────────────────────────────────────

type EntityType = 'AUTONOMO' | 'SOCIEDAD';
type Location = 'PENINSULA' | 'CANARIAS';
type ObligationStatus = 'ACTIVE' | 'PAUSED' | 'REMOVED';
type SourceOfTruth = 'SYSTEM_ASSIGNED' | 'GESTOR_ASSIGNED';
type Frequency = 'QUARTERLY' | 'YEARLY';
type SpecialRule = 'MODULOS_OPTION' | 'RECARGO_OPTION' | 'VAT_EXEMPT' | 'RENT_WITHHOLDING' | 'NO_IRPF_Q';

interface Activity {
  code: string;
  name: string;
  group: string;
  section: 'EMPRESARIAL' | 'PROFESIONAL' | 'ARTISTICA';
  specialRules?: SpecialRule[];
}

interface Client {
  id: string;
  name: string;
  entityType: EntityType;
  location: Location;
  activityCode: string;
  activityName: string;
  activityGroup: string;
  activitySection: string;
  rentsOffice: boolean;
}

interface TaxObligation {
  id: string;
  clientId: string;
  formType: string;
  formDescription: string;
  frequency: Frequency;
  status: ObligationStatus;
  sourceOfTruth: SourceOfTruth;
  updatedByGestorId?: string;
  updatedByGestorName?: string;
  updatedAt?: string;
}

interface AuditEntry {
  id: string;
  obligationId: string;
  clientId: string;
  action: string;
  oldStatus?: ObligationStatus;
  newStatus?: ObligationStatus;
  gestorId: string;
  gestorName: string;
  details: string;
  createdAt: string;
}

// ─── Rules Engine ───────────────────────────────────────────────

const FORM_DESCRIPTIONS: Record<string, string> = {
  '100': 'IRPF - Declaracion Anual',
  '130': 'IRPF - Pago Fraccionado (Estimacion Directa)',
  '131': 'IRPF - Pago Fraccionado (Modulos)',
  '111': 'Retenciones Trabajo/Profesionales - Trimestral',
  '115': 'Retenciones Alquiler - Trimestral',
  '180': 'Retenciones Alquiler - Resumen Anual',
  '190': 'Retenciones Trabajo/Profesionales - Resumen Anual',
  '200': 'Impuesto de Sociedades - Declaracion Anual',
  '202': 'Impuesto de Sociedades - Pago Fraccionado',
  '303': 'IVA - Autoliquidacion Trimestral',
  '309': 'IVA - Recargo de Equivalencia',
  '390': 'IVA - Resumen Anual',
  '412': 'IGIC - Regimen Especial Comerciantes Minoristas',
  '420': 'IGIC - Autoliquidacion Trimestral',
  '425': 'IGIC - Resumen Anual',
  'EXENTO_IVA': 'Exento de IVA',
  'EXENTO_IGIC': 'Exento de IGIC',
};

const ACTIVITIES: Activity[] = [
  // ARTE / ENTRETENIMIENTO / TURISMO
  { code: '474', name: 'Artes graficas', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'EMPRESARIAL' },
  { code: '755', name: 'Agencia viajes', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'EMPRESARIAL' },
  { code: '965.4', name: 'Musica', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'EMPRESARIAL' },
  { code: '967.2', name: 'Studio Fitness', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'EMPRESARIAL' },
  { code: '968.2', name: 'Eventos Fitness', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'EMPRESARIAL' },
  { code: '989.2', name: 'Eventos', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'EMPRESARIAL' },
  { code: '999', name: 'Vending / Parque infantil', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'EMPRESARIAL' },
  { code: '861', name: 'Ilustracion', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'PROFESIONAL' },
  { code: '882', name: 'Guia turistico', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'PROFESIONAL' },
  { code: '13_arte', name: 'Actuacion', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'ARTISTICA' },
  { code: '19', name: 'Locucion', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'ARTISTICA' },
  { code: '39', name: 'DJ', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'ARTISTICA' },
  // COMERCIO
  { code: '453', name: 'Amazon / E-commerce / Dropshipping', group: 'COMERCIO', section: 'EMPRESARIAL' },
  { code: '611', name: 'Comercio mayor mercancias', group: 'COMERCIO', section: 'EMPRESARIAL' },
  { code: '613.1', name: 'Reventa ropa / E-commerce', group: 'COMERCIO', section: 'EMPRESARIAL' },
  { code: '631', name: 'Comisionista', group: 'COMERCIO', section: 'EMPRESARIAL' },
  { code: '659.4', name: 'Amazon KDP', group: 'COMERCIO', section: 'EMPRESARIAL', specialRules: ['RECARGO_OPTION'] },
  { code: '665', name: 'Comercio menor por correo', group: 'COMERCIO', section: 'EMPRESARIAL', specialRules: ['RECARGO_OPTION'] },
  { code: '754.1', name: 'Almacen', group: 'COMERCIO', section: 'EMPRESARIAL' },
  { code: '756', name: 'Gestion importaciones', group: 'COMERCIO', section: 'EMPRESARIAL' },
  // DIGITAL / SERVICIOS PROFESIONALES
  { code: '769', name: 'Telecomunicaciones / Hardware', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '831.1', name: 'Teneduria de participaciones', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '831.9', name: 'Trading / Broker', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '843.9', name: 'Consultoria', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '844', name: 'Marketing / Consultoria', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '845', name: 'IA / Hosting / Informatica', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '849.3', name: 'Traduccion', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '849.7', name: 'Administracion', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '849.9', name: 'Holding', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '911', name: 'Ganaderia', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '961.1', name: 'Onlyfans / Filmaker / Produccion', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '961.2', name: 'Youtube', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '973.1', name: 'Fotografia / Edicion videos', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL' },
  { code: '511', name: 'Comercial', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  { code: '724', name: 'Agente inmobiliario', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  { code: '751', name: 'Marketing / Influencer', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  { code: '763', name: 'Informatica / Programacion', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  { code: '765', name: 'Automatizacion chats', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  { code: '799', name: 'Gestor riesgos', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  { code: '884', name: 'Peritaje', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  { code: '899', name: 'Setter / Closer ventas', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL' },
  // EDUCACION
  { code: '933.9_edu', name: 'Formacion (no reglada)', group: 'EDUCACION', section: 'EMPRESARIAL' },
  { code: '826', name: 'Formacion / Coaching', group: 'EDUCACION', section: 'PROFESIONAL' },
  { code: '826_reglada', name: 'Formacion reglada (profesional)', group: 'EDUCACION REGLADA', section: 'PROFESIONAL', specialRules: ['VAT_EXEMPT'] },
  { code: '933.9_reglada', name: 'Formacion reglada (empresarial)', group: 'EDUCACION REGLADA', section: 'EMPRESARIAL', specialRules: ['VAT_EXEMPT'] },
  // HOSTELERIA
  { code: '644.1', name: 'Pasteleria', group: 'HOSTELERIA', section: 'EMPRESARIAL', specialRules: ['MODULOS_OPTION', 'RECARGO_OPTION'] },
  { code: '671.5', name: 'Restaurante', group: 'HOSTELERIA', section: 'EMPRESARIAL', specialRules: ['MODULOS_OPTION'] },
  { code: '673.2', name: 'Cafeteria', group: 'HOSTELERIA', section: 'EMPRESARIAL', specialRules: ['MODULOS_OPTION'] },
  // INMOBILIARIO
  { code: '685_hotel', name: 'Rent to Rent (con servicios)', group: 'INMOBILIARIO', section: 'EMPRESARIAL', specialRules: ['RENT_WITHHOLDING'] },
  { code: '685_exempt', name: 'Rent to Rent (sin servicios)', group: 'INMOBILIARIO', section: 'EMPRESARIAL', specialRules: ['VAT_EXEMPT', 'RENT_WITHHOLDING'] },
  { code: '833.2', name: 'Flipping / Patrimonial', group: 'INMOBILIARIO', section: 'EMPRESARIAL', specialRules: ['VAT_EXEMPT'] },
  { code: '834', name: 'Gestion inmobiliaria', group: 'INMOBILIARIO', section: 'EMPRESARIAL' },
  { code: '859', name: 'E-Rent', group: 'INMOBILIARIO', section: 'EMPRESARIAL' },
  { code: '861.1', name: 'Alquiler viviendas', group: 'INMOBILIARIO', section: 'EMPRESARIAL', specialRules: ['NO_IRPF_Q', 'RENT_WITHHOLDING'] },
  { code: '861.2', name: 'Alquiler locales', group: 'INMOBILIARIO', section: 'EMPRESARIAL', specialRules: ['NO_IRPF_Q', 'RENT_WITHHOLDING'] },
  // OFICIOS / INDUSTRIA
  { code: '382', name: 'Mecanica', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '495.9', name: 'Fabricacion', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '501.1', name: 'Construccion / Reformas', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '501.3', name: 'Mantenimiento', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '504.1', name: 'Instalaciones electricas', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '507', name: 'Construccion obras', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '922', name: 'Limpieza', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '979.4', name: 'Peluqueria canina', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL' },
  { code: '13_vet', name: 'Veterinaria', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL' },
  { code: '411', name: 'Arquitectura', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL' },
  { code: '432', name: 'Decoracion interiores', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL' },
  { code: '839', name: 'Fisioterapia / Nutricion', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL' },
  { code: '881', name: 'Terapias', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL' },
  // SALUD
  { code: '942.1', name: 'Clinica medica', group: 'SALUD', section: 'EMPRESARIAL', specialRules: ['VAT_EXEMPT'] },
  { code: '942.9', name: 'Centro estetica', group: 'SALUD', section: 'EMPRESARIAL', specialRules: ['VAT_EXEMPT'] },
  { code: '943', name: 'Clinica dental', group: 'SALUD', section: 'EMPRESARIAL', specialRules: ['VAT_EXEMPT'] },
  { code: '776', name: 'Psicologia', group: 'SALUD', section: 'PROFESIONAL', specialRules: ['VAT_EXEMPT'] },
  { code: '836', name: 'Enfermeria', group: 'SALUD', section: 'PROFESIONAL', specialRules: ['VAT_EXEMPT'] },
  { code: '838', name: 'Podologia', group: 'SALUD', section: 'PROFESIONAL', specialRules: ['VAT_EXEMPT'] },
  // TRANSPORTE
  { code: '691.2', name: 'Taller', group: 'TRANSPORTE', section: 'EMPRESARIAL', specialRules: ['MODULOS_OPTION'] },
  { code: '721.2', name: 'VCT', group: 'TRANSPORTE', section: 'EMPRESARIAL', specialRules: ['MODULOS_OPTION'] },
  { code: '722', name: 'Transporte / Reparto', group: 'TRANSPORTE', section: 'EMPRESARIAL', specialRules: ['MODULOS_OPTION'] },
  { code: '849.5', name: 'Rider', group: 'TRANSPORTE', section: 'EMPRESARIAL' },
  { code: '854.1', name: 'Alquiler vehiculos', group: 'TRANSPORTE', section: 'EMPRESARIAL' },
  { code: '854.2', name: 'Renting', group: 'TRANSPORTE', section: 'EMPRESARIAL' },
  { code: '43', name: 'Piloto', group: 'TRANSPORTE', section: 'ARTISTICA' },
];

function generateObligations(client: {
  entityType: EntityType;
  location: Location;
  activityCode: string;
  rentsOffice: boolean;
}): { formType: string; formDescription: string; frequency: Frequency }[] {
  const { entityType, location, activityCode, rentsOffice } = client;
  const activity = ACTIVITIES.find(a => a.code === activityCode);
  if (!activity) return [];

  const { section, specialRules = [] } = activity;
  const isAutonomo = entityType === 'AUTONOMO';
  const isPeninsula = location === 'PENINSULA';
  const isProfesional = section === 'PROFESIONAL';
  const isVatExempt = specialRules.includes('VAT_EXEMPT');
  const hasModulosOption = specialRules.includes('MODULOS_OPTION');
  const hasRecargoOption = specialRules.includes('RECARGO_OPTION');
  const hasRentWithholding = specialRules.includes('RENT_WITHHOLDING');
  const noIrpfQ = specialRules.includes('NO_IRPF_Q');

  if (isProfesional && !isAutonomo) return [];

  const obligations: { formType: string; formDescription: string; frequency: Frequency }[] = [];
  const add = (formType: string, frequency: Frequency) => {
    if (!obligations.find(o => o.formType === formType && o.frequency === frequency)) {
      obligations.push({ formType, formDescription: FORM_DESCRIPTIONS[formType] || `Modelo ${formType}`, frequency });
    }
  };

  // Income tax
  if (isAutonomo) {
    if (!noIrpfQ) {
      add('130', 'QUARTERLY');
      if (hasModulosOption) add('131', 'QUARTERLY');
    }
    add('100', 'YEARLY');
  } else {
    add('202', 'QUARTERLY');
    add('200', 'YEARLY');
  }

  // VAT / IGIC
  if (isVatExempt) {
    add(isPeninsula ? 'EXENTO_IVA' : 'EXENTO_IGIC', 'QUARTERLY');
  } else {
    if (isPeninsula) {
      add('303', 'QUARTERLY');
      add('390', 'YEARLY');
      if (hasRecargoOption && isAutonomo) add('309', 'QUARTERLY');
    } else {
      add('420', 'QUARTERLY');
      add('425', 'YEARLY');
      if (hasRecargoOption && isAutonomo) add('412', 'QUARTERLY');
    }
  }

  // Withholdings
  add('111', 'QUARTERLY');
  add('190', 'YEARLY');

  // Rent withholdings
  if (rentsOffice || hasRentWithholding) {
    add('115', 'QUARTERLY');
    add('180', 'YEARLY');
  }

  return obligations;
}

// ─── Seed Data ──────────────────────────────────────────────────

let nextId = 1;
const uid = () => String(nextId++);

function createSeedData(): { clients: Client[]; obligations: TaxObligation[]; auditLog: AuditEntry[] } {
  const seedClients: Omit<Client, 'id'>[] = [
    { name: 'Maria Garcia Lopez', entityType: 'AUTONOMO', location: 'PENINSULA', activityCode: '763', activityName: 'Informatica / Programacion', activityGroup: 'DIGITAL / SERVICIOS PROFESIONALES', activitySection: 'PROFESIONAL', rentsOffice: true },
    { name: 'Tech Solutions S.L.', entityType: 'SOCIEDAD', location: 'PENINSULA', activityCode: '845', activityName: 'IA / Hosting / Informatica', activityGroup: 'DIGITAL / SERVICIOS PROFESIONALES', activitySection: 'EMPRESARIAL', rentsOffice: true },
    { name: 'Carlos Rodriguez', entityType: 'AUTONOMO', location: 'CANARIAS', activityCode: '671.5', activityName: 'Restaurante', activityGroup: 'HOSTELERIA', activitySection: 'EMPRESARIAL', rentsOffice: false },
    { name: 'Ana Martinez', entityType: 'AUTONOMO', location: 'PENINSULA', activityCode: '776', activityName: 'Psicologia', activityGroup: 'SALUD', activitySection: 'PROFESIONAL', rentsOffice: true },
    { name: 'Inmobiliaria Costa S.L.', entityType: 'SOCIEDAD', location: 'CANARIAS', activityCode: '834', activityName: 'Gestion inmobiliaria', activityGroup: 'INMOBILIARIO', activitySection: 'EMPRESARIAL', rentsOffice: false },
  ];

  const clients: Client[] = seedClients.map(c => ({ ...c, id: uid() }));
  const obligations: TaxObligation[] = [];

  for (const client of clients) {
    const generated = generateObligations({
      entityType: client.entityType,
      location: client.location,
      activityCode: client.activityCode,
      rentsOffice: client.rentsOffice,
    });
    for (const ob of generated) {
      obligations.push({
        id: uid(),
        clientId: client.id,
        formType: ob.formType,
        formDescription: ob.formDescription,
        frequency: ob.frequency,
        status: 'ACTIVE',
        sourceOfTruth: 'SYSTEM_ASSIGNED',
      });
    }
  }

  return { clients, obligations, auditLog: [] };
}

// ─── Mock Gestor ────────────────────────────────────────────────

const GESTOR = { id: 'gestor-1', name: 'Demo Gestor' };

// ─── Status Config ──────────────────────────────────────────────

const STATUS_CONFIG: Record<ObligationStatus, { label: { en: string; es: string }; classes: string }> = {
  ACTIVE: {
    label: { en: 'Active', es: 'Activa' },
    classes: 'bg-success-50 text-success-700 border-success-200 dark:bg-success-900/30 dark:text-success-300 dark:border-success-800',
  },
  PAUSED: {
    label: { en: 'Paused', es: 'Pausada' },
    classes: 'bg-warning-50 text-warning-700 border-warning-200 dark:bg-warning-900/30 dark:text-warning-300 dark:border-warning-700',
  },
  REMOVED: {
    label: { en: 'Removed', es: 'Eliminada' },
    classes: 'bg-error-50 text-error-700 border-error-200 dark:bg-error-900/30 dark:text-error-300 dark:border-error-800',
  },
};

// ─── Main Component ─────────────────────────────────────────────

export const TaxObligations: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [language, setLanguage] = useState<'en' | 'es'>('en');

  const [data, setData] = useState(() => createSeedData());
  const [selectedClientId, setSelectedClientId] = useState<string | null>(data.clients[0]?.id ?? null);
  const [showAddObligationModal, setShowAddObligationModal] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [tab, setTab] = useState<'all' | 'active' | 'paused' | 'removed'>('all');
  const [reassignResult, setReassignResult] = useState<{ added: number; skipped: number; total: number } | null>(null);

  const t = (en: string, es: string) => (language === 'en' ? en : es);
  const selectedClient = data.clients.find(c => c.id === selectedClientId) ?? null;

  const clientObligations = useMemo(
    () => data.obligations
      .filter(o => o.clientId === selectedClientId)
      .sort((a, b) => {
        const statusOrder: Record<ObligationStatus, number> = { ACTIVE: 0, PAUSED: 1, REMOVED: 2 };
        if (statusOrder[a.status] !== statusOrder[b.status]) return statusOrder[a.status] - statusOrder[b.status];
        return a.formType.localeCompare(b.formType);
      }),
    [data.obligations, selectedClientId],
  );

  const clientAuditLog = useMemo(
    () => data.auditLog.filter(l => l.clientId === selectedClientId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data.auditLog, selectedClientId],
  );

  const clientsWithCounts = useMemo(
    () => data.clients.map(c => ({
      ...c,
      obligationCount: data.obligations.filter(o => o.clientId === c.id && o.status !== 'REMOVED').length,
    })),
    [data.clients, data.obligations],
  );

  const filtered = tab === 'all' ? clientObligations : clientObligations.filter(o => o.status === tab.toUpperCase());

  const counts = {
    all: clientObligations.length,
    active: clientObligations.filter(o => o.status === 'ACTIVE').length,
    paused: clientObligations.filter(o => o.status === 'PAUSED').length,
    removed: clientObligations.filter(o => o.status === 'REMOVED').length,
  };

  const handleStatusChange = (obligationId: string, newStatus: ObligationStatus) => {
    setData(prev => {
      const ob = prev.obligations.find(o => o.id === obligationId);
      if (!ob) return prev;
      const oldStatus = ob.status;
      const now = new Date().toISOString();
      return {
        ...prev,
        obligations: prev.obligations.map(o =>
          o.id === obligationId
            ? { ...o, status: newStatus, updatedByGestorId: GESTOR.id, updatedByGestorName: GESTOR.name, updatedAt: now }
            : o,
        ),
        auditLog: [
          ...prev.auditLog,
          {
            id: uid(),
            obligationId,
            clientId: ob.clientId,
            action: 'STATUS_CHANGE',
            oldStatus,
            newStatus,
            gestorId: GESTOR.id,
            gestorName: GESTOR.name,
            details: `Changed ${ob.formType} from ${oldStatus} to ${newStatus}`,
            createdAt: now,
          },
        ],
      };
    });
  };

  const handleReassign = () => {
    if (!selectedClient) return;
    const existing = data.obligations.filter(o => o.clientId === selectedClient.id);
    const newObs = generateObligations({
      entityType: selectedClient.entityType,
      location: selectedClient.location,
      activityCode: selectedClient.activityCode,
      rentsOffice: selectedClient.rentsOffice,
    });

    let added = 0;
    let skipped = 0;
    const toAdd: TaxObligation[] = [];

    for (const ob of newObs) {
      const match = existing.find(e => e.formType === ob.formType && e.frequency === ob.frequency);
      if (match) {
        if (match.sourceOfTruth === 'GESTOR_ASSIGNED' || match.updatedByGestorId) {
          skipped++;
          continue;
        }
        skipped++;
      } else {
        toAdd.push({
          id: uid(),
          clientId: selectedClient.id,
          formType: ob.formType,
          formDescription: ob.formDescription,
          frequency: ob.frequency,
          status: 'ACTIVE',
          sourceOfTruth: 'SYSTEM_ASSIGNED',
        });
        added++;
      }
    }

    if (toAdd.length > 0) {
      setData(prev => ({ ...prev, obligations: [...prev.obligations, ...toAdd] }));
    }
    setReassignResult({ added, skipped, total: newObs.length });
    setTimeout(() => setReassignResult(null), 4000);
  };

  const handleAddObligation = (formType: string, frequency: Frequency) => {
    const now = new Date().toISOString();
    const obligationId = uid();
    setData(prev => ({
      ...prev,
      obligations: [
        ...prev.obligations,
        {
          id: obligationId,
          clientId: selectedClientId!,
          formType,
          formDescription: FORM_DESCRIPTIONS[formType] || `Modelo ${formType}`,
          frequency,
          status: 'ACTIVE',
          sourceOfTruth: 'GESTOR_ASSIGNED',
          updatedByGestorId: GESTOR.id,
          updatedByGestorName: GESTOR.name,
          updatedAt: now,
        },
      ],
      auditLog: [
        ...prev.auditLog,
        {
          id: uid(),
          obligationId,
          clientId: selectedClientId!,
          action: 'CREATED',
          newStatus: 'ACTIVE',
          gestorId: GESTOR.id,
          gestorName: GESTOR.name,
          details: `Manually added Modelo ${formType}`,
          createdAt: now,
        },
      ],
    }));
    setShowAddObligationModal(false);
  };

  const selectClient = (id: string) => {
    setSelectedClientId(id);
    setShowAudit(false);
    setTab('all');
    setReassignResult(null);
  };

  const tabs: { key: typeof tab; label: string }[] = [
    { key: 'all', label: t('All', 'Todas') },
    { key: 'active', label: t('Active', 'Activas') },
    { key: 'paused', label: t('Paused', 'Pausadas') },
    { key: 'removed', label: t('Removed', 'Eliminadas') },
  ];

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <img
              src={theme === 'dark' ? candosaLogoDark : candosaLogo}
              alt="Candosa"
              className="h-8"
            />
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FileText size={20} className="text-candosa-brand" />
                {t('Tax Obligations', 'Obligaciones Fiscales')}
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t('Manage tax obligation templates and compliance rules', 'Gestionar plantillas de obligaciones fiscales y reglas de cumplimiento')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
              className="px-2.5 py-1 text-xs font-medium rounded-md border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {language === 'en' ? 'ES' : 'EN'}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content — sidebar + detail */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-6">
          {/* Client Sidebar */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs sticky top-[85px]">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-gray-500 dark:text-gray-400" />
                  <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {t('Clients', 'Clientes')}
                  </h2>
                  <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-0.5">
                    {clientsWithCounts.length}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[calc(100vh-200px)] overflow-y-auto">
                {clientsWithCounts.map(client => {
                  const isSelected = client.id === selectedClientId;
                  return (
                    <button
                      key={client.id}
                      onClick={() => selectClient(client.id)}
                      className={`w-full text-left p-4 transition-colors ${
                        isSelected
                          ? 'bg-candosa-brand/5 border-l-2 border-candosa-brand dark:bg-candosa-brand/10'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 border-l-2 border-transparent'
                      }`}
                    >
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{client.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{client.activityName}</div>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                          {client.entityType === 'AUTONOMO' ? <User size={12} /> : <Building2 size={12} />}
                          {client.entityType === 'AUTONOMO' ? 'Autonomo' : 'Sociedad'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                          <MapPin size={12} />
                          {client.location === 'PENINSULA' ? t('Peninsula', 'Peninsula') : 'Canarias'}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">
                          {client.obligationCount} {t('obl.', 'obl.')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Detail Panel */}
          <div className="flex-1 min-w-0 space-y-6">
            {selectedClient ? (
              <>
                {/* Client Header Card */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate">{selectedClient.name}</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                        {selectedClient.activityName} &middot; {selectedClient.activityGroup}
                      </p>
                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                          {selectedClient.entityType === 'AUTONOMO' ? <User size={12} /> : <Building2 size={12} />}
                          {selectedClient.entityType === 'AUTONOMO' ? 'Autonomo' : 'Sociedad'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                          <MapPin size={12} />
                          {selectedClient.location === 'PENINSULA' ? t('Peninsula', 'Peninsula') : 'Canarias'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                          <Hash size={12} />
                          IAE: {selectedClient.activityCode}
                        </span>
                        {selectedClient.rentsOffice && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                            <Home size={12} />
                            {t('Rents office', 'Alquila oficina')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                      <button
                        onClick={() => setShowAudit(!showAudit)}
                        className="text-sm font-medium text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        {showAudit ? t('Hide Log', 'Ocultar Log') : t('Audit Log', 'Auditoria')}
                      </button>
                      <button
                        onClick={handleReassign}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <RefreshCw size={16} />
                        {t('Re-run Rules', 'Re-ejecutar Reglas')}
                      </button>
                      <button
                        onClick={() => setShowAddObligationModal(true)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 px-3 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                      >
                        <Plus size={16} />
                        {t('Add Obligation', 'Anadir Obligacion')}
                      </button>
                    </div>
                  </div>

                  {reassignResult && (
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                      <Info size={16} />
                      {t(
                        `Re-assignment complete: ${reassignResult.added} added, ${reassignResult.skipped} unchanged (total rules: ${reassignResult.total})`,
                        `Re-asignacion completa: ${reassignResult.added} anadidas, ${reassignResult.skipped} sin cambios (total reglas: ${reassignResult.total})`,
                      )}
                    </div>
                  )}
                </div>

                {/* Audit Log */}
                {showAudit && <AuditLogPanel logs={clientAuditLog} t={t} />}

                {/* Tabs */}
                <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 overflow-x-auto">
                  {tabs.map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setTab(key)}
                      className={`flex-1 text-sm py-2 rounded-lg transition-colors font-medium ${
                        tab === key
                          ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs'
                          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                      }`}
                    >
                      {label} ({counts[key]})
                    </button>
                  ))}
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-x-auto">
                  {filtered.length === 0 ? (
                    <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
                      {t('No obligations in this category', 'Sin obligaciones en esta categoria')}
                    </div>
                  ) : (
                    <table className="w-full min-w-[700px]">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                          <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">
                            {t('Form', 'Modelo')}
                          </th>
                          <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">
                            {t('Frequency', 'Frecuencia')}
                          </th>
                          <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">
                            {t('Status', 'Estado')}
                          </th>
                          <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">
                            {t('Source', 'Origen')}
                          </th>
                          <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">
                            {t('Modified By', 'Modificado Por')}
                          </th>
                          <th className="text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">
                            {t('Actions', 'Acciones')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {filtered.map(ob => (
                          <ObligationRow key={ob.id} obligation={ob} onStatusChange={handleStatusChange} t={t} />
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-12 text-center">
                <FileText size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {t('Select a client', 'Selecciona un cliente')}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t('Choose a client from the sidebar to view their tax obligations', 'Elige un cliente del panel lateral para ver sus obligaciones fiscales')}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      {showAddObligationModal && selectedClientId && (
        <AddObligationModal
          onClose={() => setShowAddObligationModal(false)}
          onAdd={handleAddObligation}
          t={t}
        />
      )}
    </div>
  );
};

// ─── Obligation Row ─────────────────────────────────────────────

function ObligationRow({
  obligation: ob,
  onStatusChange,
  t,
}: {
  obligation: TaxObligation;
  onStatusChange: (id: string, status: ObligationStatus) => void;
  t: (en: string, es: string) => string;
}) {
  const isGestorSource = ob.sourceOfTruth === 'GESTOR_ASSIGNED';
  const isModified = ob.updatedByGestorId != null;
  const statusCfg = STATUS_CONFIG[ob.status];

  return (
    <tr className={`transition-colors ${
      isGestorSource
        ? 'bg-candosa-brand/[0.03] dark:bg-candosa-brand/[0.06]'
        : 'hover:bg-gray-50 dark:hover:bg-gray-700/30'
    }`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {isGestorSource && (
            <span className="w-2 h-2 rounded-full bg-candosa-orange flex-shrink-0" title={t('Gestor assigned', 'Asignado por gestor')} />
          )}
          <div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {ob.formType.startsWith('EXENTO') ? ob.formType.replace('_', ' ') : `Modelo ${ob.formType}`}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{ob.formDescription}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {ob.frequency === 'QUARTERLY' ? t('Quarterly', 'Trimestral') : t('Yearly', 'Anual')}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusCfg.classes}`}>
          {t(statusCfg.label.en, statusCfg.label.es)}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
          isGestorSource
            ? 'bg-gray-50 text-gray-900 border-gray-300 dark:bg-gray-700 dark:text-white dark:border-gray-600 font-semibold'
            : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600'
        }`}>
          {isGestorSource ? 'Gestor' : t('System', 'Sistema')}
        </span>
        {isModified && !isGestorSource && (
          <span className="text-xs text-candosa-orange ml-1" title={t('Modified by gestor', 'Modificado por gestor')}>*</span>
        )}
      </td>
      <td className="px-4 py-3">
        {ob.updatedByGestorName ? (
          <div>
            <div className="text-sm text-gray-700 dark:text-gray-300">{ob.updatedByGestorName}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {ob.updatedAt ? new Date(ob.updatedAt).toLocaleDateString('es-ES') : ''}
            </div>
          </div>
        ) : (
          <span className="text-sm text-gray-300 dark:text-gray-600">&mdash;</span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          {ob.status === 'ACTIVE' && (
            <>
              <button
                onClick={() => onStatusChange(ob.id, 'PAUSED')}
                className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-warning-200 text-warning-700 hover:bg-warning-50 dark:border-warning-700 dark:text-warning-300 dark:hover:bg-warning-900/30 transition-colors"
              >
                <Pause size={12} />
                {t('Pause', 'Pausar')}
              </button>
              <button
                onClick={() => onStatusChange(ob.id, 'REMOVED')}
                className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-error-200 text-error-700 hover:bg-error-50 dark:border-error-700 dark:text-error-300 dark:hover:bg-error-900/30 transition-colors"
              >
                <Trash2 size={12} />
                {t('Remove', 'Eliminar')}
              </button>
            </>
          )}
          {ob.status === 'PAUSED' && (
            <>
              <button
                onClick={() => onStatusChange(ob.id, 'ACTIVE')}
                className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-success-200 text-success-700 hover:bg-success-50 dark:border-success-700 dark:text-success-300 dark:hover:bg-success-900/30 transition-colors"
              >
                <Play size={12} />
                {t('Reactivate', 'Reactivar')}
              </button>
              <button
                onClick={() => onStatusChange(ob.id, 'REMOVED')}
                className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-error-200 text-error-700 hover:bg-error-50 dark:border-error-700 dark:text-error-300 dark:hover:bg-error-900/30 transition-colors"
              >
                <Trash2 size={12} />
                {t('Remove', 'Eliminar')}
              </button>
            </>
          )}
          {ob.status === 'REMOVED' && (
            <button
              onClick={() => onStatusChange(ob.id, 'ACTIVE')}
              className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-success-200 text-success-700 hover:bg-success-50 dark:border-success-700 dark:text-success-300 dark:hover:bg-success-900/30 transition-colors"
            >
              <RotateCcw size={12} />
              {t('Restore', 'Restaurar')}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ─── Audit Log Panel ────────────────────────────────────────────

function AuditLogPanel({ logs, t }: { logs: AuditEntry[]; t: (en: string, es: string) => string }) {
  if (logs.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 text-sm text-gray-500 dark:text-gray-400 text-center">
        {t('No manual changes recorded yet.', 'Aun no se han registrado cambios manuales.')}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-gray-500 dark:text-gray-400" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {t('Audit Log', 'Registro de Auditoria')}
          </h3>
        </div>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-60 overflow-y-auto">
        {logs.map(log => (
          <div key={log.id} className="px-4 py-3 flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-candosa-brand/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <UserCheck size={12} className="text-candosa-brand" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 dark:text-gray-300">{log.details}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{log.gestorName}</span>
                <span className="text-xs text-gray-300 dark:text-gray-600">&middot;</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(log.createdAt).toLocaleString('es-ES')}
                </span>
                {log.oldStatus && log.newStatus && (
                  <>
                    <span className="text-xs text-gray-300 dark:text-gray-600">&middot;</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{log.oldStatus} &rarr; {log.newStatus}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Add Obligation Modal ───────────────────────────────────────

function AddObligationModal({
  onClose,
  onAdd,
  t,
}: {
  onClose: () => void;
  onAdd: (formType: string, frequency: Frequency) => void;
  t: (en: string, es: string) => string;
}) {
  const [formType, setFormType] = useState('');
  const [customFormType, setCustomFormType] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('QUARTERLY');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const type = formType === 'CUSTOM' ? customFormType : formType;
    if (!type) return;
    onAdd(type, frequency);
  };

  return (
    <div className="fixed inset-0 bg-gray-950/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {t('Add Obligation (Manual)', 'Anadir Obligacion (Manual)')}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" aria-label={t('Close', 'Cerrar')}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-start gap-2 p-3 bg-candosa-brand/5 border border-candosa-brand/15 rounded-lg">
            <AlertCircle size={16} className="text-candosa-brand mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {t(
                "This obligation will be marked as GESTOR_ASSIGNED and won't be overwritten by automatic rules.",
                'Esta obligacion se marcara como GESTOR_ASSIGNED y no sera sobrescrita por las reglas automaticas.',
              )}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {t('Tax Form', 'Modelo Fiscal')}
            </label>
            <select
              value={formType}
              onChange={e => setFormType(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
              required
            >
              <option value="">{t('Select a form...', 'Selecciona un modelo...')}</option>
              {Object.entries(FORM_DESCRIPTIONS).map(([code, desc]) => (
                <option key={code} value={code}>
                  {code.startsWith('EXENTO') ? code.replace('_', ' ') : `Modelo ${code}`} — {desc}
                </option>
              ))}
              <option value="CUSTOM">{t('Other (custom)...', 'Otro (personalizado)...')}</option>
            </select>
          </div>

          {formType === 'CUSTOM' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                {t('Custom Form Code', 'Codigo de Modelo Personalizado')}
              </label>
              <input
                type="text"
                value={customFormType}
                onChange={e => setCustomFormType(e.target.value)}
                placeholder={t('e.g. 347', 'ej. 347')}
                className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {t('Frequency', 'Frecuencia')}
            </label>
            <div className="flex gap-4">
              {(['QUARTERLY', 'YEARLY'] as const).map(val => (
                <label key={val} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="freq"
                    value={val}
                    checked={frequency === val}
                    onChange={() => setFrequency(val)}
                    className="accent-[#3E526B]"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {val === 'QUARTERLY' ? t('Quarterly', 'Trimestral') : t('Yearly', 'Anual')}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              {t('Cancel', 'Cancelar')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:ring-offset-2 dark:focus:ring-offset-gray-800"
            >
              {t('Add Obligation', 'Anadir Obligacion')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

