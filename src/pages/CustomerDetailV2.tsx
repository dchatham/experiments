import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, FileText, Phone, Mail, MapPin, Bell,
  Download, Upload, ChevronDown, LogOut, CheckCircle2,
  Clock, AlertTriangle, AlertCircle, RefreshCw, Archive,
  Filter, Package, Layers, ExternalLink, FolderOpen, Calculator,
  type LucideIcon,
} from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import {
  getCustomerName, getCustomerIAEForDemo, generateContactInfo,
  seededRandom, hashString, isProjectBased, getActivityProjects,
  type IAEEntry, type Project,
} from '../data/customerUtils';
import {
  DocTypeTabs, TaxResultsPanel,
  filterByDocType,
  type DocType,
} from './InvoicePanels';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PipelineStatus =
  | 'new' | 'to_review' | 'ready' | 'client_review' | 'processed' | 'registered';

export interface Invoice {
  id: string;
  name: string;
  type: string;
  uploadDate: Date;
  size: string;
  status: PipelineStatus;
  amount: string;
  vendor: string;
  activityCode: string;
  projectId?: string;   // set for invoices belonging to a project-based activity
}

// ─── Pipeline status config ───────────────────────────────────────────────────

export const STATUS_CONFIG: Record<PipelineStatus, {
  label: string; labelEs: string; phase: string; phaseEs: string;
  color: string; bg: string; border: string;
  icon: LucideIcon;
}> = {
  new:           { label: 'New',                  labelEs: 'Nuevo',                phase: 'Upload & L1 Parsing',               phaseEs: 'Carga y Análisis L1',             color: 'text-blue-600 dark:text-blue-400',      bg: 'bg-blue-50 dark:bg-blue-900/20',      border: 'border-blue-200 dark:border-blue-800',      icon: Clock },
  to_review:     { label: 'To Review',            labelEs: 'A Revisar',            phase: 'L1 OCR Failed / Post-Incidence',    phaseEs: 'OCR L1 Fallido / Post-Incidencia',color: 'text-amber-600 dark:text-amber-400',    bg: 'bg-amber-50 dark:bg-amber-900/20',    border: 'border-amber-200 dark:border-amber-800',    icon: AlertTriangle },
  ready:         { label: 'Ready to Process',     labelEs: 'Listo para Procesar',  phase: 'L1 OCR Passed — Validation Queue', phaseEs: 'OCR L1 OK — Cola de Validación',  color: 'text-primary-600 dark:text-primary-400',bg: 'bg-primary-50 dark:bg-primary-900/20',border: 'border-primary-200 dark:border-primary-800',icon: CheckCircle2 },
  client_review: { label: 'Review by Client',     labelEs: 'A revisar por cliente',phase: 'Incidence — Client Action Needed',  phaseEs: 'Incidencia — Acción del Cliente', color: 'text-orange-600 dark:text-orange-400',  bg: 'bg-orange-50 dark:bg-orange-900/20',  border: 'border-orange-200 dark:border-orange-800',  icon: AlertCircle },
  processed:     { label: 'Processed',            labelEs: 'Procesado',            phase: 'Sent to External OCR',              phaseEs: 'Enviado a OCR Externo',           color: 'text-purple-600 dark:text-purple-400',  bg: 'bg-purple-50 dark:bg-purple-900/20',  border: 'border-purple-200 dark:border-purple-800',  icon: RefreshCw },
  registered:    { label: 'Registered',           labelEs: 'Registrado',           phase: 'Locked / ERP Synced',               phaseEs: 'Bloqueado / Sincronizado ERP',    color: 'text-emerald-600 dark:text-emerald-400',bg: 'bg-emerald-50 dark:bg-emerald-900/20',border: 'border-emerald-200 dark:border-emerald-800',icon: Archive },
};

export const STATUS_ORDER: PipelineStatus[] =
  ['to_review', 'client_review', 'ready', 'processed'];

// ─── Mock data ────────────────────────────────────────────────────────────────

