import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, Clock, Upload, X, AlertCircle,
  Loader2, Download, ChevronRight, Calendar,
} from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

type Lang = 'en' | 'es';
type QuarterStatus = 'filed' | 'active' | 'open';
type DocStatus = 'uploaded' | 'missing' | 'optional';

interface QuarterInfo {
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  year: number;
  status: QuarterStatus;
  deadline: string;
  filedDate?: string;
  referenceNumber?: string;
}

interface RequiredDoc {
  id: string;
  nameEn: string;
  nameEs: string;
  descriptionEn: string;
  descriptionEs: string;
  status: DocStatus;
  uploadedCount?: number;
}

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  status: 'processing' | 'done';
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const QUARTERS: QuarterInfo[] = [
  {
    quarter: 'Q1', year: 2026, status: 'active',
    deadline: 'April 20, 2026',
  },
  {
    quarter: 'Q2', year: 2026, status: 'open',
    deadline: 'July 20, 2026',
  },
  {
    quarter: 'Q3', year: 2026, status: 'open',
    deadline: 'October 20, 2026',
  },
  {
    quarter: 'Q4', year: 2026, status: 'open',
    deadline: 'January 30, 2027',
  },
];

const PAST_QUARTERS: QuarterInfo[] = [
  {
    quarter: 'Q3', year: 2025, status: 'filed',
    deadline: 'October 20, 2025',
    filedDate: 'October 14, 2025',
    referenceNumber: 'AEAT-2025-Q3-38291',
  },
  {
    quarter: 'Q4', year: 2025, status: 'filed',
    deadline: 'January 30, 2026',
    filedDate: 'January 22, 2026',
    referenceNumber: 'AEAT-2025-Q4-41034',
  },
];

const CHECKLIST_ITEMS: RequiredDoc[] = [
  {
    id: 'facturas',
    nameEn: 'Sales Invoices',
    nameEs: 'Facturas de Ingresos',
    descriptionEn: 'All invoices issued to clients this quarter',
    descriptionEs: 'Todas las facturas emitidas a clientes este trimestre',
    status: 'uploaded',
    uploadedCount: 12,
  },
  {
    id: 'gastos',
    nameEn: 'Expense Receipts',
    nameEs: 'Gastos y Recibos',
    descriptionEn: 'Receipts for deductible business expenses',
    descriptionEs: 'Recibos de gastos empresariales deducibles',
    status: 'uploaded',
    uploadedCount: 8,
  },
  {
    id: 'banco',
    nameEn: 'Bank Statement',
    nameEs: 'Estado de Cuenta Bancaria',
    descriptionEn: 'Business bank statement for the quarter',
    descriptionEs: 'Extracto bancario de empresa del trimestre',
    status: 'missing',
  },
  {
    id: 'nominas',
    nameEn: 'Payslips / Modelo 111',
    nameEs: 'Nóminas / Modelo 111',
    descriptionEn: 'Employee payslips and withholding declarations',
    descriptionEs: 'Nóminas de empleados y retenciones',
    status: 'missing',
  },
  {
    id: 'apoyo',
    nameEn: 'Additional Documents',
    nameEs: 'Documentación Adicional',
    descriptionEn: 'Supporting documents, contracts, or certificates (optional)',
    descriptionEs: 'Documentos de apoyo, contratos o certificados (opcional)',
    status: 'optional',
  },
];

// ─── Sub-components ────────────────────────────────────────────────────────────

