import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload, Check, X, Download, Search,
  RefreshCw, FileSpreadsheet, CheckCircle2, XCircle,
  ChevronRight, AlertCircle, Eye
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeToggle } from '../components';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

function normalizeNumber(value: unknown): number {
  if (typeof value === 'number') return Math.round(value * 100) / 100;
  if (typeof value === 'string') {
    const s = value.trim();
    if (s === '' || s === '-' || s.toLowerCase() === 'neto' || s.toLowerCase() === 'precio') return 0;
    const cleaned = s
      .replace(/[€$£%]/g, '')          // strip currency
      .trim()
      .replace(/\.(?=\d{3}[,\s])/g, '') // strip thousands-period: 1.295,16 → 1295,16
      .replace(/,(?=\d{3}[.\s])/g, '')  // strip thousands-comma: 1,295.16 → 1295.16
      .replace(',', '.');               // decimal comma → dot
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : Math.round(n * 100) / 100;
  }
  return 0;
}

function normalizeCIF(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  return String(value).trim().toUpperCase()
    .replace(/\s+/g, '')   // spaces
    .replace(/-/g, '')     // dashes
    .replace(/\./g, '');   // dots
}

function numbersMatch(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.02; // 2-cent tolerance
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Step = 'upload' | 'configure' | 'results';

interface ParsedFile {
  headers: string[];
  rows: unknown[][];
  fileName: string;
}

interface MatchResult {
  cif: string;
  precio: number;
  matched: boolean;
  cifExistsInAccounting: boolean; // CIF found but price didn't match
}

// ---------------------------------------------------------------------------
// Excel parser
// ---------------------------------------------------------------------------

async function parseFile(file: File): Promise<ParsedFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target?.result as ArrayBuffer, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const raw: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

        // Find header row: first row containing a recognisable column keyword
        const keywords = ['precio', 'cif', 'nif', 'n.i.f', 'neto', 'nombre', 'factura', 'fecha', 'orden'];
        let headerRowIndex = 0;
        for (let i = 0; i < Math.min(raw.length, 10); i++) {
          const row = raw[i] as unknown[];
          const hasKeyword = row.some((c) =>
            keywords.some((k) => String(c || '').toLowerCase().includes(k))
          );
          if (hasKeyword) {
            headerRowIndex = i;
            break;
          }
        }

        const headers = (raw[headerRowIndex] as unknown[]).map((c) => String(c || '').trim());
        const rows = raw
          .slice(headerRowIndex + 1)
          .filter((row) => (row as unknown[]).some((c) => String(c || '').trim() !== ''));

        resolve({ headers, rows, fileName: file.name });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function detectControlCols(headers: string[]): { cif: number; price: number } {
  const h = headers.map((s) => s.toLowerCase().trim());
  const find = (terms: string[], fallback: number) => {
    const idx = h.findIndex((s) => terms.some((t) => s.includes(t)));
    return idx >= 0 ? idx : fallback;
  };
  return {
    cif: find(['cif'], 3),
    price: find(['precio', 'importe', 'cuota mensual'], 2),
  };
}

function detectAccCols(headers: string[]): { nif: number; neto: number } {
  const h = headers.map((s) => s.toLowerCase().trim());
  const find = (terms: string[], fallback: number) => {
    const idx = h.findIndex((s) => terms.some((t) => s.includes(t)));
    return idx >= 0 ? idx : fallback;
  };
  return {
    nif: find(['n.i.f', 'nif', 'cif'], 8),
    neto: find(['neto', 'base imponible', 'base'], 9),
  };
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StepBadge({ number, label, status }: {
  number: number; label: string; status: 'done' | 'active' | 'pending';
}) {
  return (
    <div className="flex items-center gap-2">
      <div className={[
        'w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0',
        status === 'done' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
          : status === 'active' ? 'bg-candosa-brand text-white dark:bg-white dark:text-gray-900'
          : 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500',
      ].join(' ')}>
        {status === 'done' ? <Check size={14} /> : number}
      </div>
      <span className={[
        'text-sm font-medium hidden sm:block',
        status === 'active' ? 'text-gray-900 dark:text-white'
          : status === 'done' ? 'text-emerald-700 dark:text-emerald-400'
          : 'text-gray-400 dark:text-gray-500',
      ].join(' ')}>{label}</span>
    </div>
  );
}

function DropZone({ label, description, file, onFile, inputRef }: {
  label: string; description: string; file: ParsedFile | null;
  onFile: (f: File) => void; inputRef: React.RefObject<HTMLInputElement>;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}
      onClick={() => inputRef.current?.click()}
      className={[
        'flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors',
        dragging ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10'
          : file ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/10 dark:border-emerald-700'
          : 'border-gray-300 dark:border-gray-600 hover:border-candosa-brand hover:bg-candosa-brand/5 dark:hover:bg-candosa-brand/10',
      ].join(' ')}
    >
      <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
      {file ? (
        <>
          <FileSpreadsheet size={32} className="text-emerald-600 dark:text-emerald-400" />
          <div className="text-center">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{file.fileName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{file.rows.length} filas · {file.headers.length} columnas</p>
          </div>
          <span className="text-xs text-candosa-brand dark:text-gray-300 underline">Cambiar archivo</span>
        </>
      ) : (
        <>
          <Upload size={32} className="text-gray-400" />
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
          </div>
          <span className="text-xs text-gray-400">Arrastra aquí o haz clic · .xlsx, .xls, .csv</span>
        </>
      )}
    </div>
  );
}

function ColSelect({ label, headers, value, onChange }: {
  label: string; headers: string[]; value: number; onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</label>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}
        className="text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-candosa-brand">
        <option value={-1}>— Sin columna —</option>
        {headers.map((h, i) => (
          <option key={i} value={i}>{i + 1}. {h || `(columna ${i + 1})`}</option>
        ))}
      </select>
    </div>
  );
}

// Preview table showing extracted values for the selected columns
function ExtractedPreview({ rows, col1, col2, label1, label2, normalize1, normalize2 }: {
  rows: unknown[][];
  col1: number; col2: number;
  label1: string; label2: string;
  normalize1: (v: unknown) => string;
  normalize2: (v: unknown) => string;
}) {
  const preview = rows.slice(0, 8)
    .map((row) => ({
      v1: col1 >= 0 ? normalize1((row as unknown[])[col1]) : '—',
      v2: col2 >= 0 ? normalize2((row as unknown[])[col2]) : '—',
      raw1: col1 >= 0 ? String((row as unknown[])[col1] || '') : '',
      raw2: col2 >= 0 ? String((row as unknown[])[col2] || '') : '',
    }))
    .filter((r) => r.v1 || r.v2);

  if (preview.length === 0) return null;

  return (
    <div className="mt-1">
      <div className="flex items-center gap-1.5 mb-2">
        <Eye size={12} className="text-gray-400" />
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Vista previa de valores leídos:</span>
      </div>
      <div className="rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900/50">
              <th className="text-left text-gray-500 dark:text-gray-400 px-3 py-1.5 font-medium">{label1}</th>
              <th className="text-right text-gray-500 dark:text-gray-400 px-3 py-1.5 font-medium">{label2}</th>
            </tr>
          </thead>
          <tbody>
            {preview.map((r, i) => (
              <tr key={i} className="border-t border-gray-50 dark:border-gray-700/50">
                <td className={[
                  'px-3 py-1.5 font-mono',
                  r.v1 ? 'text-gray-900 dark:text-white' : 'text-red-400 italic'
                ].join(' ')}>
                  {r.v1 || 'No encontrado'}
                </td>
                <td className={[
                  'px-3 py-1.5 font-mono text-right',
                  r.v2 && r.v2 !== '0.00' ? 'text-gray-900 dark:text-white' : 'text-red-400 italic'
                ].join(' ')}>
                  {r.v2 && r.v2 !== '0.00' ? r.v2 : 'No encontrado'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {preview.some((r) => !r.v1 || r.v2 === '0.00') && (
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1.5 flex items-center gap-1">
          <AlertCircle size={11} /> Hay valores vacíos — revisa que la columna seleccionada es correcta.
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export function InvoiceReconciliation() {
  const { theme } = useTheme();
  const [step, setStep] = useState<Step>('upload');

  const [controlFile, setControlFile] = useState<ParsedFile | null>(null);
  const [accountingFile, setAccountingFile] = useState<ParsedFile | null>(null);
  const [loadingControl, setLoadingControl] = useState(false);
  const [loadingAccounting, setLoadingAccounting] = useState(false);

  const [ctrlCols, setCtrlCols] = useState({ cif: 3, price: 2 });
  const [accCols, setAccCols] = useState({ nif: 8, neto: 9 });

  const [results, setResults] = useState<MatchResult[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'matched' | 'not_found'>('all');
  const [search, setSearch] = useState('');

  const controlInputRef = useRef<HTMLInputElement>(null);
  const accountingInputRef = useRef<HTMLInputElement>(null);

  const handleControlFile = async (file: File) => {
    setLoadingControl(true);
    try {
      const parsed = await parseFile(file);
      setControlFile(parsed);
      setCtrlCols(detectControlCols(parsed.headers));
    } finally {
      setLoadingControl(false);
    }
  };

  const handleAccountingFile = async (file: File) => {
    setLoadingAccounting(true);
    try {
      const parsed = await parseFile(file);
      setAccountingFile(parsed);
      setAccCols(detectAccCols(parsed.headers));
    } finally {
      setLoadingAccounting(false);
    }
  };

  const runReconciliation = () => {
    if (!controlFile || !accountingFile) return;

    // Parse accounting entries once
    const accountingEntries = accountingFile.rows
      .map((row) => ({
        nif: normalizeCIF((row as unknown[])[accCols.nif]),
        neto: normalizeNumber((row as unknown[])[accCols.neto]),
      }))
      .filter((e) => e.nif.length > 0);

    // For each control entry, check match
    const matchResults: MatchResult[] = controlFile.rows
      .map((row) => ({
        cif: normalizeCIF((row as unknown[])[ctrlCols.cif]),
        precio: normalizeNumber((row as unknown[])[ctrlCols.price]),
      }))
      .filter((e) => e.cif.length > 0 && e.precio > 0)
      .map((control) => {
        const sameCIF = accountingEntries.filter((a) => a.nif === control.cif);
        const matched = sameCIF.some((a) => numbersMatch(a.neto, control.precio));
        return {
          cif: control.cif,
          precio: control.precio,
          matched,
          cifExistsInAccounting: sameCIF.length > 0,
        };
      });

    setResults(matchResults);
    setStep('results');
  };

  const exportResults = () => {
    const data = results.map((r) => ({
      CIF: r.cif,
      'Precio Suscripción (€)': r.precio,
      Estado: r.matched ? 'FACTURA ENCONTRADA' : 'SIN FACTURA',
      'CIF en contabilidad': r.cifExistsInAccounting ? 'SÍ (precio distinto)' : 'NO encontrado',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Conciliación');
    XLSX.writeFile(wb, 'conciliacion_facturas.xlsx');
  };

  const filteredResults = results.filter((r) => {
    if (filterStatus === 'matched' && !r.matched) return false;
    if (filterStatus === 'not_found' && r.matched) return false;
    if (search) return r.cif.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  const totalMatched = results.filter((r) => r.matched).length;
  // CIFs not found at all (not even the CIF exists in accounting)
  const totalCifMissing = results.filter((r) => !r.matched && !r.cifExistsInAccounting).length;
  const totalPriceMismatch = results.filter((r) => !r.matched && r.cifExistsInAccounting).length;

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              <span className="text-gray-300 dark:text-gray-600 select-none">·</span>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Conciliación de Facturas</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          <StepBadge number={1} label="Subir archivos" status={step === 'upload' ? 'active' : 'done'} />
          <ChevronRight size={16} className="text-gray-300 dark:text-gray-600 flex-shrink-0" />
          <StepBadge number={2} label="Configurar columnas" status={step === 'configure' ? 'active' : step === 'results' ? 'done' : 'pending'} />
          <ChevronRight size={16} className="text-gray-300 dark:text-gray-600 flex-shrink-0" />
          <StepBadge number={3} label="Resultados" status={step === 'results' ? 'active' : 'pending'} />
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* STEP 1: UPLOAD                                                      */}
        {/* ------------------------------------------------------------------ */}
        {step === 'upload' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Subir archivos</h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Sube el archivo de control del gestor y el listado contable (IVA Repercutido).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">1. Archivo de control del gestor</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Excel con CIF y precio de suscripción.</p>
                {loadingControl ? (
                  <div className="flex items-center justify-center h-40 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                    <RefreshCw size={24} className="text-gray-400 animate-spin" />
                  </div>
                ) : (
                  <DropZone label="Archivo de control" description="CIF + precio de suscripción"
                    file={controlFile} onFile={handleControlFile}
                    inputRef={controlInputRef as React.RefObject<HTMLInputElement>} />
                )}
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">2. Listado contable (IVA Repercutido)</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Excel exportado del programa contable con N.I.F. y neto.</p>
                {loadingAccounting ? (
                  <div className="flex items-center justify-center h-40 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                    <RefreshCw size={24} className="text-gray-400 animate-spin" />
                  </div>
                ) : (
                  <DropZone label="Listado contable" description="N.I.F. + neto"
                    file={accountingFile} onFile={handleAccountingFile}
                    inputRef={accountingInputRef as React.RefObject<HTMLInputElement>} />
                )}
              </div>
            </div>

            <div className="flex gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
              <AlertCircle size={16} className="text-gray-500 dark:text-gray-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-gray-700 dark:text-gray-300">
                La comparación cruza el <strong>CIF</strong> y el <strong>precio sin IVA</strong> del archivo de control con el <strong>N.I.F.</strong> y el <strong>neto</strong> del listado contable.
              </p>
            </div>

            <div className="flex justify-end">
              <button onClick={() => setStep('configure')} disabled={!controlFile || !accountingFile}
                className="px-5 py-2.5 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-gray-900 rounded-lg font-medium text-sm transition-colors">
                Continuar → Configurar columnas
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* STEP 2: CONFIGURE COLUMNS                                           */}
        {/* ------------------------------------------------------------------ */}
        {step === 'configure' && controlFile && accountingFile && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Configurar columnas</h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Verifica que la <strong>vista previa</strong> muestra los valores correctos. Si no, cambia las columnas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Control file */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
                  <FileSpreadsheet size={16} className="text-candosa-brand dark:text-gray-300" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">Archivo de control</span>
                  <span className="text-xs text-gray-400 ml-auto truncate max-w-[140px]">{controlFile.fileName}</span>
                </div>
                <ColSelect label="Columna CIF *" headers={controlFile.headers} value={ctrlCols.cif}
                  onChange={(v) => setCtrlCols((p) => ({ ...p, cif: v }))} />
                <ColSelect label="Columna Precio sin IVA *" headers={controlFile.headers} value={ctrlCols.price}
                  onChange={(v) => setCtrlCols((p) => ({ ...p, price: v }))} />
                <ExtractedPreview
                  rows={controlFile.rows}
                  col1={ctrlCols.cif} col2={ctrlCols.price}
                  label1="CIF" label2="Precio"
                  normalize1={(v) => normalizeCIF(v) || ''}
                  normalize2={(v) => {
                    const n = normalizeNumber(v);
                    return n > 0 ? `${n.toFixed(2)} €` : '';
                  }}
                />
              </div>

              {/* Accounting file */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
                  <FileSpreadsheet size={16} className="text-emerald-600" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">Listado contable</span>
                  <span className="text-xs text-gray-400 ml-auto truncate max-w-[140px]">{accountingFile.fileName}</span>
                </div>
                <ColSelect label="Columna N.I.F. *" headers={accountingFile.headers} value={accCols.nif}
                  onChange={(v) => setAccCols((p) => ({ ...p, nif: v }))} />
                <ColSelect label="Columna Neto (sin IVA) *" headers={accountingFile.headers} value={accCols.neto}
                  onChange={(v) => setAccCols((p) => ({ ...p, neto: v }))} />
                <ExtractedPreview
                  rows={accountingFile.rows}
                  col1={accCols.nif} col2={accCols.neto}
                  label1="N.I.F." label2="Neto"
                  normalize1={(v) => normalizeCIF(v) || ''}
                  normalize2={(v) => {
                    const n = normalizeNumber(v);
                    return n > 0 ? `${n.toFixed(2)} €` : '';
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button onClick={() => setStep('upload')}
                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border border-gray-200 dark:border-gray-700 rounded-lg transition-colors">
                ← Volver
              </button>
              <button onClick={runReconciliation}
                disabled={ctrlCols.cif < 0 || ctrlCols.price < 0 || accCols.nif < 0 || accCols.neto < 0}
                className="px-5 py-2.5 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-gray-900 rounded-lg font-medium text-sm transition-colors">
                Ejecutar conciliación →
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* STEP 3: RESULTS                                                     */}
        {/* ------------------------------------------------------------------ */}
        {step === 'results' && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Resultado de la conciliación</h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{results.length} clientes analizados</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setStep('configure')}
                  className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border border-gray-200 dark:border-gray-700 rounded-lg transition-colors flex items-center gap-1.5">
                  <RefreshCw size={14} /> Repetir
                </button>
                <button onClick={exportResults}
                  className="px-3 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-1.5">
                  <Download size={14} /> Exportar Excel
                </button>
              </div>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div onClick={() => setFilterStatus('all')}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{results.length}</p>
              </div>
              <div onClick={() => setFilterStatus('matched')}
                className="bg-white dark:bg-gray-800 rounded-xl border border-emerald-200 dark:border-emerald-800 p-4 cursor-pointer hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors">
                <p className="text-xs text-emerald-600 dark:text-emerald-400">Con factura</p>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">{totalMatched}</p>
              </div>
              <div onClick={() => setFilterStatus('not_found')}
                className="bg-white dark:bg-gray-800 rounded-xl border border-red-200 dark:border-red-800 p-4 cursor-pointer hover:border-red-300 dark:hover:border-red-700 transition-colors">
                <p className="text-xs text-red-600 dark:text-red-400">CIF no existe</p>
                <p className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">{totalCifMissing}</p>
              </div>
              <div onClick={() => setFilterStatus('not_found')}
                className="bg-white dark:bg-gray-800 rounded-xl border border-amber-200 dark:border-amber-800 p-4 cursor-pointer hover:border-amber-300 dark:hover:border-amber-700 transition-colors">
                <p className="text-xs text-amber-600 dark:text-amber-400">Precio distinto</p>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1">{totalPriceMismatch}</p>
              </div>
            </div>

            {/* Diagnostic hint if many price mismatches */}
            {totalPriceMismatch > 0 && (
              <div className="flex gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <AlertCircle size={16} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  <strong>{totalPriceMismatch} cliente(s)</strong> con CIF encontrado pero precio distinto entre ambos archivos. Puede ser que el importe del archivo de control no coincida exactamente con el neto contabilizado. Vuelve al paso anterior para verificar las columnas.
                </p>
              </div>
            )}

            {/* Filter bar */}
            <div className="flex gap-3 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Buscar por CIF…" value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand" />
              </div>
              <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                {([
                  { key: 'all', label: 'Todos' },
                  { key: 'matched', label: '✓ Con factura' },
                  { key: 'not_found', label: '✗ Sin factura' },
                ] as const).map(({ key, label }) => (
                  <button key={key} onClick={() => setFilterStatus(key)}
                    className={[
                      'px-3 py-2 text-xs font-medium transition-colors',
                      filterStatus === key
                        ? 'bg-candosa-brand text-white dark:bg-white dark:text-gray-900'
                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700',
                    ].join(' ')}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results table */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                    <th className="w-8 px-4 py-3"></th>
                    <th className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide px-4 py-3">CIF</th>
                    <th className="text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide px-4 py-3">Precio</th>
                    <th className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide px-4 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-12 text-sm text-gray-400">
                        No se encontraron resultados.
                      </td>
                    </tr>
                  )}
                  {filteredResults.map((r, idx) => (
                    <tr key={idx}
                      className={[
                        'border-b border-gray-50 dark:border-gray-700/50 last:border-0',
                        r.matched ? 'hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10'
                          : r.cifExistsInAccounting ? 'hover:bg-amber-50/50 dark:hover:bg-amber-900/10'
                          : 'hover:bg-red-50/50 dark:hover:bg-red-900/10',
                      ].join(' ')}>
                      <td className="px-4 py-3">
                        {r.matched
                          ? <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
                          : r.cifExistsInAccounting
                          ? <AlertCircle size={16} className="text-amber-500 dark:text-amber-400" />
                          : <XCircle size={16} className="text-red-500 dark:text-red-400" />}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">
                        {r.cif}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-gray-900 dark:text-white">
                        {r.precio.toFixed(2)} €
                      </td>
                      <td className="px-4 py-3">
                        {r.matched ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                            <Check size={10} /> Factura encontrada
                          </span>
                        ) : r.cifExistsInAccounting ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full">
                            <AlertCircle size={10} /> CIF existe, precio distinto
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full">
                            <X size={10} /> CIF no encontrado
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredResults.length > 0 && (
                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
                  Mostrando {filteredResults.length} de {results.length} clientes
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