const DOC_TYPES = ['Factura Emitida', 'Factura Recibida', 'Nómina', 'Justificante de Gasto', 'Extracto Bancario', 'Alta IAE'];
const VENDORS   = ['Proveedor Tech S.L.', 'Distribuciones Norte S.A.', 'Servicios Integrales S.L.', 'Consultoría Digital S.A.', 'Logística Express S.L.', 'Materiales Industriales S.A.'];
const STATUS_POOL: PipelineStatus[] = ['to_review','to_review','client_review','ready','ready','ready','processed','processed'];

export const generateInvoices = (clientName: string, activities: IAEEntry[]): Invoice[] => {
  const seed = hashString(clientName);
  const count = 22 + Math.floor(seededRandom(seed) * 10);
  const projectMap: Record<string, Project[]> = {};
  activities.forEach(act => {
    if (isProjectBased(act.code, activities))
      projectMap[act.code] = getActivityProjects(act.code, clientName);
  });

  // Guarantee one Factura Emitida + one Factura Recibida per status so all filters show counts
  const INVOICE_TYPES = ['Factura Emitida', 'Factura Recibida'] as const;
  const guaranteed: Invoice[] = STATUS_ORDER.flatMap((status, si) =>
    INVOICE_TYPES.map((type, ti) => {
      const g = si * 2 + ti + 1;
      const r = (n: number) => seededRandom(seed + g * 13 + n);
      const activity = activities[Math.floor(r(7) * activities.length)];
      const projects = projectMap[activity.code];
      return {
        id: `inv-g${g}`,
        name: `${type.replace(/\s+/g, '_')}_${String(g).padStart(3, '0')}.pdf`,
        type,
        uploadDate: new Date(Date.now() - Math.floor(r(3) * 45) * 86400000),
        size: `${Math.floor(r(5) * 800) + 80} KB`,
        status,
        amount: `€${(Math.floor(r(4) * 8000) + 200).toLocaleString('es-ES')}`,
        vendor: VENDORS[Math.floor(r(6) * VENDORS.length)],
        activityCode: activity.code,
        projectId: projects ? projects[Math.floor(r(8) * projects.length)].id : undefined,
      };
    })
  );

  const random: Invoice[] = Array.from({ length: count }, (_, i) => {
    const r = (n: number) => seededRandom(seed + (i + 50) * 17 + n);
    const type   = DOC_TYPES[Math.floor(r(1) * DOC_TYPES.length)];
    const status = STATUS_POOL[Math.floor(r(2) * STATUS_POOL.length)];
    const activity = activities[Math.floor(r(7) * activities.length)];
    const projects = projectMap[activity.code];
    return {
      id: `inv-${i}`,
      name: `${type.replace(/\s+/g, '_')}_${String(i + 13).padStart(3, '0')}.pdf`,
      type,
      uploadDate: new Date(Date.now() - Math.floor(r(3) * 45) * 86400000),
      size: `${Math.floor(r(5) * 800) + 80} KB`,
      status,
      amount: `€${(Math.floor(r(4) * 8000) + 200).toLocaleString('es-ES')}`,
      vendor: VENDORS[Math.floor(r(6) * VENDORS.length)],
      activityCode: activity.code,
      projectId: projects ? projects[Math.floor(r(8) * projects.length)].id : undefined,
    };
  });

  return [...guaranteed, ...random].sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime());
};

// ─── Shared pill component ────────────────────────────────────────────────────

