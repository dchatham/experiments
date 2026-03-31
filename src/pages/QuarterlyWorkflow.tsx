import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MessageSquare, ExternalLink, Check, ChevronDown,
  AlertCircle, Loader2, FileText, Calendar, Users, CheckCircle,
  Clock,
} from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type QuarterStage = 'collecting' | 'processing' | 'review' | 'filed';
type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4';
type PlanType = 'autonomo' | 'pyme';
type Lang = 'en' | 'es';

interface QuarterlyFiling {
  id: string;
  customerId: string;
  customerName: string;
  plan: PlanType;
  stage: QuarterStage;
  documentsReceived: number;
  documentsRequired: number;
  models: string[];
  daysUntilDeadline: number;
  lastAction: string;
  phone: string;
  assignedGestor: string;
  initials: string;
  filedDate?: string;
  referenceNumber?: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const Q1_FILINGS: QuarterlyFiling[] = [
  // Collecting (5)
  { id: 'f1', customerId: 'techstart', customerName: 'TechStart SL', plan: 'autonomo', stage: 'collecting', documentsReceived: 3, documentsRequired: 6, models: ['Modelo 303', 'Modelo 130'], daysUntilDeadline: 55, lastAction: 'Reminder sent Feb 20', phone: '34600123456', assignedGestor: 'María García', initials: 'TS' },
  { id: 'f2', customerId: 'fontana', customerName: 'Fontana Diseño SL', plan: 'autonomo', stage: 'collecting', documentsReceived: 1, documentsRequired: 6, models: ['Modelo 303', 'Modelo 130'], daysUntilDeadline: 55, lastAction: 'No action yet', phone: '34600234567', assignedGestor: 'Carlos Vega', initials: 'FD' },
  { id: 'f3', customerId: 'mora', customerName: 'Elena Mora González', plan: 'autonomo', stage: 'collecting', documentsReceived: 4, documentsRequired: 6, models: ['Modelo 303', 'Modelo 130'], daysUntilDeadline: 55, lastAction: 'Client uploaded Feb 21', phone: '34611345678', assignedGestor: 'María García', initials: 'EM' },
  { id: 'f4', customerId: 'digital-bros', customerName: 'Digital Bros SL', plan: 'pyme', stage: 'collecting', documentsReceived: 2, documentsRequired: 8, models: ['Modelo 303', 'Modelo 111', 'Modelo 130'], daysUntilDeadline: -3, lastAction: 'Overdue reminder sent', phone: '34622456789', assignedGestor: 'Ana Ruiz', initials: 'DB' },
  { id: 'f5', customerId: 'alava', customerName: 'Constructora Alava SL', plan: 'pyme', stage: 'collecting', documentsReceived: 5, documentsRequired: 8, models: ['Modelo 303', 'Modelo 111'], daysUntilDeadline: 55, lastAction: 'Client uploading...', phone: '34633567890', assignedGestor: 'Carlos Vega', initials: 'CA' },
  // Processing (3)
  { id: 'f6', customerId: 'nexo', customerName: 'Consultoría Nexo SL', plan: 'pyme', stage: 'processing', documentsReceived: 8, documentsRequired: 8, models: ['Modelo 303', 'Modelo 111'], daysUntilDeadline: 55, lastAction: 'AI processing started Feb 22', phone: '34644678901', assignedGestor: 'Ana Ruiz', initials: 'CN' },
  { id: 'f7', customerId: 'barela', customerName: 'Inversiones Barela SL', plan: 'pyme', stage: 'processing', documentsReceived: 8, documentsRequired: 8, models: ['Modelo 303', 'Modelo 111', 'Modelo 130'], daysUntilDeadline: 55, lastAction: 'All docs received Feb 21', phone: '34655789012', assignedGestor: 'María García', initials: 'IB' },
  { id: 'f8', customerId: 'torres', customerName: 'Carlos Torres García', plan: 'autonomo', stage: 'processing', documentsReceived: 6, documentsRequired: 6, models: ['Modelo 303', 'Modelo 130'], daysUntilDeadline: 55, lastAction: 'AI extracting data...', phone: '34666890123', assignedGestor: 'Carlos Vega', initials: 'CT' },
  // Review (2)
  { id: 'f9', customerId: 'miralles', customerName: 'Farmacia Miralles SL', plan: 'autonomo', stage: 'review', documentsReceived: 6, documentsRequired: 6, models: ['Modelo 303', 'Modelo 130'], daysUntilDeadline: 55, lastAction: 'AI complete Feb 20', phone: '34677901234', assignedGestor: 'Ana Ruiz', initials: 'FM' },
  { id: 'f10', customerId: 'porto', customerName: 'Porto Digital SL', plan: 'pyme', stage: 'review', documentsReceived: 8, documentsRequired: 8, models: ['Modelo 303', 'Modelo 111'], daysUntilDeadline: 55, lastAction: 'AI complete Feb 19', phone: '34688012345', assignedGestor: 'María García', initials: 'PD' },
  // Filed (4)
  { id: 'f11', customerId: 'pepe', customerName: 'Restaurante Pepe SL', plan: 'pyme', stage: 'filed', documentsReceived: 8, documentsRequired: 8, models: ['Modelo 303', 'Modelo 111'], daysUntilDeadline: 0, lastAction: '', phone: '34699123456', assignedGestor: 'Carlos Vega', initials: 'RP', filedDate: 'Feb 15, 2026', referenceNumber: 'AEAT-2026-Q1-45231' },
  { id: 'f12', customerId: 'abc', customerName: 'ABC Logistics SL', plan: 'pyme', stage: 'filed', documentsReceived: 8, documentsRequired: 8, models: ['Modelo 303', 'Modelo 111'], daysUntilDeadline: 0, lastAction: '', phone: '34600234567', assignedGestor: 'María García', initials: 'AL', filedDate: 'Feb 12, 2026', referenceNumber: 'AEAT-2026-Q1-44892' },
  { id: 'f13', customerId: 'rios', customerName: 'Inmobiliaria Ríos SL', plan: 'autonomo', stage: 'filed', documentsReceived: 6, documentsRequired: 6, models: ['Modelo 303', 'Modelo 130'], daysUntilDeadline: 0, lastAction: '', phone: '34611345678', assignedGestor: 'Ana Ruiz', initials: 'IR', filedDate: 'Feb 10, 2026', referenceNumber: 'AEAT-2026-Q1-44103' },
  { id: 'f14', customerId: 'vidal', customerName: 'Asesoría Vidal SL', plan: 'autonomo', stage: 'filed', documentsReceived: 6, documentsRequired: 6, models: ['Modelo 303', 'Modelo 130'], daysUntilDeadline: 0, lastAction: '', phone: '34622456789', assignedGestor: 'Carlos Vega', initials: 'AV', filedDate: 'Feb 8, 2026', referenceNumber: 'AEAT-2026-Q1-43876' },
];

// Q2 — upcoming (all collecting, no docs yet)
const Q2_FILINGS: QuarterlyFiling[] = Q1_FILINGS.map(f => ({
  ...f,
  id: f.id.replace('f', 'q2-'),
  stage: 'collecting' as QuarterStage,
  documentsReceived: 0,
  daysUntilDeadline: 146,
  lastAction: 'Period opens Apr 1',
  filedDate: undefined,
  referenceNumber: undefined,
})).slice(0, 6); // Only 6 customers shown for upcoming quarter

const QUARTER_DEADLINES: Record<Quarter, string> = {
  Q1: 'Apr 20, 2026',
  Q2: 'Jul 20, 2026',
  Q3: 'Oct 20, 2026',
  Q4: 'Jan 30, 2027',
};

const QUARTER_DAYS_REMAINING: Record<Quarter, number> = {
  Q1: 55,
  Q2: 146,
  Q3: 238,
  Q4: 341,
};

// ─── Column Config ─────────────────────────────────────────────────────────────

const COLUMNS: { stage: QuarterStage; labelEn: string; labelEs: string; color: string; bgLight: string; bgDark: string }[] = [
  { stage: 'collecting', labelEn: 'Collecting Docs', labelEs: 'Recogiendo Docs', color: 'text-gray-700 dark:text-gray-200', bgLight: 'bg-gray-100', bgDark: 'dark:bg-gray-700' },
  { stage: 'processing', labelEn: 'AI Processing', labelEs: 'Procesamiento IA', color: 'text-amber-700 dark:text-amber-300', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/20' },
  { stage: 'review', labelEn: 'Gestor Review', labelEs: 'Revisión Gestor', color: 'text-candosa-orange dark:text-candosa-orange', bgLight: 'bg-candosa-orange/5', bgDark: 'dark:bg-candosa-orange/10' },
  { stage: 'filed', labelEn: 'Filed ✓', labelEs: 'Presentado ✓', color: 'text-emerald-700 dark:text-emerald-400', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/20' },
];

// ─── Sub-components ────────────────────────────────────────────────────────────

const DocProgressBar: React.FC<{ received: number; required: number }> = ({ received, required }) => {
  const pct = required > 0 ? Math.round((received / required) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-candosa-orange transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums whitespace-nowrap">
        {received}/{required}
      </span>
    </div>
  );
};

const DeadlineBadge: React.FC<{ days: number; lang: Lang }> = ({ days, lang }) => {
  if (days < 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
        <AlertCircle size={10} />
        {lang === 'es' ? `${Math.abs(days)}d vencido` : `${Math.abs(days)}d overdue`}
      </span>
    );
  }
  if (days <= 14) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
        <Clock size={10} />
        {days}d
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
      <Calendar size={10} />
      {days}d
    </span>
  );
};

interface FilingCardProps {
  filing: QuarterlyFiling;
  lang: Lang;
  onMarkFiled: (id: string) => void;
  onNavigate: (customerId: string) => void;
}

const FilingCard: React.FC<FilingCardProps> = ({ filing, lang, onMarkFiled, onNavigate }) => {
  const isOverdue = filing.daysUntilDeadline < 0;
  const waMsg = encodeURIComponent(
    lang === 'es'
      ? `Hola ${filing.customerName}, os escribimos desde Candosa. Para presentar vuestra declaración de Q1 2026 necesitamos ${filing.documentsRequired - filing.documentsReceived} documentos pendientes. ¿Podéis subirlos esta semana?`
      : `Hi ${filing.customerName}, this is Candosa. For your Q1 2026 tax filing we still need ${filing.documentsRequired - filing.documentsReceived} documents. Could you upload them this week?`
  );
  const waUrl = `https://wa.me/${filing.phone}?text=${waMsg}`;

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-xl border transition-all hover:shadow-md group ${
        isOverdue
          ? 'border-red-300 dark:border-red-800 ring-1 ring-red-200 dark:ring-red-900'
          : 'border-gray-200 dark:border-gray-700 hover:border-candosa-orange/30'
      }`}
    >
      {/* Card header */}
      <div className="p-4 pb-0">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-candosa-orange/10 dark:bg-candosa-orange/20 flex items-center justify-center text-xs font-bold text-candosa-orange flex-shrink-0">
              {filing.initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate leading-tight">
                {filing.customerName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{filing.assignedGestor}</p>
            </div>
          </div>
          <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
            filing.plan === 'pyme'
              ? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
              : 'bg-candosa-orange/10 text-candosa-orange dark:bg-candosa-orange/20'
          }`}>
            {filing.plan === 'pyme' ? 'PYME' : 'Autónomo'}
          </span>
        </div>