const QuarterTab: React.FC<{
  info: QuarterInfo;
  isActive: boolean;
  onClick: () => void;
  lang: Lang;
}> = ({ info, isActive, onClick, lang }) => {
  const t = (en: string, es: string) => lang === 'es' ? es : en;

  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 px-5 py-3 rounded-xl transition-all border-2 ${
        isActive
          ? 'border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10'
          : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
      }`}
    >
      <span className={`text-sm font-bold ${isActive ? 'text-candosa-orange' : 'text-gray-700 dark:text-gray-300'}`}>
        {info.quarter}
      </span>
      {info.status === 'filed' && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
          <CheckCircle size={9} />
          {t('Filed', 'Presentado')}
        </span>
      )}
      {info.status === 'active' && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-candosa-orange/10 text-candosa-orange dark:bg-candosa-orange/20">
          <ChevronRight size={9} />
          {t('Active', 'Activo')}
        </span>
      )}
      {info.status === 'open' && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
          {t('Open', 'Abierto')}
        </span>
      )}
    </button>
  );
};

const DocRow: React.FC<{ doc: RequiredDoc; lang: Lang }> = ({ doc, lang }) => {
  const name = lang === 'es' ? doc.nameEs : doc.nameEn;
  const desc = lang === 'es' ? doc.descriptionEs : doc.descriptionEn;
  const t = (en: string, es: string) => lang === 'es' ? es : en;

  return (
    <div className={`flex items-center gap-4 py-3 px-4 rounded-xl transition-colors ${
      doc.status === 'missing'
        ? 'bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800'
        : doc.status === 'optional'
        ? 'bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700'
        : 'bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800'
    }`}>
      {/* Status icon */}
      <div className="flex-shrink-0">
        {doc.status === 'uploaded' && <CheckCircle size={18} className="text-emerald-600 dark:text-emerald-400" />}
        {doc.status === 'missing' && <Clock size={18} className="text-amber-600 dark:text-amber-400" />}
        {doc.status === 'optional' && <div className="w-4.5 h-4.5 rounded-full border-2 border-gray-300 dark:border-gray-600" />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${
          doc.status === 'uploaded' ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
        }`}>
          {name}
          {doc.status === 'optional' && (
            <span className="ml-2 text-[10px] font-normal text-gray-400 dark:text-gray-500">
              {t('optional', 'opcional')}
            </span>
          )}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{desc}</p>
      </div>

      {/* Badge */}
      {doc.status === 'uploaded' && doc.uploadedCount && (
        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full flex-shrink-0">
          {doc.uploadedCount} {t('files', 'archivos')}
        </span>
      )}
      {doc.status === 'missing' && (
        <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full flex-shrink-0">
          {t('Missing', 'Pendiente')}
        </span>
      )}
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