export const StatusPill: React.FC<{ status: PipelineStatus; language: 'en' | 'es' }> = ({ status, language }) => {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
      <Icon size={10} />
      {language === 'en' ? cfg.label : cfg.labelEs}
    </span>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

export const CustomerDetailV2: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { customerId = 'client-1' } = useParams<{ customerId: string }>();

  const customerName  = useMemo(() => getCustomerName(customerId), [customerId]);
  const contactInfo   = useMemo(() => generateContactInfo(customerName), [customerName]);
  const activities    = useMemo(() => getCustomerIAEForDemo(customerId), [customerId]);
  const invoices      = useMemo(() => generateInvoices(customerName, activities), [customerName, activities]);

  // Pre-compute project lists for each project-based activity
  const projectsByActivity = useMemo(() => {
    const map: Record<string, Project[]> = {};
    activities.forEach(act => {
      if (isProjectBased(act.code, activities))
        map[act.code] = getActivityProjects(act.code, customerName);
    });
    return map;
  }, [activities, customerName]);

  const [language, setLanguage]             = useState<'en' | 'es'>('en');
  const [activeActivity, setActiveActivity] = useState<string>('all');
  const [activeProject, setActiveProject]   = useState<string>('all');
  const [activeDocType, setActiveDocType]   = useState<DocType>('sales');
  const [activeStatus, setActiveStatus]     = useState<PipelineStatus | 'all'>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen]   = useState(false);
  const [rightPanel, setRightPanel]           = useState<'tax' | 'detail'>('tax');

  const multiActivity = activities.length > 1;

  // projects available for the selected activity (if project-based)
  const currentProjects = activeActivity !== 'all'
    ? (projectsByActivity[activeActivity] ?? null)
    : null;

  // Scope by activity
  const activityInvoices = useMemo(() =>
    activeActivity === 'all' ? invoices : invoices.filter(inv => inv.activityCode === activeActivity),
    [invoices, activeActivity]);

  // Scope by project
  const projectInvoices = useMemo(() =>
    !currentProjects || activeProject === 'all'
      ? activityInvoices
      : activityInvoices.filter(inv => inv.projectId === activeProject),
    [activityInvoices, currentProjects, activeProject]);

  // Sales and Purchases containers apply project filter; other containers are project-agnostic
  const isInvoiceContainer = activeDocType === 'sales' || activeDocType === 'purchases';

  // Scope by container (doc type)
  const containerInvoices = useMemo(() =>
    filterByDocType(isInvoiceContainer ? projectInvoices : activityInvoices, activeDocType),
    [projectInvoices, activityInvoices, activeDocType, isInvoiceContainer]);

  // Status counts — only meaningful for invoices
  const countsByStatus = useMemo(() =>
    STATUS_ORDER.reduce<Record<string, number>>((acc, s) => {
      acc[s] = containerInvoices.filter(inv => inv.status === s).length;
      return acc;
    }, {}), [containerInvoices]);

  // Final list — status filter only applies within invoices container
  const filtered = useMemo(() =>
    isInvoiceContainer && activeStatus !== 'all'
      ? containerInvoices.filter(inv => inv.status === activeStatus)
      : containerInvoices,
    [containerInvoices, activeDocType, activeStatus]);

  const readyCount = useMemo(() => containerInvoices.filter(inv => inv.status === 'ready').length, [containerInvoices]);

  const activityCounts = useMemo(() =>
    activities.reduce<Record<string, number>>((acc, act) => {
      acc[act.code] = invoices.filter(inv => inv.activityCode === act.code).length;
      return acc;
    }, {}), [activities, invoices]);

  const handleActivityChange = (code: string) => {
    setActiveActivity(code);
    setActiveProject('all');
    setActiveStatus('all');
    setSelectedInvoice(null);
  };

  const handleProjectChange = (id: string) => {
    setActiveProject(id);
    setActiveStatus('all');
    setSelectedInvoice(null);
  };

  const handleDownloadZip = () => {
    const scope = activeProject !== 'all'
      ? currentProjects?.find(p => p.id === activeProject)?.name ?? activeProject
      : activeActivity !== 'all'
        ? `IAE ${activeActivity}`
        : language === 'en' ? 'all activities' : 'todas las actividades';
    alert(language === 'en'
      ? `Downloading ${readyCount} invoices as ZIP for OCR — ${scope}`
      : `Descargando ${readyCount} facturas en ZIP para OCR — ${scope}`);
  };

  const formatDate = (d: Date) =>
    new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-white dark:bg-gray-950">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              </button>
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <button onClick={() => navigate('/dashboard')} className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Dashboard</button>
              <span className="text-gray-300 dark:text-gray-600">/</span>
              <h1 className="text-sm font-semibold text-gray-900 dark:text-white">{customerName}</h1>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">Invoice Pipeline v2</span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(`/customer/${customerId}/v3`)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 rounded-lg transition-colors">
                <Layers size={13} /> v3 table view
              </button>
              <button onClick={() => navigate(`/client/${customerId}/upload`)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 rounded-lg transition-colors">
                <ExternalLink size={13} /> {language === 'en' ? 'Client upload' : 'Vista cliente'}
              </button>
              <button onClick={() => navigate('/dashboard')} className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <Bell size={20} className="text-gray-600 dark:text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
              <ThemeToggle />
              <div className="flex items-center gap-1">
                {(['en', 'es'] as const).map(lang => (
                  <button key={lang} onClick={() => setLanguage(lang)} className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${language === lang ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>{lang.toUpperCase()}</button>
                ))}
              </div>
              <div className="relative">
                <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center gap-2 hover:opacity-80">
                  <div className="w-9 h-9 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-sm">
                    {customerName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <ChevronDown size={14} className="text-gray-600 dark:text-gray-400" />
                </button>
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{customerName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{contactInfo.email}</p>
                    </div>
                    <button onClick={() => { setIsUserMenuOpen(false); navigate('/dashboard'); }} className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2">
                      <ArrowLeft size={14} /> Back to Dashboard
                    </button>
                    <button onClick={() => navigate('/')} className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Client info bar */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 flex items-center gap-6">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-candosa-orange/50 to-candosa-orange flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {customerName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{customerName}</p>
              <div className="flex items-center gap-4 mt-0.5">
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Phone size={10} />{contactInfo.phone}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Mail size={10} />{contactInfo.email}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><MapPin size={10} />{contactInfo.address}, {contactInfo.city}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1"><Layers size={12} />{language === 'en' ? 'Activities:' : 'Actividades:'}</span>
              {activities.map(act => (
                <button key={act.code} onClick={() => handleActivityChange(act.code)}
                  title={act.description}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${activeActivity === act.code ? 'bg-primary-600 text-white border-primary-600' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-primary-400'}`}>
                  IAE {act.code}
                  {isProjectBased(act.code, activities) && <FolderOpen size={10} className="opacity-70" />}
                </button>
              ))}
            </div>
            <div className="hidden xl:flex items-center gap-4 flex-shrink-0 border-l border-gray-200 dark:border-gray-700 pl-4">
              {STATUS_ORDER.map(s => {
                const n = countsByStatus[s] ?? 0;
                if (n === 0) return null;
                const cfg = STATUS_CONFIG[s];
                return (
                  <button key={s} onClick={() => setActiveStatus(s)} className={`flex flex-col items-center transition-opacity ${activeStatus !== 'all' && activeStatus !== s ? 'opacity-40' : ''}`}>
                    <span className={`text-base font-bold leading-none ${cfg.color}`}>{n}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 whitespace-nowrap">{language === 'en' ? cfg.label : cfg.labelEs}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-hidden max-w-[1920px] mx-auto w-full px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-5 h-full">

          {/* Left panel */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col overflow-hidden">

            {/* Level 1 — document container tabs (always first) */}
            <DocTypeTabs
              invoices={invoices}
              active={activeDocType}
              onChange={t => { setActiveDocType(t); setActiveActivity('all'); setActiveProject('all'); setActiveStatus('all'); setSelectedInvoice(null); }}
              language={language}
            />

            {/* Level 2 — only for Invoices container */}
            {isInvoiceContainer && (
              <>
                {/* Activity tabs */}
                {multiActivity && (
                  <div className="flex border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
                    <button onClick={() => handleActivityChange('all')}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-medium transition-colors border-b-2 ${activeActivity === 'all' ? 'text-gray-900 dark:text-white border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10' : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200'}`}>
                      <Layers size={13} />{language === 'en' ? `All activities (${invoices.filter(inv => inv.type === 'Factura Emitida' || inv.type === 'Factura Recibida').length})` : `Todas las actividades (${invoices.filter(inv => inv.type === 'Factura Emitida' || inv.type === 'Factura Recibida').length})`}
                    </button>
                    {activities.map(act => (
                      <button key={act.code} onClick={() => handleActivityChange(act.code)}
                        className={`flex-1 flex flex-col items-center px-2 py-2.5 text-xs font-medium transition-colors border-b-2 ${activeActivity === act.code ? 'text-gray-900 dark:text-white border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10' : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200'}`}
                        title={act.description}>
                        <span className="font-semibold flex items-center gap-1">
                          {act.description}
                          {isProjectBased(act.code, activities) && <FolderOpen size={10} />}
                        </span>
                        <span className="text-gray-400 dark:text-gray-500 mt-0.5">IAE {act.code}</span>
                        <span className="mt-0.5 text-gray-400">({activityCounts[act.code] ?? 0})</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Project sub-filter */}
                {currentProjects && (
                  <div className="px-3 py-2.5 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40 flex-shrink-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <FolderOpen size={12} className="text-gray-400 flex-shrink-0" />
                      <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">{language === 'en' ? 'Project:' : 'Proyecto:'}</span>
                      <button onClick={() => handleProjectChange('all')}
                        className={`px-2 py-0.5 rounded-full text-xs font-medium border transition-colors ${activeProject === 'all' ? 'bg-gray-800 dark:bg-white text-white dark:text-gray-900 border-gray-800 dark:border-white' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-400'}`}>
                        {language === 'en' ? `All (${activityInvoices.length})` : `Todos (${activityInvoices.length})`}
                      </button>
                      {currentProjects.map(proj => {
                        const n = activityInvoices.filter(inv => inv.projectId === proj.id).length;
                        return (
                          <button key={proj.id} onClick={() => handleProjectChange(proj.id)}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border transition-colors ${activeProject === proj.id ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-primary-400'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${proj.status === 'active' ? 'bg-emerald-500' : proj.status === 'paused' ? 'bg-amber-500' : 'bg-gray-400'}`} />
                            {proj.name} ({n})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Status filter bar */}
                <div className="px-4 pt-3 pb-3 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <Filter size={13} className="text-gray-400" />
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">{language === 'en' ? 'Invoice Pipeline' : 'Pipeline de Facturas'}</span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">{filtered.length} {language === 'en' ? 'invoices' : 'facturas'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        title={language === 'en' ? 'Upload on behalf of client' : 'Subir en nombre del cliente'}
                        className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-400 dark:hover:border-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                        <Upload size={11} />
                        {language === 'en' ? 'Upload' : 'Subir'}
                      </button>
                      {(countsByStatus['client_review'] ?? 0) > 0 && (
                        <button onClick={() => setActiveStatus(activeStatus === 'client_review' ? 'all' : 'client_review')}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${activeStatus === 'client_review' ? 'bg-red-600 text-white border-red-600' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40'}`}>
                          <AlertCircle size={12} />
                          {language === 'en' ? 'Issues' : 'Incidencias'} ({countsByStatus['client_review']})
                        </button>
                      )}
                      {readyCount > 0 && (
                        <button onClick={handleDownloadZip} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium rounded-lg transition-colors">
                          <Download size={13} /> ZIP ({readyCount})
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button onClick={() => setActiveStatus('all')}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${activeStatus === 'all' ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
                      {language === 'en' ? 'All' : 'Todos'}
                    </button>
                    {STATUS_ORDER.map(s => {
                      const cfg = STATUS_CONFIG[s]; const Icon = cfg.icon; const n = countsByStatus[s] ?? 0;
                      return (
                        <button key={s} onClick={() => setActiveStatus(s)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${activeStatus === s ? `${cfg.bg} ${cfg.color} ${cfg.border}` : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                          <Icon size={11} />{language === 'en' ? cfg.label : cfg.labelEs}<span className={activeStatus === s ? '' : 'text-gray-400 dark:text-gray-500'}>({n})</span>
                        </button>
                      );
                    })}
                  </div>
                  {activeStatus !== 'all' && (
                    <div className={`mt-2 px-3 py-1.5 rounded-lg text-xs ${STATUS_CONFIG[activeStatus].bg} ${STATUS_CONFIG[activeStatus].color} border ${STATUS_CONFIG[activeStatus].border}`}>
                      <span className="font-medium">{language === 'en' ? 'Phase:' : 'Fase:'}</span>{' '}
                      {language === 'en' ? STATUS_CONFIG[activeStatus].phase : STATUS_CONFIG[activeStatus].phaseEs}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Invoice list */}
            <div className="flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <Package size={32} className="text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-sm text-gray-400 dark:text-gray-500">{language === 'en' ? 'No invoices in this view' : 'No hay facturas en esta vista'}</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filtered.map(inv => {
                    const cfg = STATUS_CONFIG[inv.status];
                    const isSelected = selectedInvoice?.id === inv.id;
                    const projName = currentProjects?.find(p => p.id === inv.projectId)?.name
                      ?? (inv.projectId ? Object.values(projectsByActivity).flat().find(p => p.id === inv.projectId)?.name : undefined);
                    const isInvoice = isInvoiceContainer;
                    return (
                      <li key={inv.id} onClick={() => { const next = isSelected ? null : inv; setSelectedInvoice(next); if (next) setRightPanel('detail'); }}
                        className={`px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${isSelected ? 'bg-primary-50 dark:bg-primary-900/20 border-l-2 border-primary-500' : ''}`}>
                        <div className="flex items-start gap-3">
                          <div className={`mt-0.5 p-1.5 rounded-md flex-shrink-0 ${isInvoice ? cfg.bg : 'bg-gray-100 dark:bg-gray-700'}`}>
                            <FileText size={14} className={isInvoice ? cfg.color : 'text-gray-500 dark:text-gray-400'} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{inv.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{inv.vendor}</p>
                            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                              {isInvoice && <StatusPill status={inv.status} language={language} />}
                              {isInvoice && (inv.type === 'Factura Emitida' || inv.type === 'Factura Recibida') && (
                                <span className={`inline-flex px-1.5 py-0.5 rounded text-xs font-medium border ${inv.type === 'Factura Emitida' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700' : 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-700'}`}>
                                  {inv.type === 'Factura Emitida' ? (language === 'en' ? 'Sales' : 'Emitida') : (language === 'en' ? 'Purchase' : 'Recibida')}
                                </span>
                              )}
                              {isInvoice && multiActivity && activeActivity === 'all' && (
                                <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600">IAE {inv.activityCode}</span>
                              )}
                              {isInvoice && projName && (
                                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
                                  <FolderOpen size={10} />{projName}
                                </span>
                              )}
                              <span className="text-xs text-gray-400 dark:text-gray-500">{formatDate(inv.uploadDate)}</span>
                            </div>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">{inv.amount}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{inv.size}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Right panel: tabbed — Tax Results | Invoice Detail */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
              <button onClick={() => setRightPanel('tax')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${rightPanel === 'tax' ? 'text-gray-900 dark:text-white border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'}`}>
                <Calculator size={14} />
                {language === 'en' ? 'Tax Results' : 'Resultados Fiscales'}
              </button>
              <button
                onClick={() => selectedInvoice && setRightPanel('detail')}
                disabled={!selectedInvoice}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${rightPanel === 'detail' ? 'text-gray-900 dark:text-white border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : selectedInvoice ? 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300' : 'text-gray-300 dark:text-gray-600 border-transparent cursor-not-allowed'}`}>
                <FileText size={14} />
                {language === 'en' ? 'Invoice Detail' : 'Detalle'}
                {selectedInvoice && <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />}
              </button>
            </div>
            {/* Panel body */}
            {rightPanel === 'tax' ? (
              <TaxResultsPanel language={language} collapsible={false} flat />
            ) : selectedInvoice ? (
              <InvoiceDetail invoice={selectedInvoice} activities={activities} projectsByActivity={projectsByActivity} language={language} onClose={() => { setSelectedInvoice(null); setRightPanel('tax'); }} onDownload={handleDownloadZip} compact />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-10">
                <div className="w-14 h-14 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center mb-4">
                  <FileText size={24} className="text-gray-300 dark:text-gray-500" />
                </div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{language === 'en' ? 'Select an invoice to view details' : 'Selecciona una factura para ver los detalles'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Invoice detail panel (shared between V2 and V3) ─────────────────────────

export const InvoiceDetail: React.FC<{
  invoice: Invoice;
  activities: IAEEntry[];
  projectsByActivity: Record<string, Project[]>;
  language: 'en' | 'es';
  onClose: () => void;
  onDownload: () => void;
  compact?: boolean;
}> = ({ invoice, activities, projectsByActivity, language, onClose, onDownload, compact = false }) => {
  const cfg = STATUS_CONFIG[invoice.status];
  const Icon = cfg.icon;
  const projName = Object.values(projectsByActivity).flat().find(p => p.id === invoice.projectId)?.name;
  const actData = activities.find(a => a.code === invoice.activityCode);
  const multiActivity = activities.length > 1;

  const formatDate = (d: Date) =>
    new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`border-b border-gray-100 dark:border-gray-700 flex-shrink-0 ${compact ? 'px-4 py-3' : 'px-6 py-4'}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className={`font-semibold text-gray-900 dark:text-white truncate ${compact ? 'text-xs' : 'text-sm'}`}>{invoice.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{invoice.vendor}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {invoice.status === 'ready' && (
              <button onClick={onDownload} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium rounded-lg transition-colors">
                <Download size={12} />{language === 'en' ? 'Include in ZIP' : 'Incluir en ZIP'}
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors text-lg leading-none">✕</button>
          </div>
        </div>
        {/* Status + project banners */}
        <div className={`flex flex-col gap-1.5 ${compact ? 'mt-2' : 'mt-3'}`}>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
            <Icon size={12} />
            <span className="font-medium">{language === 'en' ? cfg.label : cfg.labelEs}</span>
            {!compact && <><span className="opacity-40">·</span><span>{language === 'en' ? cfg.phase : cfg.phaseEs}</span></>}
          </div>
          {projName && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
              <FolderOpen size={12} />
              <span className="font-medium">{projName}</span>
              {multiActivity && <><span className="opacity-40">·</span><span>IAE {invoice.activityCode}</span></>}
            </div>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className={`flex-1 overflow-y-auto ${compact ? 'p-4' : 'p-6'} space-y-5`}>
        <dl className="space-y-0">
          {[
            { label: language === 'en' ? 'Type' : 'Tipo', value: invoice.type },
            { label: language === 'en' ? 'Amount' : 'Importe', value: invoice.amount },
            { label: language === 'en' ? 'Vendor' : 'Proveedor', value: invoice.vendor },
            { label: language === 'en' ? 'Uploaded' : 'Cargado', value: formatDate(invoice.uploadDate) },
            { label: language === 'en' ? 'Size' : 'Tamaño', value: invoice.size },
            ...(multiActivity ? [{ label: 'IAE', value: `${invoice.activityCode} — ${actData?.description ?? ''}` }] : []),
            ...(projName ? [{ label: language === 'en' ? 'Project' : 'Proyecto', value: projName }] : []),
          ].map(({ label, value }) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
              <dt className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">{label}</dt>
              <dd className={`font-medium text-gray-900 dark:text-white text-right ${compact ? 'text-xs' : 'text-sm'}`}>{value}</dd>
            </div>
          ))}
        </dl>

        {/* Pipeline tracker */}
        {!compact && (
          <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3">{language === 'en' ? 'Pipeline stage' : 'Etapa del pipeline'}</p>
            <div className="flex flex-col gap-1.5">
              {STATUS_ORDER.map((s, idx) => {
                const c = STATUS_CONFIG[s]; const I = c.icon;
                const isCurrent = s === invoice.status;
                const isPast = STATUS_ORDER.indexOf(invoice.status) > idx;
                return (
                  <div key={s} className="flex items-center gap-2">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${isCurrent ? c.bg + ' border ' + c.border : isPast ? 'bg-gray-200 dark:bg-gray-600' : 'bg-gray-100 dark:bg-gray-700'}`}>
                      <I size={10} className={isCurrent ? c.color : isPast ? 'text-gray-400' : 'text-gray-300 dark:text-gray-600'} />
                    </div>
                    <span className={`text-xs ${isCurrent ? `font-semibold ${c.color}` : isPast ? 'text-gray-400' : 'text-gray-300 dark:text-gray-600'}`}>{language === 'en' ? c.label : c.labelEs}</span>
                    {isCurrent && <span className={`ml-auto text-xs opacity-60 ${c.color}`}>{language === 'en' ? c.phase : c.phaseEs}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