        {/* Document progress */}
        {filing.stage !== 'filed' && (
          <div className="mb-3">
            <DocProgressBar received={filing.documentsReceived} required={filing.documentsRequired} />
          </div>
        )}

        {/* Models */}
        <div className="flex flex-wrap gap-1 mb-3">
          {filing.models.map(m => (
            <span key={m} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-[10px] font-medium rounded">
              {m}
            </span>
          ))}
        </div>
      </div>

      {/* Stage-specific content */}
      {filing.stage === 'filed' ? (
        <div className="px-4 pb-4">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2">
            <div className="flex items-center gap-1.5 mb-1">
              <CheckCircle size={12} className="text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {lang === 'es' ? 'Presentado' : 'Filed'} {filing.filedDate}
              </span>
            </div>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-500 font-mono">{filing.referenceNumber}</p>
          </div>
        </div>
      ) : (
        <div className="px-4 pb-4">
          {/* Last action */}
          {filing.lastAction && (
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-3 truncate">{filing.lastAction}</p>
          )}

          {/* Deadline + actions row */}
          <div className="flex items-center justify-between gap-2">
            <DeadlineBadge days={filing.daysUntilDeadline} lang={lang} />

            <div className="flex items-center gap-1.5">
              {filing.stage === 'collecting' && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  title={lang === 'es' ? 'Enviar recordatorio por WhatsApp' : 'Send WhatsApp reminder'}
                  className="p-1.5 rounded-lg bg-gray-100 hover:bg-[#25D366]/10 dark:bg-gray-700 dark:hover:bg-[#25D366]/20 transition-colors"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-[#25D366]">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </a>
              )}

              {filing.stage === 'processing' && (
                <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <Loader2 size={13} className="text-amber-600 dark:text-amber-400 animate-spin" />
                </div>
              )}

              {filing.stage === 'review' && (
                <button
                  onClick={e => { e.stopPropagation(); onMarkFiled(filing.id); }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-xs font-semibold transition-colors"
                >
                  <Check size={11} />
                  {lang === 'es' ? 'Presentar' : 'Mark Filed'}
                </button>
              )}

              <button
                onClick={e => { e.stopPropagation(); onNavigate(filing.customerId); }}
                className="p-1.5 rounded-lg bg-gray-100 hover:bg-candosa-orange/10 dark:bg-gray-700 dark:hover:bg-candosa-orange/20 text-gray-400 hover:text-candosa-orange transition-colors"
                title={lang === 'es' ? 'Abrir cliente' : 'Open customer'}
              >
                <ExternalLink size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

export const QuarterlyWorkflow: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [language, setLanguage] = useState<Lang>('en');
  const [activeQuarter, setActiveQuarter] = useState<Quarter>('Q1');
  const [year] = useState(2026);
  const [showYearMenu, setShowYearMenu] = useState(false);
  const [filings, setFilings] = useState<QuarterlyFiling[]>(Q1_FILINGS);

  const t = (en: string, es: string) => language === 'es' ? es : en;

  // Switch quarter data
  const handleQuarterChange = (q: Quarter) => {
    setActiveQuarter(q);
    if (q === 'Q1') setFilings(Q1_FILINGS);
    else if (q === 'Q2') setFilings(Q2_FILINGS);
    else setFilings([]);
  };

  const handleMarkFiled = useCallback((id: string) => {
    setFilings(prev => prev.map(f => {
      if (f.id !== id) return f;
      const today = new Date();
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      return {
        ...f,
        stage: 'filed' as QuarterStage,
        filedDate: `${months[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`,
        referenceNumber: `AEAT-${year}-${activeQuarter}-${Math.floor(40000 + Math.random() * 10000)}`,
      };
    }));
  }, [year, activeQuarter]);

  const handleNavigate = useCallback((customerId: string) => {
    navigate(`/customer/${customerId}`);
  }, [navigate]);

  // Stats
  const total = filings.length;
  const filed = filings.filter(f => f.stage === 'filed').length;
  const overdue = filings.filter(f => f.daysUntilDeadline < 0 && f.stage !== 'filed').length;
  const active = total - filed;

  const quarters: Quarter[] = ['Q1', 'Q2', 'Q3', 'Q4'];
  const deadlineLabel = QUARTER_DEADLINES[activeQuarter];
  const daysLeft = QUARTER_DAYS_REMAINING[activeQuarter];

  const isFutureQuarter = activeQuarter === 'Q3' || activeQuarter === 'Q4';

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
        <div className="max-w-full px-6 py-0">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </button>
              <img
                src={theme === 'dark' ? candosaLogoDark : candosaLogo}
                alt="Candosa"
                className="h-7"
              />
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <span className="text-gray-400 dark:text-gray-600">/</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {t('Quarterly Filing Workflow', 'Flujo de Declaraciones Trimestrales')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Language toggle */}
              <div className="flex items-center gap-1 text-sm">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded transition-colors ${language === 'en' ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >EN</button>
                <span className="text-gray-300 dark:text-gray-700">|</span>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-2 py-1 rounded transition-colors ${language === 'es' ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >ES</button>
              </div>
              <ThemeToggle />
              <div className="w-7 h-7 rounded-full bg-candosa-orange flex items-center justify-center text-white text-xs font-bold">
                MG
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Quarter Selector + Meta ── */}
      <div className="border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
        <div className="px-6 py-3 flex items-center justify-between gap-4">
          {/* Quarter tabs */}
          <div className="flex items-center gap-1">
            {quarters.map(q => (
              <button
                key={q}
                onClick={() => handleQuarterChange(q)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  activeQuarter === q
                    ? 'bg-candosa-orange text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {q}
                {q === 'Q1' && activeQuarter !== 'Q1' && (
                  <span className="ml-1.5 w-1.5 h-1.5 inline-block rounded-full bg-candosa-orange align-middle" />
                )}
              </button>
            ))}

            {/* Year selector */}
            <div className="relative ml-2">
              <button
                onClick={() => setShowYearMenu(v => !v)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {year}
                <ChevronDown size={14} />
              </button>
              {showYearMenu && (
                <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-10 min-w-[80px]">
                  {[2025, 2026].map(y => (
                    <button
                      key={y}
                      onClick={() => { setShowYearMenu(false); }}
                      className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${y === year ? 'text-candosa-orange font-semibold' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Deadline info */}
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={14} className="text-gray-400" />
            <span className="text-gray-600 dark:text-gray-400">
              {t('Due', 'Vence')} <span className="font-semibold text-gray-900 dark:text-white">{deadlineLabel}</span>
            </span>
            {daysLeft > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                daysLeft <= 30
                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                {daysLeft} {t('days', 'días')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Stats Bar ── */}
      <div className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
        <div className="px-6 py-3 flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <Users size={14} className="text-gray-400" />
            <span className="text-gray-500 dark:text-gray-400">{t('Active', 'Activos')}</span>
            <span className="font-semibold text-gray-900 dark:text-white">{active}</span>
          </div>
          <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-500" />
            <span className="text-gray-500 dark:text-gray-400">{t('Filed', 'Presentados')}</span>
            <span className="font-semibold text-gray-900 dark:text-white">{filed}</span>
          </div>
          <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className={overdue > 0 ? 'text-red-500' : 'text-gray-400'} />
            <span className="text-gray-500 dark:text-gray-400">{t('Overdue', 'Vencidos')}</span>
            <span className={`font-semibold ${overdue > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
              {overdue}
            </span>
          </div>
          <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
          <div className="flex items-center gap-2">
            <FileText size={14} className="text-gray-400" />
            <span className="text-gray-500 dark:text-gray-400">{t('Total customers', 'Total clientes')}</span>
            <span className="font-semibold text-gray-900 dark:text-white">{total}</span>
          </div>
        </div>
      </div>

      {/* ── Pipeline ── */}
      <div className="flex-1 overflow-x-auto">
        {isFutureQuarter ? (
          // Future quarter placeholder
          <div className="flex items-center justify-center h-full min-h-[400px] px-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                <Calendar size={28} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {t(`${activeQuarter} 2026 — Future Quarter`, `${activeQuarter} 2026 — Trimestre Futuro`)}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                {t(
                  `This period opens once Q${activeQuarter === 'Q3' ? '2' : '3'} closes. Deadline: ${deadlineLabel}.`,
                  `Este período abre cuando Q${activeQuarter === 'Q3' ? '2' : '3'} cierre. Vence: ${deadlineLabel}.`
                )}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex gap-4 p-6 min-w-max h-full">
            {COLUMNS.map(col => {
              const colFilings = filings.filter(f => f.stage === col.stage);
              return (
                <div key={col.stage} className="w-72 flex flex-col gap-3 flex-shrink-0">
                  {/* Column header */}
                  <div className={`flex items-center justify-between px-3 py-2 rounded-xl ${col.bgLight} ${col.bgDark}`}>
                    <span className={`text-xs font-semibold ${col.color}`}>
                      {language === 'es' ? col.labelEs : col.labelEn}
                    </span>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${col.bgLight} ${col.bgDark} ${col.color}`}>
                      {colFilings.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="flex flex-col gap-2.5 overflow-y-auto">
                    {colFilings.length === 0 ? (
                      <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center">
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          {col.stage === 'processing' && t('No docs in AI queue', 'Sin docs en cola de IA')}
                          {col.stage === 'review' && t('No filings ready to review', 'Sin declaraciones para revisar')}
                          {col.stage === 'filed' && t('No filings yet', 'Sin presentaciones aún')}
                          {col.stage === 'collecting' && t('All documents received', 'Todos los documentos recibidos')}
                        </p>
                      </div>
                    ) : (
                      colFilings.map(filing => (
                        <FilingCard
                          key={filing.id}
                          filing={filing}
                          lang={language}
                          onMarkFiled={handleMarkFiled}
                          onNavigate={handleNavigate}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Legend ── */}
      <div className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-3 flex items-center gap-5 text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-candosa-orange" />
          <span>{t('Autónomo: Modelo 303 + 130', 'Autónomo: Modelo 303 + 130')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-gray-400" />
          <span>{t('PYME: Modelo 303 + 111 (+130)', 'PYME: Modelo 303 + 111 (+130)')}</span>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <MessageSquare size={11} />
          <span>{t('WhatsApp button opens direct message', 'Botón WhatsApp abre mensaje directo')}</span>
        </div>
      </div>
    </div>
  );
};
