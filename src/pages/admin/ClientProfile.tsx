import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Bell, Search, Building2, Coins, Briefcase, Info, Phone,
  Users, ArrowLeftRight, FileText, Receipt, Activity, Hash, MapPin,
  Home, User, Plus, RefreshCw, Pause, Trash2, Play, RotateCcw, X,
  AlertCircle, Clock, UserCheck,
} from 'lucide-react';
import { ThemeToggle } from '../../components';
import { useTheme } from '../../contexts/ThemeContext';
import candosaLogo from '../../images/candosa_logo.svg';
import candosaLogoDark from '../../images/candosa_logo_dark.svg';

// ─── Types ──────────────────────────────────────────────────────

type TabKey = 'information' | 'documents' | 'accounting' | 'tax-obligations' | 'billing' | 'activity';
type EntityType = 'AUTONOMO' | 'SOCIEDAD';
type Location = 'PENINSULA' | 'CANARIAS';
type ObligationStatus = 'ACTIVE' | 'PAUSED' | 'REMOVED';
type SourceOfTruth = 'SYSTEM_ASSIGNED' | 'GESTOR_ASSIGNED';
type Frequency = 'QUARTERLY' | 'YEARLY';
type SpecialRule = 'MODULOS_OPTION' | 'RECARGO_OPTION' | 'VAT_EXEMPT' | 'RENT_WITHHOLDING' | 'NO_IRPF_Q';

interface Member {
  name: string;
  role: string;
  dateOfBirth: string;
  placeOfBirth: string;
  maritalStatus: string;
  ssn: string;
  iban: string;
  homeAddress: string;
  phone: string;
  email: string;
}

interface ClientData {
  companyName: string;
  registrationNumber: string;
  incorporationDate: string;
  activity: string;
  activityCode: string;
  taxId: string;
  region: string;
  status: string;
  entityType: EntityType;
  location: Location;
  capitalAmount: string;
  numberOfShares: string;
  pricePerShare: string;
  governanceType: string;
  members: Member[];
  employeeCount: number;
  estimatedRevenue: string;
  activityType: string;
  clientType: string;
  areaOfActivity: string;
  contactPhone: string;
  contactEmail: string;
  fiscalAddress: string;
  officeAddress: string;
  rentsOffice: boolean;
  gestors: string[];
  accountant: string;
}

interface TaxObligation {
  id: string;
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
  action: string;
  oldStatus?: ObligationStatus;
  newStatus?: ObligationStatus;
  gestorName: string;
  details: string;
  createdAt: string;
}

// ─── Rules Engine (inline) ──────────────────────────────────────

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

interface ActivityDef {
  code: string;
  name: string;
  section: 'EMPRESARIAL' | 'PROFESIONAL' | 'ARTISTICA';
  specialRules?: SpecialRule[];
}

const ACTIVITIES_MAP: Record<string, ActivityDef> = {
  '845': { code: '845', name: 'IA / Hosting / Informatica', section: 'EMPRESARIAL' },
  '854.1': { code: '854.1', name: 'Alquiler vehiculos', section: 'EMPRESARIAL' },
  '613.1': { code: '613.1', name: 'Reventa ropa / E-commerce', section: 'EMPRESARIAL' },
};

function generateObligations(entityType: EntityType, location: Location, activityCode: string, rentsOffice: boolean): { formType: string; formDescription: string; frequency: Frequency }[] {
  const activity = ACTIVITIES_MAP[activityCode];
  const specialRules = activity?.specialRules ?? [];
  const isAutonomo = entityType === 'AUTONOMO';
  const isPeninsula = location === 'PENINSULA';
  const isVatExempt = specialRules.includes('VAT_EXEMPT');
  const hasModulosOption = specialRules.includes('MODULOS_OPTION');
  const hasRecargoOption = specialRules.includes('RECARGO_OPTION');
  const hasRentWithholding = specialRules.includes('RENT_WITHHOLDING');
  const noIrpfQ = specialRules.includes('NO_IRPF_Q');

  const obligations: { formType: string; formDescription: string; frequency: Frequency }[] = [];
  const add = (formType: string, frequency: Frequency) => {
    if (!obligations.find(o => o.formType === formType && o.frequency === frequency)) {
      obligations.push({ formType, formDescription: FORM_DESCRIPTIONS[formType] || `Modelo ${formType}`, frequency });
    }
  };

  if (isAutonomo) {
    if (!noIrpfQ) { add('130', 'QUARTERLY'); if (hasModulosOption) add('131', 'QUARTERLY'); }
    add('100', 'YEARLY');
  } else {
    add('202', 'QUARTERLY');
    add('200', 'YEARLY');
  }

  if (isVatExempt) {
    add(isPeninsula ? 'EXENTO_IVA' : 'EXENTO_IGIC', 'QUARTERLY');
  } else {
    if (isPeninsula) { add('303', 'QUARTERLY'); add('390', 'YEARLY'); if (hasRecargoOption && isAutonomo) add('309', 'QUARTERLY'); }
    else { add('420', 'QUARTERLY'); add('425', 'YEARLY'); if (hasRecargoOption && isAutonomo) add('412', 'QUARTERLY'); }
  }

  add('111', 'QUARTERLY');
  add('190', 'YEARLY');

  if (rentsOffice || hasRentWithholding) { add('115', 'QUARTERLY'); add('180', 'YEARLY'); }

  return obligations;
}

