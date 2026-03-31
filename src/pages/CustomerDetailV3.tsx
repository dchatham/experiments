/**
 * CustomerDetailV3 — Invoice Pipeline (table-dominant layout)
 * Layout: full-width invoice table (left, ~65%) + compact detail panel (right, ~35%)
 * Includes: activity tabs, project sub-filter, status filter, bulk ZIP download
 */
import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, FileText, Phone, Mail, MapPin, Bell,
  Download, Upload, ChevronDown, LogOut, AlertCircle,
  Filter, Package, Layers, ExternalLink, FolderOpen,
  ChevronUp, ArrowUpDown,
} from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import {
  getCustomerName, getCustomerIAEForDemo, generateContactInfo,
  isProjectBased, getActivityProjects,
  type Project,
} from '../data/customerUtils';
import {
  STATUS_CONFIG, STATUS_ORDER, StatusPill, InvoiceDetail,
  generateInvoices,
  type PipelineStatus, type Invoice,
} from './CustomerDetailV2';
import {
  DocTypeTabs, TaxResultsPanel, QuarterStepper,
  filterByDocType,
  type DocType,
} from './InvoicePanels';

// ─── Types ────────────────────────────────────────────────────────────────────

type SortField = 'date' | 'amount' | 'status' | 'name';
type SortDir = 'asc' | 'desc';

// Doc types for which the project filter is relevant (invoices only)
const PROJECT_SCOPED_DOCTYPES = new Set<DocType>(['sales', 'purchases']);

