import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2, AlertTriangle, XCircle, Building2,
  ArrowRightLeft, ChevronDown, ChevronRight, Search, Download,
  Bell, Inbox, ChevronDown as ChevronDownIcon,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeToggle } from '../components';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type ReconciliationStatus = 'matched' | 'partial' | 'unmatched';

interface BankLine {
  id: string;
  date: string;
  description: string;
  reference: string;
  amount: number;
}

interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  supplier: string;
  concept: string;
  baseAmount: number;
  vatRate: number;
  totalAmount: number;
  status: ReconciliationStatus;
  bankLines: BankLine[];
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const CUSTOMER_NAME = 'Quantum Systems';
const CUSTOMER_CIF = 'B28741209';
const PERIOD = 'Q1 2026 — Ene a Mar 2026';
const BANK = 'Banco Santander · ES82 0049 1234 5600 0012 3456';

const INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    number: 'FAC-2026-001',
    date: '03/01/2026',
    dueDate: '03/02/2026',
    supplier: 'Proveedor Servicios TI, S.A.',
    concept: 'Servicios de consultoría IT — Dic 2025',
    baseAmount: 10000,
    vatRate: 21,
    totalAmount: 12100,
    status: 'matched',
    bankLines: [
      { id: 'bk-1a', date: '15/01/2026', description: 'TRANSF. PROV SERVICIOS TI SA', reference: 'REF-20260115-001', amount: 12100 },
    ],
  },
  {
    id: 'inv-2',
    number: 'FAC-2026-002',
    date: '07/01/2026',
    dueDate: '07/02/2026',
    supplier: 'Suministros Cloud, S.L.',
    concept: 'Licencias software — Ene 2026',
    baseAmount: 3000,
    vatRate: 21,
    totalAmount: 3630,
    status: 'partial',
    bankLines: [
      { id: 'bk-2a', date: '20/01/2026', description: 'TRANSF. SUMINISTROS CLOUD SL', reference: 'REF-20260120-003', amount: 2000 },
    ],
  },
  {
    id: 'inv-3',
    number: 'FAC-2026-003',
    date: '10/01/2026',
    dueDate: '10/02/2026',
    supplier: 'Servicios Logística Iberia, S.A.',
    concept: 'Transporte y distribución — Q4 2025',
    baseAmount: 6000,
    vatRate: 21,
    totalAmount: 7260,
    status: 'matched',
    bankLines: [
      { id: 'bk-3a', date: '28/01/2026', description: 'TRANSF. LOGISTICA IBERIA SA', reference: 'REF-20260128-002', amount: 7260 },
    ],
  },
  {
    id: 'inv-4',
    number: 'FAC-2026-004',
    date: '14/01/2026',
    dueDate: '14/02/2026',
    supplier: 'Asesoría Fiscal Martínez & Asoc.',
    concept: 'Honorarios asesoría fiscal — Ene 2026',
    baseAmount: 1500,
    vatRate: 21,
    totalAmount: 1815,
    status: 'unmatched',
    bankLines: [],
  },
  {
    id: 'inv-5',
    number: 'FAC-2026-005',
    date: '17/01/2026',
    dueDate: '17/02/2026',
    supplier: 'Infraestructuras Digitales, S.L.',
    concept: 'Proyecto migración cloud — Fase 2',
    baseAmount: 20000,
    vatRate: 21,
    totalAmount: 24200,
    status: 'partial',
    bankLines: [
      { id: 'bk-5a', date: '31/01/2026', description: 'TRANSF. INFRAESTRUCTURAS DIG', reference: 'REF-20260131-001', amount: 10000 },
      { id: 'bk-5b', date: '14/02/2026', description: 'TRANSF. INFRAESTRUCTURAS DIG', reference: 'REF-20260214-004', amount: 8000 },
    ],
  },
  {
    id: 'inv-6',
    number: 'FAC-2026-006',
    date: '21/01/2026',
    dueDate: '21/02/2026',
    supplier: 'Publicidad y Marketing Online, S.L.',
    concept: 'Campaña digital Google Ads — Ene 2026',
    baseAmount: 4500,
    vatRate: 21,
    totalAmount: 5445,
    status: 'matched',
    bankLines: [
      { id: 'bk-6a', date: '05/02/2026', description: 'TRANSF. PUBLICIDAD MKTG ONLINE', reference: 'REF-20260205-002', amount: 5445 },
    ],
  },
  {
    id: 'inv-7',
    number: 'FAC-2026-007',
    date: '28/01/2026',
    dueDate: '28/02/2026',
    supplier: 'Mantenimiento Industrial, S.A.',
    concept: 'Contrato mantenimiento maquinaria — Feb 2026',
    baseAmount: 7500,
    vatRate: 21,
    totalAmount: 9075,
    status: 'unmatched',
    bankLines: [],
  },
  {
    id: 'inv-8',
    number: 'FAC-2026-008',
    date: '03/02/2026',
    dueDate: '03/03/2026',
    supplier: 'Material Oficina Express, S.L.',
    concept: 'Material de oficina y papelería — Feb 2026',
    baseAmount: 2000,
    vatRate: 21,
    totalAmount: 2420,
    status: 'matched',
    bankLines: [
      { id: 'bk-8a', date: '17/02/2026', description: 'TRANSF. MAT OFICINA EXPRESS', reference: 'REF-20260217-001', amount: 2420 },
    ],
  },
  {
    id: 'inv-9',
    number: 'FAC-2026-009',
    date: '10/02/2026',
    dueDate: '10/03/2026',
    supplier: 'Desarrollos Software Premium, S.L.',
    concept: 'Desarrollo módulo ERP — Sprint 3 y 4',
    baseAmount: 15000,
    vatRate: 21,
    totalAmount: 18150,
    status: 'partial',
    bankLines: [
      { id: 'bk-9a', date: '25/02/2026', description: 'TRANSF. DESARROLLOS SW PREMIUM', reference: 'REF-20260225-003', amount: 10000 },
    ],
  },
  {
    id: 'inv-10',
    number: 'FAC-2026-010',
    date: '18/02/2026',
    dueDate: '18/03/2026',
    supplier: 'Telecomunicaciones Corporativas, S.A.',
    concept: 'Líneas móviles y fibra — Feb 2026',
    baseAmount: 5000,
    vatRate: 21,
    totalAmount: 6050,
    status: 'matched',
    bankLines: [
      { id: 'bk-10a', date: '01/03/2026', description: 'TRANSF. TELECO CORP SA', reference: 'REF-20260301-002', amount: 6050 },
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtEur = (n: number) =>
  new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' €';

const getPaid = (inv: Invoice) => inv.bankLines.reduce((s, b) => s + b.amount, 0);
const getOutstanding = (inv: Invoice) => Math.max(0, inv.totalAmount - getPaid(inv));

const STATUS_CONFIG = {
  matched: {
    label: 'Conciliado',
    labelEn: 'Matched',
    icon: CheckCircle2,
    color: 'text-gray-400 dark:text-gray-500',
    bg: 'bg-gray-50 dark:bg-gray-900/20',
    border: 'border-gray-200 dark:border-gray-700',
    pill: 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600',
    rowBg: 'bg-white dark:bg-gray-800',
  },
  partial: {
    label: 'Parcial',
    labelEn: 'Partial',
    icon: AlertTriangle,
    color: 'text-gray-400 dark:text-gray-500',
    bg: 'bg-gray-50 dark:bg-gray-900/20',
    border: 'border-gray-200 dark:border-gray-700',
    pill: 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600',
    rowBg: 'bg-gray-50/60 dark:bg-gray-800/60',
  },
  unmatched: {
    label: 'Sin cobrar',
    labelEn: 'Unmatched',
    icon: XCircle,
    color: 'text-gray-400 dark:text-gray-500',
    bg: 'bg-gray-50 dark:bg-gray-900/20',
    border: 'border-gray-200 dark:border-gray-700',
    pill: 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600',
    rowBg: 'bg-gray-50/60 dark:bg-gray-800/60',
  },
};

// ─── Invoice row ──────────────────────────────────────────────────────────────

const InvoiceRow: React.FC<{ inv: Invoice; language: 'en' | 'es' }> = ({ inv, language }) => {
  const [expanded, setExpanded] = useState(true);
  const cfg = STATUS_CONFIG[inv.status];
  const Icon = cfg.icon;
  const paid = getPaid(inv);
  const outstanding = getOutstanding(inv);

  return (
    <div className={`rounded-xl border ${cfg.border} overflow-hidden`}>
      {/* Invoice header row */}
      <div
        className={`flex items-center gap-3 px-4 py-3 cursor-pointer ${cfg.rowBg} select-none`}
        onClick={() => setExpanded(!expanded)}
      >
        <Icon size={16} className={cfg.color} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">{inv.number}</span>
            <span className="text-xs text-gray-400 dark:text-gray-500">·</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[200px]">{inv.supplier}</span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{inv.concept}</p>
        </div>

        {/* Dates */}
        <div className="hidden md:flex flex-col items-end text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
          <span>{language === 'en' ? 'Issued' : 'Emitida'} {inv.date}</span>
          <span>{language === 'en' ? 'Due' : 'Vence'} {inv.dueDate}</span>
        </div>

        {/* Amounts */}
        <div className="flex flex-col items-end flex-shrink-0 ml-2">
          <span className="text-sm font-bold text-gray-900 dark:text-white">{fmtEur(inv.totalAmount)}</span>
          {inv.status === 'partial' && (
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {fmtEur(outstanding)} {language === 'en' ? 'pending' : 'pendiente'}
            </span>
          )}
          {inv.status === 'unmatched' && (
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {language === 'en' ? 'No payment found' : 'Sin pago en banco'}
            </span>
          )}
          {inv.status === 'matched' && (
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {language === 'en' ? 'Fully paid' : 'Cobrado completo'}
            </span>
          )}
        </div>

        {/* Status pill */}
        <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${cfg.pill}`}>
          {language === 'en' ? cfg.labelEn : cfg.label}
        </span>

        {/* Expand toggle */}
        {expanded ? <ChevronDown size={14} className="text-gray-400 flex-shrink-0" /> : <ChevronRight size={14} className="text-gray-400 flex-shrink-0" />}
      </div>

      {/* Bank lines */}
      {expanded && (
        <div className="border-t border-gray-100 dark:border-gray-700/50">
          {inv.bankLines.length > 0 ? (
            <>
              {/* Bank lines header */}
              <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-50 dark:bg-gray-900/40">
                <Building2 size={11} className="text-gray-400" />
                <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                  {language === 'en' ? 'Bank transactions' : 'Movimientos bancarios'}
                </span>
              </div>

              {inv.bankLines.map((bk, i) => (
                <div
                  key={bk.id}
                  className={`flex items-center gap-3 px-4 py-2.5 ${i < inv.bankLines.length - 1 ? 'border-b border-gray-100 dark:border-gray-700/30' : ''}`}
                >
                  {/* Connector line */}
                  <div className="flex flex-col items-center self-stretch ml-1 mr-2 flex-shrink-0">
                    <div className="w-px flex-1 bg-gray-200 dark:bg-gray-600" />
                    <ArrowRightLeft size={12} className="text-gray-300 dark:text-gray-500 my-0.5 flex-shrink-0" />
                    <div className="w-px flex-1 bg-gray-200 dark:bg-gray-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{bk.description}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 font-mono">{bk.reference} · {bk.date}</p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{fmtEur(bk.amount)}</span>
                  </div>
                </div>
              ))}

              {/* Payment summary */}
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900/30 flex items-center justify-between border-t border-gray-100 dark:border-gray-700/50">
                <div className="flex gap-4 text-xs">
                  <span className="text-gray-500 dark:text-gray-400">
                    {language === 'en' ? 'Total invoiced' : 'Total facturado'}:
                    <span className="ml-1 font-semibold text-gray-700 dark:text-gray-300">{fmtEur(inv.totalAmount)}</span>
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    {language === 'en' ? 'Received' : 'Cobrado'}:
                    <span className="ml-1 font-semibold text-gray-700 dark:text-gray-300">{fmtEur(paid)}</span>
                  </span>
                  {outstanding > 0 && (
                    <span className="text-gray-500 dark:text-gray-400">
                      {language === 'en' ? 'Outstanding' : 'Pendiente'}:
                      <span className="ml-1 font-semibold text-gray-700 dark:text-gray-300">{fmtEur(outstanding)}</span>
                    </span>
                  )}
                </div>

                {/* Progress bar for partial */}
                {inv.status === 'partial' && (
                  <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                    <div className="w-24 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gray-400 dark:bg-gray-500 rounded-full"
                        style={{ width: `${Math.min(100, (paid / inv.totalAmount) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {Math.round((paid / inv.totalAmount) * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="flex flex-col items-center self-stretch ml-1 mr-2 flex-shrink-0">
                <div className="w-px flex-1 bg-gray-200 dark:bg-gray-700" />
                <XCircle size={12} className="text-gray-300 dark:text-gray-600 my-0.5 flex-shrink-0" />
                <div className="w-px flex-1 bg-gray-200 dark:bg-gray-700" />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {language === 'en'
                  ? 'No matching bank transaction found for this invoice.'
                  : 'No se encontró ningún movimiento bancario que coincida con esta factura.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────

export const BankReconciliation: React.FC = () => {
  const navigate = useNavigate();
  const { customerId } = useParams<{ customerId: string }>();
  const { theme } = useTheme();
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [filter, setFilter] = useState<'all' | ReconciliationStatus>('all');
  const [search, setSearch] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const totalInvoiced = INVOICES.reduce((s, i) => s + i.totalAmount, 0);
  const totalReceived = INVOICES.reduce((s, i) => s + getPaid(i), 0);
  const totalOutstanding = INVOICES.reduce((s, i) => s + getOutstanding(i), 0);
  const matchedCount = INVOICES.filter(i => i.status === 'matched').length;
  const partialCount = INVOICES.filter(i => i.status === 'partial').length;
  const unmatchedCount = INVOICES.filter(i => i.status === 'unmatched').length;

  const filtered = INVOICES.filter(inv => {
    if (filter !== 'all' && inv.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return inv.number.toLowerCase().includes(q) ||
        inv.supplier.toLowerCase().includes(q) ||
        inv.concept.toLowerCase().includes(q);
    }
    return true;
  });

  const t = {
    title: language === 'en' ? 'Bank Reconciliation' : 'Conciliación Bancaria',
    period: language === 'en' ? 'Period' : 'Período',
    totalInvoiced: language === 'en' ? 'Total Invoiced' : 'Total Facturado',
    totalReceived: language === 'en' ? 'Total Received' : 'Total Cobrado',
    outstanding: language === 'en' ? 'Outstanding' : 'Pendiente',
    matched: language === 'en' ? 'Matched' : 'Conciliados',
    partial: language === 'en' ? 'Partial' : 'Parciales',
    unmatched: language === 'en' ? 'Unmatched' : 'Sin cobrar',
    all: language === 'en' ? 'All' : 'Todos',
    search: language === 'en' ? 'Search invoices…' : 'Buscar facturas…',
    invoices: language === 'en' ? 'invoices' : 'facturas',
  };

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
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-xl font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Dashboard
                </button>
                <span className="text-xl text-gray-400 dark:text-gray-600">/</span>
                <button
                  onClick={() => navigate(`/customer/${customerId}`)}
                  className="text-xl font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  {CUSTOMER_NAME}
                </button>
                <span className="text-xl text-gray-400 dark:text-gray-600">/</span>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{t.title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Language toggle */}
              <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                {(['en', 'es'] as const).map(lang => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                      language === lang
                        ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
              <ThemeToggle />
              <button className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <Bell size={18} className="text-gray-600 dark:text-gray-400" />
              </button>
              <button className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <Inbox size={18} className="text-gray-600 dark:text-gray-400" />
              </button>
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border border-gray-200 dark:border-gray-700"
                >
                  <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold">QS</div>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">{CUSTOMER_NAME}</p>
                  </div>
                  <ChevronDownIcon size={14} className="text-gray-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Customer + period info bar */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Building2 size={14} className="text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-medium text-gray-900 dark:text-white">{CUSTOMER_NAME}</span>
                <span className="mx-2 text-gray-300 dark:text-gray-600">·</span>
                {CUSTOMER_CIF}
              </span>
            </div>
            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              <span className="font-medium text-gray-700 dark:text-gray-300">{t.period}:</span> {PERIOD}
            </span>
            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-xs text-gray-400 dark:text-gray-500">{BANK}</span>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">

          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t.totalInvoiced}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{fmtEur(totalInvoiced)}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{INVOICES.length} {t.invoices}</p>
            </div>
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t.totalReceived}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{fmtEur(totalReceived)}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{Math.round((totalReceived / totalInvoiced) * 100)}% {language === 'en' ? 'of total' : 'del total'}</p>
            </div>
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t.outstanding}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{fmtEur(totalOutstanding)}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{Math.round((totalOutstanding / totalInvoiced) * 100)}% {language === 'en' ? 'of total' : 'del total'}</p>
            </div>

            <div
              onClick={() => setFilter(filter === 'matched' ? 'all' : 'matched')}
              className={`bg-white dark:bg-gray-800 border rounded-xl p-4 cursor-pointer transition-all ${filter === 'matched' ? 'border-gray-400 dark:border-gray-500 ring-2 ring-gray-200 dark:ring-gray-700' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}
            >
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t.matched}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{matchedCount}</p>
            </div>
            <div
              onClick={() => setFilter(filter === 'partial' ? 'all' : 'partial')}
              className={`bg-white dark:bg-gray-800 border rounded-xl p-4 cursor-pointer transition-all ${filter === 'partial' ? 'border-gray-400 dark:border-gray-500 ring-2 ring-gray-200 dark:ring-gray-700' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}
            >
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t.partial}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{partialCount}</p>
            </div>
            <div
              onClick={() => setFilter(filter === 'unmatched' ? 'all' : 'unmatched')}
              className={`bg-white dark:bg-gray-800 border rounded-xl p-4 cursor-pointer transition-all ${filter === 'unmatched' ? 'border-gray-400 dark:border-gray-500 ring-2 ring-gray-200 dark:ring-gray-700' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}
            >
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t.unmatched}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{unmatchedCount}</p>
            </div>
          </div>

          {/* Filter + search bar */}
          <div className="flex gap-3 items-center flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t.search}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex-shrink-0">
              {([
                { key: 'all', label: t.all },
                { key: 'matched', label: t.matched },
                { key: 'partial', label: t.partial },
                { key: 'unmatched', label: t.unmatched },
              ] as const).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-3 py-2 text-xs font-medium transition-colors ${
                    filter === key
                      ? 'bg-primary-600 text-white'
                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex-shrink-0">
              <Download size={14} />
              {language === 'en' ? 'Export' : 'Exportar'}
            </button>
          </div>

          {/* Invoice list */}
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-400 dark:text-gray-500">
                {language === 'en' ? 'No invoices match your filter.' : 'Ninguna factura coincide con el filtro.'}
              </div>
            ) : (
              filtered.map(inv => (
                <InvoiceRow key={inv.id} inv={inv} language={language} />
              ))
            )}
          </div>

          {/* Footer summary */}
          {filtered.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 flex items-center justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                {language === 'en' ? 'Showing' : 'Mostrando'} {filtered.length} {language === 'en' ? 'of' : 'de'} {INVOICES.length} {t.invoices}
              </span>
              <div className="flex gap-6 text-xs">
                <span className="text-gray-500 dark:text-gray-400">
                  {t.totalInvoiced}: <span className="font-bold text-gray-900 dark:text-white">{fmtEur(filtered.reduce((s, i) => s + i.totalAmount, 0))}</span>
                </span>
                <span className="text-gray-500 dark:text-gray-400">
                  {t.totalReceived}: <span className="font-bold text-gray-900 dark:text-white">{fmtEur(filtered.reduce((s, i) => s + getPaid(i), 0))}</span>
                </span>
                <span className="text-gray-500 dark:text-gray-400">
                  {t.outstanding}: <span className="font-bold text-gray-900 dark:text-white">{fmtEur(filtered.reduce((s, i) => s + getOutstanding(i), 0))}</span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