// ─── Seed Data ──────────────────────────────────────────────────

let nextId = 100;
const uid = () => String(nextId++);

const MOCK_CLIENT: ClientData = {
  companyName: 'Telefonia 82 SL',
  registrationNumber: '12HDZ2817',
  incorporationDate: '12 October 2019',
  activity: 'Vehicle Rental, Product Resale',
  activityCode: '854.1',
  taxId: 'VAT-14927171',
  region: 'Regimen comun',
  status: 'Active client',
  entityType: 'SOCIEDAD',
  location: 'PENINSULA',
  capitalAmount: '3000€',
  numberOfShares: '3000',
  pricePerShare: '1€',
  governanceType: 'Joint',
  members: [
    {
      name: 'Luis Alvarez Diaz',
      role: 'Administrator',
      dateOfBirth: '22/11/1997',
      placeOfBirth: 'Barcelona (08), Spain',
      maritalStatus: 'Married, Shared regime',
      ssn: 'B18321713108',
      iban: 'ES129183Y17193017I6',
      homeAddress: 'Planta 2-C, Carrer d\'Aribau 212, 08009 Barcelona, Spain',
      phone: '321335245356',
      email: 'email@email.com',
    },
    {
      name: 'Luis Alvarez Diaz',
      role: 'Administrator',
      dateOfBirth: '22/11/1997',
      placeOfBirth: 'Barcelona (08), Spain',
      maritalStatus: 'Married, Shared regime',
      ssn: 'B18321713108',
      iban: 'ES129183Y17193017I6',
      homeAddress: 'Planta 2-C, Carrer d\'Aribau 212, 08009 Barcelona, Spain',
      phone: '321335245356',
      email: 'email@email.com',
    },
  ],
  employeeCount: 23,
  estimatedRevenue: '28 000€',
  activityType: 'Services',
  clientType: 'B2C',
  areaOfActivity: 'Spain and EU',
  contactPhone: '321335245356',
  contactEmail: 'email@email.com',
  fiscalAddress: 'Planta 2-C, Carrer d\'Aribau 212, 08009 Barcelona Spain',
  officeAddress: 'WeWork Lacuna, Carrer de Lacuna 236, 08041 Barcelona Spain',
  rentsOffice: true,
  gestors: ['Ava Wright', 'Ava Wright'],
  accountant: 'Ava Wright',
};

const GESTOR = { id: 'gestor-1', name: 'Ava Wright' };

function createSeedObligations(): TaxObligation[] {
  const generated = generateObligations(MOCK_CLIENT.entityType, MOCK_CLIENT.location, MOCK_CLIENT.activityCode, MOCK_CLIENT.rentsOffice);
  return generated.map(ob => ({
    id: uid(),
    formType: ob.formType,
    formDescription: ob.formDescription,
    frequency: ob.frequency,
    status: 'ACTIVE' as ObligationStatus,
    sourceOfTruth: 'SYSTEM_ASSIGNED' as SourceOfTruth,
  }));
}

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