// Compact doc-type badge config — used in table rows to identify document type at a glance
const DOC_BADGE: Record<string, { en: string; es: string; cls: string }> = {
  'Factura Emitida':       { en: 'Sales',    es: 'Emitida',  cls: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700' },
  'Factura Recibida':      { en: 'Purchase', es: 'Recibida', cls: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-700' },
  'Extracto Bancario':     { en: 'Bank',     es: 'Extracto', cls: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-700' },
  'Nómina':                { en: 'Payslip',  es: 'Nómina',   cls: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-700' },
  'Justificante de Gasto': { en: 'Other',    es: 'Gasto',    cls: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-600' },
  'Alta IAE':              { en: 'Alta',     es: 'Alta',     cls: 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 border-violet-200 dark:border-violet-700' },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const CustomerDetailV3: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { customerId = 'client-1' } = useParams<{ customerId: string }>();

  const customerName = useMemo(() => getCustomerName(customerId), [customerId]);
  const contactInfo  = useMemo(() => generateContactInfo(customerName), [customerName]);
  const activities   = useMemo(() => getCustomerIAEForDemo(customerId), [customerId]);
  const invoices     = useMemo(() => generateInvoices(customerName, activities), [customerName, activities]);

  const projectsByActivity = useMemo(() => {
    const map: Record<string, Project[]> = {};
    activities.forEach(act => {
      if (isProjectBased(act.code, activities))
        map[act.code] = getActivityProjects(act.code, customerName);
    });
    return map;
  }, [activities, customerName]);

  const [language, setLanguage]               = useState<'en' | 'es'>('en');
  const [activeActivity, setActiveActivity]   = useState<string>('all');
  const [activeProject, setActiveProject]     = useState<string>('all');
  const [activeDocType, setActiveDocType]   = useState<DocType>('sales');
  const [activeStatus, setActiveStatus]     = useState<PipelineStatus | 'all'>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen]   = useState(false);
  const [sortField, setSortField]             = useState<SortField>('date');
  const [sortDir, setSortDir]                 = useState<SortDir>('desc');
  const [selectedIds, setSelectedIds]         = useState<Set<string>>(new Set());

  const multiActivity = activities.length > 1;

  const currentProjects = activeActivity !== 'all' ? (projectsByActivity[activeActivity] ?? null) : null;

  // Project filter only applies to invoice doc types, not bank/payslips/other
  const isProjectScoped = PROJECT_SCOPED_DOCTYPES.has(activeDocType);

  const activityInvoices = useMemo(() =>
    activeActivity === 'all' ? invoices : invoices.filter(inv => inv.activityCode === activeActivity),
    [invoices, activeActivity]);

  const projectInvoices = useMemo(() =>
    !currentProjects || activeProject === 'all' || !isProjectScoped
      ? activityInvoices
      : activityInvoices.filter(inv => inv.projectId === activeProject),
    [activityInvoices, currentProjects, activeProject, isProjectScoped]);

  // Sales and Purchases containers apply project filter; other containers are project-agnostic
  const isInvoiceContainer = activeDocType === 'sales' || activeDocType === 'purchases';

  // Scope by doc type
  const containerInvoices = useMemo(() =>
    filterByDocType(isInvoiceContainer ? projectInvoices : activityInvoices, activeDocType),
    [projectInvoices, activityInvoices, activeDocType, isInvoiceContainer]);

  // Status counts — only meaningful for invoices
  const countsByStatus = useMemo(() =>
    STATUS_ORDER.reduce<Record<string, number>>((acc, s) => {
      acc[s] = containerInvoices.filter(inv => inv.status === s).length;
      return acc;
    }, {}), [containerInvoices]);

  // Status filter only applied within invoices container
  const statusFiltered = useMemo(() =>
    isInvoiceContainer && activeStatus !== 'all'
      ? containerInvoices.filter(inv => inv.status === activeStatus)
      : containerInvoices,
    [containerInvoices, activeDocType, activeStatus]);

  const sorted = useMemo(() => {
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...statusFiltered].sort((a, b) => {
      if (sortField === 'date')   return dir * (a.uploadDate.getTime() - b.uploadDate.getTime());
      if (sortField === 'amount') return dir * (parseFloat(a.amount.replace(/[€.,]/g, '')) - parseFloat(b.amount.replace(/[€.,]/g, '')));
      if (sortField === 'status') return dir * STATUS_ORDER.indexOf(a.status).toString().localeCompare(STATUS_ORDER.indexOf(b.status).toString());
      return dir * a.name.localeCompare(b.name);
    });
  }, [statusFiltered, sortField, sortDir]);

  const readyInvoices = useMemo(() =>
    isInvoiceContainer ? containerInvoices.filter(inv => inv.status === 'ready') : [],
    [containerInvoices, activeDocType]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  const handleActivityChange = (code: string) => {
    setActiveActivity(code); setActiveProject('all');
    setActiveStatus('all');
    setSelectedInvoice(null); setSelectedIds(new Set());
  };

  const handleProjectChange = (id: string) => {
    setActiveProject(id); setActiveStatus('all');
    setSelectedInvoice(null); setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds(prev => prev.size === sorted.length ? new Set() : new Set(sorted.map(i => i.id)));
  };

  const selectedReady = sorted.filter(inv => selectedIds.has(inv.id) && inv.status === 'ready');

  const handleDownloadZip = () => {
    const target = selectedReady.length > 0 ? selectedReady : readyInvoices;
    alert(language === 'en'
      ? `Downloading ${target.length} invoices as ZIP for OCR processing`
      : `Descargando ${target.length} facturas en ZIP para OCR`);
  };

  const formatDate = (d: Date) =>
    new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={12} className="text-gray-300 dark:text-gray-600" />;
    return sortDir === 'asc'
      ? <ChevronUp size={12} className="text-primary-500" />
      : <ChevronDown size={12} className="text-primary-500" />;
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-white dark:bg-gray-950">

      {/* ── Header ── */}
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
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">Invoice Pipeline v3</span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(`/customer/${customerId}/v2`)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300 rounded-lg transition-colors">
                v2 panel view
              </button>
              <button onClick={() => navigate(`/client/${customerId}/upload`)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300 rounded-lg transition-colors">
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
                    <button onClick={() => { setIsUserMenuOpen(false); navigate('/dashboard'); }} className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"><ArrowLeft size={14} /> Back</button>
                    <button onClick={() => navigate('/')} className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"><LogOut size={14} /> Sign Out</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Client info bar */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 flex items-center gap-5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-candosa-orange/50 to-candosa-orange flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {customerName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{customerName}</p>
              <div className="flex items-center gap-4 mt-0.5">
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Phone size={10} />{contactInfo.phone}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Mail size={10} />{contactInfo.email}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><MapPin size={10} />{contactInfo.address}, {contactInfo.city}</span>
              </div>
            </div>
            <div className="flex-1" />
          </div>
        </div>
      </header>

      {/* ── Quarter progress stepper ── */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
        <div className="max-w-[1920px] mx-auto px-6">
          <QuarterStepper language={language} />
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-hidden max-w-[1920px] mx-auto w-full px-6 py-5">
        <div className={`grid gap-5 h-full ${selectedInvoice ? 'grid-cols-[260px_1fr_380px]' : 'grid-cols-[260px_1fr]'}`}>

          {/* ── Left sidebar: tax results ── */}
          <div className="overflow-y-auto">
            <TaxResultsPanel language={language} />
          </div>

          {/* ── Main panel: filters + table ── */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col overflow-hidden">

            {/* Toolbar */}
            <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700 flex-shrink-0 space-y-2.5">

              {/* Level 1 — document container tabs (always first) */}
              <DocTypeTabs
                invoices={invoices}
                active={activeDocType}
                onChange={t => { setActiveDocType(t); setActiveActivity('all'); setActiveProject('all'); setActiveStatus('all'); setSelectedInvoice(null); setSelectedIds(new Set()); }}
                language={language}
              />

              {/* Level 2 — only for Invoices container */}
              {isInvoiceContainer && (
                <>
                  {/* Activity tabs */}
                  {multiActivity && (
                    <div className="flex border border-gray-100 dark:border-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                      <button onClick={() => handleActivityChange('all')}
                        className={`px-4 py-2 text-xs font-medium transition-colors flex items-center gap-1.5 ${activeActivity === 'all' ? 'bg-candosa-orange/10 dark:bg-candosa-orange/20 text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                        <Layers size={13} />
                        {language === 'en' ? 'All activities' : 'Todas las actividades'}
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                          {invoices.filter(inv => inv.type === 'Factura Emitida' || inv.type === 'Factura Recibida').length}
                        </span>
                      </button>
                      {activities.map(act => (
                        <button key={act.code} onClick={() => handleActivityChange(act.code)}
                          title={act.description}
                          className={`px-4 py-2 text-xs font-medium transition-colors flex items-center gap-1.5 border-l border-gray-100 dark:border-gray-700 ${activeActivity === act.code ? 'bg-candosa-orange/10 dark:bg-candosa-orange/20 text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                          <span className="font-semibold">{act.description}</span>
                          {isProjectBased(act.code, activities) && <FolderOpen size={12} className="opacity-60" />}
                          <span className="opacity-50 font-normal">IAE {act.code}</span>
                          <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                            {invoices.filter(inv => inv.activityCode === act.code && (inv.type === 'Factura Emitida' || inv.type === 'Factura Recibida')).length}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Project sub-filter */}
                  {currentProjects && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <FolderOpen size={13} className="text-gray-400 flex-shrink-0" />
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{language === 'en' ? 'Project:' : 'Proyecto:'}</span>
                      <button onClick={() => handleProjectChange('all')}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${activeProject === 'all' ? 'bg-gray-800 dark:bg-white text-white dark:text-gray-900 border-gray-800 dark:border-white' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-400'}`}>
                        {language === 'en' ? `All projects (${activityInvoices.length})` : `Todos los proyectos (${activityInvoices.length})`}
                      </button>
                      {currentProjects.map(proj => {
                        const n = activityInvoices.filter(inv => inv.projectId === proj.id).length;
                        return (
                          <button key={proj.id} onClick={() => handleProjectChange(proj.id)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${activeProject === proj.id ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-primary-400'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${proj.status === 'active' ? 'bg-emerald-500' : proj.status === 'paused' ? 'bg-amber-500' : 'bg-gray-400'}`} />
                            {proj.name}
                            <span className="opacity-70">({n})</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Status filters + bulk actions */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap flex-1">
                      <Filter size={13} className="text-gray-400 flex-shrink-0" />
                      <button onClick={() => setActiveStatus('all')}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${activeStatus === 'all' ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
                        {language === 'en' ? 'All' : 'Todos'} ({containerInvoices.length})
                      </button>
                      {STATUS_ORDER.map(s => {
                        const cfg = STATUS_CONFIG[s]; const Icon = cfg.icon; const n = countsByStatus[s] ?? 0;
                        return (
                          <button key={s} onClick={() => setActiveStatus(s)}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${activeStatus === s ? `${cfg.bg} ${cfg.color} ${cfg.border}` : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                            <Icon size={11} />{language === 'en' ? cfg.label : cfg.labelEs}
                            <span className={activeStatus === s ? '' : 'text-gray-400 dark:text-gray-500'}>({n})</span>
                          </button>
                        );
                      })}
                      {/* Issues — separated from pipeline status pills */}
                      {(countsByStatus['client_review'] ?? 0) > 0 && (
                        <button onClick={() => setActiveStatus(activeStatus === 'client_review' ? 'all' : 'client_review')}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ml-1 ${activeStatus === 'client_review' ? 'bg-red-600 text-white border-red-600' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-300 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40'}`}>
                          <AlertCircle size={11} />
                          {language === 'en' ? 'Issues' : 'Incidencias'}
                          <span className={activeStatus === 'client_review' ? '' : 'text-red-400 dark:text-red-500'}>({countsByStatus['client_review']})</span>
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {selectedIds.size > 0 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {selectedIds.size} {language === 'en' ? 'selected' : 'seleccionados'}
                          {selectedReady.length > 0 && <span className="ml-1 text-primary-600 dark:text-primary-400">({selectedReady.length} ready)</span>}
                        </span>
                      )}
                      <button
                        title={language === 'en' ? 'Upload on behalf of client' : 'Subir en nombre del cliente'}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                        <Upload size={12} />
                        {language === 'en' ? 'Upload' : 'Subir'}
                      </button>
                      <button onClick={handleDownloadZip}
                        disabled={readyInvoices.length === 0}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${readyInvoices.length > 0 ? 'bg-primary-600 hover:bg-primary-700 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'}`}>
                        <Download size={13} />
                        {selectedReady.length > 0
                          ? (language === 'en' ? `Download ZIP (${selectedReady.length})` : `Descargar ZIP (${selectedReady.length})`)
                          : (language === 'en' ? `Download Ready ZIP (${readyInvoices.length})` : `Descargar ZIP Listos (${readyInvoices.length})`)}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
              {sorted.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-12 text-center">
                  <Package size={36} className="text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-sm text-gray-400 dark:text-gray-500">{language === 'en' ? 'No invoices in this view' : 'No hay facturas en esta vista'}</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="w-10 px-4 py-3">
                        <input type="checkbox" checked={selectedIds.size === sorted.length && sorted.length > 0} onChange={toggleSelectAll}
                          className="w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500" />
                      </th>
                      <th className="px-3 py-3 text-left">
                        <button onClick={() => handleSort('name')} className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hover:text-gray-900 dark:hover:text-white">
                          {language === 'en' ? 'Document' : 'Documento'} <SortIcon field="name" />
                        </button>
                      </th>
                      {isInvoiceContainer && multiActivity && activeActivity === 'all' && (
                        <th className="px-3 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">
                          {language === 'en' ? 'Activity' : 'Actividad'}
                        </th>
                      )}
                      {activeActivity !== 'all' && currentProjects && isInvoiceContainer && (
                        <th className="px-3 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          {language === 'en' ? 'Project' : 'Proyecto'}
                        </th>
                      )}
                      {isInvoiceContainer && (
                        <th className="px-3 py-3 text-left">
                          <button onClick={() => handleSort('status')} className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hover:text-gray-900 dark:hover:text-white">
                            Status <SortIcon field="status" />
                          </button>
                        </th>
                      )}
                      <th className="px-3 py-3 text-right">
                        <button onClick={() => handleSort('amount')} className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hover:text-gray-900 dark:hover:text-white ml-auto">
                          {language === 'en' ? 'Amount' : 'Importe'} <SortIcon field="amount" />
                        </button>
                      </th>
                      <th className="px-3 py-3 text-right">
                        <button onClick={() => handleSort('date')} className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hover:text-gray-900 dark:hover:text-white ml-auto">
                          {language === 'en' ? 'Uploaded' : 'Cargado'} <SortIcon field="date" />
                        </button>
                      </th>
                      <th className="px-3 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        {language === 'en' ? 'Size' : 'Tamaño'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {sorted.map(inv => {
                      const isSelected = selectedInvoice?.id === inv.id;
                      const isChecked = selectedIds.has(inv.id);
                      const projName = Object.values(projectsByActivity).flat().find(p => p.id === inv.projectId)?.name;
                      return (
                        <tr key={inv.id}
                          onClick={() => setSelectedInvoice(isSelected ? null : inv)}
                          className={`cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${isSelected ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
                          <td className="px-4 py-3" onClick={e => { e.stopPropagation(); toggleSelect(inv.id); }}>
                            <input type="checkbox" checked={isChecked} onChange={() => toggleSelect(inv.id)}
                              className="w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500" />
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <FileText size={15} className="text-gray-400 dark:text-gray-500 flex-shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[220px]">{inv.name}</p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  {DOC_BADGE[inv.type] && (
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-xs font-medium border ${DOC_BADGE[inv.type].cls}`}>
                                      {language === 'en' ? DOC_BADGE[inv.type].en : DOC_BADGE[inv.type].es}
                                    </span>
                                  )}
                                  <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[160px]">{inv.vendor}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          {isInvoiceContainer && multiActivity && activeActivity === 'all' && (
                            <td className="px-3 py-3">
                              <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600 whitespace-nowrap">
                                IAE {inv.activityCode}
                              </span>
                            </td>
                          )}
                          {activeActivity !== 'all' && currentProjects && isInvoiceContainer && (
                            <td className="px-3 py-3">
                              {projName && (
                                <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 whitespace-nowrap w-fit">
                                  <FolderOpen size={10} />{projName}
                                </span>
                              )}
                            </td>
                          )}
                          {isInvoiceContainer && (
                            <td className="px-3 py-3">
                              <StatusPill status={inv.status} language={language} />
                            </td>
                          )}
                          <td className="px-3 py-3 text-right">
                            <span className="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">{inv.amount}</span>
                          </td>
                          <td className="px-3 py-3 text-right">
                            <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatDate(inv.uploadDate)}</span>
                          </td>
                          <td className="px-3 py-3 text-right">
                            <span className="text-xs text-gray-400 dark:text-gray-500">{inv.size}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Table footer */}
            <div className="px-5 py-2.5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between flex-shrink-0 bg-gray-50 dark:bg-gray-700/30">
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {sorted.length} {language === 'en' ? 'invoices' : 'facturas'}
                {selectedIds.size > 0 && ` · ${selectedIds.size} ${language === 'en' ? 'selected' : 'seleccionados'}`}
              </span>
              {isInvoiceContainer && activeStatus !== 'all' && (
                <span className={`text-xs font-medium ${STATUS_CONFIG[activeStatus].color}`}>
                  {language === 'en' ? STATUS_CONFIG[activeStatus].phase : STATUS_CONFIG[activeStatus].phaseEs}
                </span>
              )}
            </div>
          </div>

          {/* ── Detail panel (shown only when invoice selected) ── */}
          {selectedInvoice && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden flex-shrink-0">
              <InvoiceDetail
                invoice={selectedInvoice}
                activities={activities}
                projectsByActivity={projectsByActivity}
                language={language}
                onClose={() => setSelectedInvoice(null)}
                onDownload={handleDownloadZip}
                compact
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