export const CustomerQuarterlyPortal: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [language, setLanguage] = useState<Lang>('en');
  const [selectedQuarterIndex, setSelectedQuarterIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = (en: string, es: string) => language === 'es' ? es : en;
  const selectedQuarter = QUARTERS[selectedQuarterIndex];

  // Checklist stats
  const uploaded = CHECKLIST_ITEMS.filter(d => d.status === 'uploaded').length;
  const total = CHECKLIST_ITEMS.filter(d => d.status !== 'optional').length;
  const pct = Math.round((uploaded / total) * 100);

  const simulateUpload = useCallback((file: File) => {
    const id = Math.random().toString(36).slice(2);
    const size = file.size < 1024 * 1024
      ? `${Math.round(file.size / 1024)} KB`
      : `${(file.size / 1024 / 1024).toFixed(1)} MB`;

    setUploadedFiles(prev => [...prev, { id, name: file.name, size, status: 'processing' }]);

    setTimeout(() => {
      setUploadedFiles(prev => prev.map(f => f.id === id ? { ...f, status: 'done' } : f));
    }, 2200);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    Array.from(e.dataTransfer.files).forEach(simulateUpload);
  }, [simulateUpload]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files || []).forEach(simulateUpload);
    e.target.value = '';
  }, [simulateUpload]);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-6">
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
              <div className="hidden sm:block">
                <span className="text-gray-400 dark:text-gray-600 mr-2">/</span>
                <span className="font-semibold text-gray-900 dark:text-white text-sm">
                  {t('My Tax Filings', 'Mis Declaraciones Fiscales')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-sm">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded transition-colors ${language === 'en' ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >EN</button>
                <span className="text-gray-300 dark:text-gray-700">|</span>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-2 py-1 rounded transition-colors ${language === 'es' ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >ES</button>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* ── Customer info ── */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {t('Quarterly Tax Filings', 'Declaraciones Fiscales Trimestrales')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            TechStart SL · {t('Autónomo plan', 'Plan Autónomo')} · alex.martin@techstart.es
          </p>
        </div>

        {/* ── Quarter strip ── */}
        <div>
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            2026
          </h2>
          <div className="flex gap-2">
            {QUARTERS.map((q, i) => (
              <QuarterTab
                key={`${q.quarter}-${q.year}`}
                info={q}
                isActive={i === selectedQuarterIndex}
                onClick={() => setSelectedQuarterIndex(i)}
                lang={language}
              />
            ))}
          </div>
        </div>

        {/* ── Active Quarter Detail ── */}
        {selectedQuarter.status === 'active' ? (
          <div className="space-y-6">
            {/* Progress overview */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                    {selectedQuarter.quarter} {selectedQuarter.year} — {t('Q1 Filing', 'Declaración T1')}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1.5">
                    <Calendar size={13} />
                    {t('Due', 'Vence')} {selectedQuarter.deadline}
                  </p>
                </div>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-candosa-orange/10 text-candosa-orange text-sm font-semibold">
                  <Clock size={14} />
                  55 {t('days left', 'días restantes')}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mb-2">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">
                    {t('Documents submitted', 'Documentos enviados')}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {uploaded} / {total}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-candosa-orange rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                  {pct}% {t('complete ·', 'completo ·')} {total - uploaded} {t('required document(s) still needed', 'documento(s) requerido(s) pendiente(s)')}
                </p>
              </div>

              {/* Models */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {t('Models to file:', 'Modelos a presentar:')}
                </span>
                {['Modelo 303', 'Modelo 130'].map(m => (
                  <span key={m} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium rounded">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Document checklist */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                {t('Document Checklist', 'Lista de Documentos')}
              </h3>
              <div className="space-y-2">
                {CHECKLIST_ITEMS.map(doc => (
                  <DocRow key={doc.id} doc={doc} lang={language} />
                ))}
              </div>
            </div>

            {/* Upload area */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                {t('Upload Documents', 'Subir Documentos')}
              </h3>

              <div
                onDragEnter={e => { e.preventDefault(); setIsDragging(true); }}
                onDragOver={e => e.preventDefault()}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10'
                    : 'border-gray-300 dark:border-gray-700 hover:border-candosa-orange/50 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.xml"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-10 h-10 rounded-xl bg-candosa-orange/10 flex items-center justify-center mx-auto mb-3">
                  <Upload size={20} className="text-candosa-orange" />
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  {t('Drop files here or click to upload', 'Arrastra archivos o haz clic para subir')}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  PDF, JPG, PNG, XML — {t('max 50 MB per file', 'máx 50 MB por archivo')}
                </p>
              </div>

              {/* Uploaded files list */}
              {uploadedFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                  {uploadedFiles.map(file => (
                    <div
                      key={file.id}
                      className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        file.status === 'processing'
                          ? 'bg-amber-100 dark:bg-amber-900/30'
                          : 'bg-emerald-100 dark:bg-emerald-900/30'
                      }`}>
                        {file.status === 'processing'
                          ? <Loader2 size={14} className="text-amber-600 animate-spin" />
                          : <CheckCircle size={14} className="text-emerald-600 dark:text-emerald-400" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{file.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {file.size} · {file.status === 'processing'
                            ? t('AI processing...', 'Procesando con IA...')
                            : t('Verified ✓', 'Verificado ✓')}
                        </p>
                      </div>
                      <button
                        onClick={() => setUploadedFiles(prev => prev.filter(f => f.id !== file.id))}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Gestor contact */}
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-candosa-orange flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                MG
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">María García</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('Your assigned gestor · Available on WhatsApp', 'Tu gestora asignada · Disponible por WhatsApp')}
                </p>
              </div>
              <a
                href={`https://wa.me/34600000000?text=${encodeURIComponent('Hola María, tengo una pregunta sobre mi declaración del Q1 2026')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#20B655] text-white text-sm font-semibold transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp
              </a>
            </div>
          </div>
        ) : selectedQuarter.status === 'open' ? (
          /* Future quarter */
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center mx-auto mb-4">
              <Calendar size={24} className="text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">
              {t(`${selectedQuarter.quarter} 2026 — Not yet open`, `${selectedQuarter.quarter} 2026 — Aún no abierto`)}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              {t(
                `This period will open once Q1 closes. Filing deadline: ${selectedQuarter.deadline}.`,
                `Este período abrirá cuando cierre el T1. Fecha límite: ${selectedQuarter.deadline}.`
              )}
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-sm">
              <Clock size={14} />
              {t(`Due ${selectedQuarter.deadline}`, `Vence ${selectedQuarter.deadline}`)}
            </div>
          </div>
        ) : null}

        {/* ── Past Filings ── */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            {t('Previous Filings', 'Declaraciones Anteriores')}
          </h2>
          <div className="space-y-3">
            {PAST_QUARTERS.map(q => (
              <div
                key={`${q.quarter}-${q.year}`}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                  <CheckCircle size={18} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {q.quarter} {q.year}
                    </p>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                      {t('Filed', 'Presentado')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t('Filed', 'Presentado')} {q.filedDate} · {q.referenceNumber}
                  </p>
                </div>
                <button className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                  <Download size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ── Missing docs alert ── */}
        {total - uploaded > 0 && selectedQuarter.status === 'active' && (
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-5 flex gap-4">
            <AlertCircle size={18} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                {t(`${total - uploaded} document(s) still needed`, `${total - uploaded} documento(s) aún necesario(s)`)}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                {t(
                  'Upload all required documents before April 20 so your gestor can file on time.',
                  'Sube todos los documentos requeridos antes del 20 de abril para que tu gestor pueda presentar a tiempo.'
                )}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