export const ClientProfile: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [activeTab, setActiveTab] = useState<TabKey>('information');

  // Tax obligations state
  const [obligations, setObligations] = useState<TaxObligation[]>(() => createSeedObligations());
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [showAddObligationModal, setShowAddObligationModal] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [obligationTab, setObligationTab] = useState<'all' | 'active' | 'paused' | 'removed'>('all');
  const [reassignResult, setReassignResult] = useState<{ added: number; skipped: number; total: number } | null>(null);

  const t = (en: string, es: string) => (language === 'en' ? en : es);
  const client = MOCK_CLIENT;

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'information', label: t('Information', 'Informacion'), icon: <Info size={16} /> },
    { key: 'documents', label: t('Documents', 'Documentos'), icon: <FileText size={16} /> },
    { key: 'accounting', label: t('Accounting', 'Contabilidad'), icon: <Receipt size={16} /> },
    { key: 'tax-obligations', label: t('Tax Obligations', 'Obligaciones Fiscales'), icon: <Hash size={16} /> },
    { key: 'billing', label: t('Billing', 'Facturacion'), icon: <Coins size={16} /> },
    { key: 'activity', label: t('Activity', 'Actividad'), icon: <Activity size={16} /> },
  ];

  // Tax obligations handlers
  const sortedObligations = useMemo(
    () => [...obligations].sort((a, b) => {
      const order: Record<ObligationStatus, number> = { ACTIVE: 0, PAUSED: 1, REMOVED: 2 };
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      return a.formType.localeCompare(b.formType);
    }),
    [obligations],
  );

  const filteredObligations = obligationTab === 'all'
    ? sortedObligations
    : sortedObligations.filter(o => o.status === obligationTab.toUpperCase());

  const obligationCounts = {
    all: obligations.length,
    active: obligations.filter(o => o.status === 'ACTIVE').length,
    paused: obligations.filter(o => o.status === 'PAUSED').length,
    removed: obligations.filter(o => o.status === 'REMOVED').length,
  };

  const handleStatusChange = (obligationId: string, newStatus: ObligationStatus) => {
    const ob = obligations.find(o => o.id === obligationId);
    if (!ob) return;
    const oldStatus = ob.status;
    const now = new Date().toISOString();
    setObligations(prev => prev.map(o =>
      o.id === obligationId
        ? { ...o, status: newStatus, updatedByGestorId: GESTOR.id, updatedByGestorName: GESTOR.name, updatedAt: now }
        : o,
    ));
    setAuditLog(prev => [...prev, {
      id: uid(), obligationId, action: 'STATUS_CHANGE', oldStatus, newStatus,
      gestorName: GESTOR.name, details: `Changed ${ob.formType} from ${oldStatus} to ${newStatus}`, createdAt: now,
    }]);
  };

  const handleReassign = () => {
    const newObs = generateObligations(client.entityType, client.location, client.activityCode, client.rentsOffice);
    let added = 0;
    let skipped = 0;
    const toAdd: TaxObligation[] = [];

    for (const ob of newObs) {
      const match = obligations.find(e => e.formType === ob.formType && e.frequency === ob.frequency);
      if (match) {
        if (match.sourceOfTruth === 'GESTOR_ASSIGNED' || match.updatedByGestorId) { skipped++; continue; }
        skipped++;
      } else {
        toAdd.push({ id: uid(), formType: ob.formType, formDescription: ob.formDescription, frequency: ob.frequency, status: 'ACTIVE', sourceOfTruth: 'SYSTEM_ASSIGNED' });
        added++;
      }
    }
    if (toAdd.length > 0) setObligations(prev => [...prev, ...toAdd]);
    setReassignResult({ added, skipped, total: newObs.length });
    setTimeout(() => setReassignResult(null), 4000);
  };

  const handleAddObligation = (formType: string, frequency: Frequency) => {
    const now = new Date().toISOString();
    const obligationId = uid();
    setObligations(prev => [...prev, {
      id: obligationId, formType, formDescription: FORM_DESCRIPTIONS[formType] || `Modelo ${formType}`,
      frequency, status: 'ACTIVE', sourceOfTruth: 'GESTOR_ASSIGNED',
      updatedByGestorId: GESTOR.id, updatedByGestorName: GESTOR.name, updatedAt: now,
    }]);
    setAuditLog(prev => [...prev, {
      id: uid(), obligationId, action: 'CREATED', newStatus: 'ACTIVE',
      gestorName: GESTOR.name, details: `Manually added Modelo ${formType}`, createdAt: now,
    }]);
    setShowAddObligationModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-25 dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1440px] mx-auto px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft size={16} />
              {t('Back', 'Volver')}
            </button>
          </div>

          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t('Ask, search, or take action', 'Buscar, preguntar o actuar')}
                className="w-full pl-9 pr-16 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 border border-gray-200 dark:border-gray-600 rounded px-1.5 py-0.5">
                Ctrl+A
              </span>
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
            <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              <Bell size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Company Name + Tabs */}
      <div className="max-w-[1440px] mx-auto px-8">
        <div className="pt-8 pb-6">
          <h1 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-[38px]">
            {client.companyName}
          </h1>
        </div>

        <div className="flex items-center gap-0 border-b border-gray-200 dark:border-gray-700">
          {tabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === key
                  ? 'border-candosa-brand text-candosa-brand dark:text-white dark:border-white'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1440px] mx-auto px-8 py-8">
        {activeTab === 'information' && <InformationTab client={client} t={t} />}
        {activeTab === 'documents' && <PlaceholderTab label={t('Documents', 'Documentos')} icon={<FileText size={48} />} t={t} />}
        {activeTab === 'accounting' && <PlaceholderTab label={t('Accounting', 'Contabilidad')} icon={<Receipt size={48} />} t={t} />}
        {activeTab === 'tax-obligations' && (
          <TaxObligationsTab
            obligations={filteredObligations}
            counts={obligationCounts}
            auditLog={auditLog}
            tab={obligationTab}
            setTab={setObligationTab}
            showAudit={showAudit}
            setShowAudit={setShowAudit}
            reassignResult={reassignResult}
            onStatusChange={handleStatusChange}
            onReassign={handleReassign}
            onShowAddModal={() => setShowAddObligationModal(true)}
            client={client}
            t={t}
          />
        )}
        {activeTab === 'billing' && <PlaceholderTab label={t('Billing', 'Facturacion')} icon={<Coins size={48} />} t={t} />}
        {activeTab === 'activity' && <PlaceholderTab label={t('Activity', 'Actividad')} icon={<Activity size={48} />} t={t} />}
      </div>

      {/* Add Obligation Modal */}
      {showAddObligationModal && (
        <AddObligationModal
          onClose={() => setShowAddObligationModal(false)}
          onAdd={handleAddObligation}
          t={t}
        />
      )}
    </div>
  );
};

// ─── Info Card Component ────────────────────────────────────────

function InfoCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
      <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-200 dark:border-gray-700">
        <span className="text-gray-500 dark:text-gray-400">{icon}</span>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  );
}

function FieldGrid({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-6">{children}</div>;
}

function Field({ label, value }: { label: string; value?: string | React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 min-w-[240px] flex-1 max-w-[288px]">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
      {value ? (
        typeof value === 'string'
          ? <span className="text-base font-medium text-gray-900 dark:text-white">{value}</span>
          : value
      ) : (
        <span className="text-base text-gray-300 dark:text-gray-600">&mdash;</span>
      )}
    </div>
  );
}

// ─── Information Tab ────────────────────────────────────────────

function InformationTab({ client, t }: { client: ClientData; t: (en: string, es: string) => string }) {
  return (
    <div className="flex gap-6">
      {/* Left Column */}
      <div className="flex-1 min-w-0 space-y-6">
        {/* Main Information */}
        <InfoCard title={t('Main information', 'Informacion principal')} icon={<Building2 size={20} />}>
          <FieldGrid>
            <Field label={t('Registration number', 'Numero de registro')} value={client.registrationNumber} />
            <Field label={t('Incorporation date', 'Fecha de constitucion')} value={client.incorporationDate} />
            <Field label={t('Activity', 'Actividad')} value={client.activity} />
            <Field label={t('Tax ID / VAT', 'NIF / CIF')} value={client.taxId} />
            <Field label={t('Region', 'Region')} value={
              <div className="flex items-center gap-2">
                <span className="text-base font-medium text-gray-900 dark:text-white">{client.region}</span>
              </div>
            } />
            <Field label={t('Status', 'Estado')} value={
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success-700 dark:text-success-300">
                <span className="w-2 h-2 rounded-full bg-success-500" />
                {t('Active client', 'Cliente activo')}
              </span>
            } />
          </FieldGrid>
        </InfoCard>

        {/* Capital and Governance */}
        <InfoCard title={t('Capital and Governance', 'Capital y Gobierno')} icon={<Coins size={20} />}>
          <FieldGrid>
            <Field label={t('Capital amount', 'Capital social')} value={client.capitalAmount} />
            <Field label={t('Number of shares', 'Numero de participaciones')} value={client.numberOfShares} />
            <Field label={t('Price of a share', 'Precio por participacion')} value={client.pricePerShare} />
            <Field label={t('Governance type', 'Tipo de gobierno')} value={client.governanceType} />
          </FieldGrid>
        </InfoCard>

        {/* Members */}
        <InfoCard title={t('Members', 'Socios')} icon={<Briefcase size={20} />}>
          <div className="divide-y divide-gray-200 dark:divide-gray-700 -mx-5">
            {client.members.map((member, idx) => (
              <div key={idx} className="px-5 py-5 first:pt-0 last:pb-0">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{member.name}</h4>
                <FieldGrid>
                  <Field label={t('Role', 'Cargo')} value={member.role} />
                  <Field label={t('Date of Birth', 'Fecha de nacimiento')} value={member.dateOfBirth} />
                  <Field label={t('Place of Birth', 'Lugar de nacimiento')} value={member.placeOfBirth} />
                  <Field label={t('Marital Status', 'Estado civil')} value={member.maritalStatus} />
                  <Field label={t('Social Security Number', 'Numero de Seguridad Social')} value={member.ssn} />
                  <Field label="IBAN" value={member.iban} />
                  <Field label={t('Home Address', 'Direccion')} value={member.homeAddress} />
                  <Field label={t('Phone', 'Telefono')} value={member.phone} />
                  <Field label={t('Email', 'Correo')} value={member.email} />
                </FieldGrid>
              </div>
            ))}
          </div>
        </InfoCard>

        {/* Additional Information */}
        <InfoCard title={t('Additional information', 'Informacion adicional')} icon={<Info size={20} />}>
          <FieldGrid>
            <Field label={t('Employee count', 'Numero de empleados')} value={String(client.employeeCount)} />
            <Field label={t('Estimated annual revenue', 'Facturacion anual estimada')} value={client.estimatedRevenue} />
            <Field label={t('Activity type', 'Tipo de actividad')} value={client.activityType} />
            <Field label={t('Client type', 'Tipo de cliente')} value={client.clientType} />
            <Field label={t('Area of activity', 'Area de actividad')} value={client.areaOfActivity} />
          </FieldGrid>
        </InfoCard>
      </div>

      {/* Right Column (sticky sidebar) */}
      <div className="w-[400px] flex-shrink-0 space-y-6">
        <div className="sticky top-[85px] space-y-6">
          {/* Contact Details */}
          <InfoCard title={t('Contact details', 'Datos de contacto')} icon={<Phone size={20} />}>
            <div className="space-y-5">
              <Field label={t('Phone', 'Telefono')} value={client.contactPhone} />
              <Field label={t('Email', 'Correo')} value={client.contactEmail} />
              <Field label={t('Fiscal address', 'Domicilio fiscal')} value={client.fiscalAddress} />
              <Field label={t('Office address', 'Direccion de oficina')} value={client.officeAddress} />
            </div>
          </InfoCard>

          {/* Linked Employees */}
          <InfoCard title={t('Linked employees', 'Empleados vinculados')} icon={<Users size={20} />}>
            <div className="space-y-5">
              {client.gestors.map((name, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <Field label="Gestor" value={name} />
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                    <ArrowLeftRight size={16} />
                  </button>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <Field label={t('Accountant', 'Contable')} value={client.accountant} />
                <button className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                  <ArrowLeftRight size={16} />
                </button>
              </div>
            </div>
          </InfoCard>
        </div>
      </div>
    </div>
  );
}

// ─── Tax Obligations Tab ────────────────────────────────────────

function TaxObligationsTab({
  obligations, counts, auditLog, tab, setTab, showAudit, setShowAudit,
  reassignResult, onStatusChange, onReassign, onShowAddModal, client, t,
}: {
  obligations: TaxObligation[];
  counts: Record<string, number>;
  auditLog: AuditEntry[];
  tab: 'all' | 'active' | 'paused' | 'removed';
  setTab: (t: 'all' | 'active' | 'paused' | 'removed') => void;
  showAudit: boolean;
  setShowAudit: (v: boolean) => void;
  reassignResult: { added: number; skipped: number; total: number } | null;
  onStatusChange: (id: string, status: ObligationStatus) => void;
  onReassign: () => void;
  onShowAddModal: () => void;
  client: ClientData;
  t: (en: string, es: string) => string;
}) {
  const statusTabs: { key: typeof tab; label: string }[] = [
    { key: 'all', label: t('All', 'Todas') },
    { key: 'active', label: t('Active', 'Activas') },
    { key: 'paused', label: t('Paused', 'Pausadas') },
    { key: 'removed', label: t('Removed', 'Eliminadas') },
  ];

  return (
    <div className="space-y-6">
      {/* Client summary + actions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                {client.entityType === 'AUTONOMO' ? <User size={12} /> : <Building2 size={12} />}
                {client.entityType === 'AUTONOMO' ? 'Autonomo' : 'Sociedad'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                <MapPin size={12} />
                {client.location === 'PENINSULA' ? t('Peninsula', 'Peninsula') : 'Canarias'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                <Hash size={12} />
                IAE: {client.activityCode}
              </span>
              {client.rentsOffice && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                  <Home size={12} />
                  {t('Rents office', 'Alquila oficina')}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {client.activity}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
            <button
              onClick={() => setShowAudit(!showAudit)}
              className="text-sm font-medium text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              {showAudit ? t('Hide Log', 'Ocultar Log') : t('Audit Log', 'Auditoria')}
            </button>
            <button
              onClick={onReassign}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <RefreshCw size={16} />
              {t('Re-run Rules', 'Re-ejecutar Reglas')}
            </button>
            <button
              onClick={onShowAddModal}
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
      {showAudit && <AuditLogPanel logs={auditLog} t={t} />}

      {/* Status filter tabs */}
      <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 overflow-x-auto">
        {statusTabs.map(({ key, label }) => (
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
        {obligations.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
            {t('No obligations in this category', 'Sin obligaciones en esta categoria')}
          </div>
        ) : (
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">{t('Form', 'Modelo')}</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">{t('Frequency', 'Frecuencia')}</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">{t('Status', 'Estado')}</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">{t('Source', 'Origen')}</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">{t('Modified By', 'Modificado Por')}</th>
                <th className="text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3">{t('Actions', 'Acciones')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {obligations.map(ob => (
                <ObligationRow key={ob.id} obligation={ob} onStatusChange={onStatusChange} t={t} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── Obligation Row ─────────────────────────────────────────────

function ObligationRow({ obligation: ob, onStatusChange, t }: {
  obligation: TaxObligation;
  onStatusChange: (id: string, status: ObligationStatus) => void;
  t: (en: string, es: string) => string;
}) {
  const isGestorSource = ob.sourceOfTruth === 'GESTOR_ASSIGNED';
  const isModified = ob.updatedByGestorId != null;
  const statusCfg = STATUS_CONFIG[ob.status];

  return (
    <tr className={`transition-colors ${isGestorSource ? 'bg-candosa-brand/[0.03] dark:bg-candosa-brand/[0.06]' : 'hover:bg-gray-50 dark:hover:bg-gray-700/30'}`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {isGestorSource && <span className="w-2 h-2 rounded-full bg-candosa-orange flex-shrink-0" title={t('Gestor assigned', 'Asignado por gestor')} />}
          <div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">{ob.formType.startsWith('EXENTO') ? ob.formType.replace('_', ' ') : `Modelo ${ob.formType}`}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{ob.formDescription}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3"><span className="text-sm text-gray-700 dark:text-gray-300">{ob.frequency === 'QUARTERLY' ? t('Quarterly', 'Trimestral') : t('Yearly', 'Anual')}</span></td>
      <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusCfg.classes}`}>{t(statusCfg.label.en, statusCfg.label.es)}</span></td>
      <td className="px-4 py-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${isGestorSource ? 'bg-gray-50 text-gray-900 border-gray-300 dark:bg-gray-700 dark:text-white dark:border-gray-600 font-semibold' : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600'}`}>
          {isGestorSource ? 'Gestor' : t('System', 'Sistema')}
        </span>
        {isModified && !isGestorSource && <span className="text-xs text-candosa-orange ml-1">*</span>}
      </td>
      <td className="px-4 py-3">
        {ob.updatedByGestorName ? (
          <div>
            <div className="text-sm text-gray-700 dark:text-gray-300">{ob.updatedByGestorName}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{ob.updatedAt ? new Date(ob.updatedAt).toLocaleDateString('es-ES') : ''}</div>
          </div>
        ) : <span className="text-sm text-gray-300 dark:text-gray-600">&mdash;</span>}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          {ob.status === 'ACTIVE' && (
            <>
              <button onClick={() => onStatusChange(ob.id, 'PAUSED')} className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-warning-200 text-warning-700 hover:bg-warning-50 dark:border-warning-700 dark:text-warning-300 dark:hover:bg-warning-900/30 transition-colors"><Pause size={12} />{t('Pause', 'Pausar')}</button>
              <button onClick={() => onStatusChange(ob.id, 'REMOVED')} className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-error-200 text-error-700 hover:bg-error-50 dark:border-error-700 dark:text-error-300 dark:hover:bg-error-900/30 transition-colors"><Trash2 size={12} />{t('Remove', 'Eliminar')}</button>
            </>
          )}
          {ob.status === 'PAUSED' && (
            <>
              <button onClick={() => onStatusChange(ob.id, 'ACTIVE')} className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-success-200 text-success-700 hover:bg-success-50 dark:border-success-700 dark:text-success-300 dark:hover:bg-success-900/30 transition-colors"><Play size={12} />{t('Reactivate', 'Reactivar')}</button>
              <button onClick={() => onStatusChange(ob.id, 'REMOVED')} className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-error-200 text-error-700 hover:bg-error-50 dark:border-error-700 dark:text-error-300 dark:hover:bg-error-900/30 transition-colors"><Trash2 size={12} />{t('Remove', 'Eliminar')}</button>
            </>
          )}
          {ob.status === 'REMOVED' && (
            <button onClick={() => onStatusChange(ob.id, 'ACTIVE')} className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg border border-success-200 text-success-700 hover:bg-success-50 dark:border-success-700 dark:text-success-300 dark:hover:bg-success-900/30 transition-colors"><RotateCcw size={12} />{t('Restore', 'Restaurar')}</button>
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
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{t('Audit Log', 'Registro de Auditoria')}</h3>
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
                <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(log.createdAt).toLocaleString('es-ES')}</span>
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

function AddObligationModal({ onClose, onAdd, t }: {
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
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t('Add Obligation (Manual)', 'Anadir Obligacion (Manual)')}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" aria-label={t('Close', 'Cerrar')}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-start gap-2 p-3 bg-candosa-brand/5 border border-candosa-brand/15 rounded-lg">
            <AlertCircle size={16} className="text-candosa-brand mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {t("This obligation will be marked as GESTOR_ASSIGNED and won't be overwritten by automatic rules.", 'Esta obligacion se marcara como GESTOR_ASSIGNED y no sera sobrescrita por las reglas automaticas.')}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t('Tax Form', 'Modelo Fiscal')}</label>
            <select value={formType} onChange={e => setFormType(e.target.value)} className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent" required>
              <option value="">{t('Select a form...', 'Selecciona un modelo...')}</option>
              {Object.entries(FORM_DESCRIPTIONS).map(([code, desc]) => (
                <option key={code} value={code}>{code.startsWith('EXENTO') ? code.replace('_', ' ') : `Modelo ${code}`} — {desc}</option>
              ))}
              <option value="CUSTOM">{t('Other (custom)...', 'Otro (personalizado)...')}</option>
            </select>
          </div>
          {formType === 'CUSTOM' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t('Custom Form Code', 'Codigo de Modelo Personalizado')}</label>
              <input type="text" value={customFormType} onChange={e => setCustomFormType(e.target.value)} placeholder={t('e.g. 347', 'ej. 347')} className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent" required />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t('Frequency', 'Frecuencia')}</label>
            <div className="flex gap-4">
              {(['QUARTERLY', 'YEARLY'] as const).map(val => (
                <label key={val} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="freq" value={val} checked={frequency === val} onChange={() => setFrequency(val)} className="accent-[#3E526B]" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{val === 'QUARTERLY' ? t('Quarterly', 'Trimestral') : t('Yearly', 'Anual')}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">{t('Cancel', 'Cancelar')}</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:ring-offset-2 dark:focus:ring-offset-gray-800">{t('Add Obligation', 'Anadir Obligacion')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Placeholder Tab ────────────────────────────────────────────

function PlaceholderTab({ label, icon, t }: { label: string; icon: React.ReactNode; t: (en: string, es: string) => string }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-12 text-center">
      <div className="mx-auto text-gray-300 dark:text-gray-600 mb-4">{icon}</div>
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{label}</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {t('This section is coming soon.', 'Esta seccion estara disponible pronto.')}
      </p>
    </div>
  );
}
