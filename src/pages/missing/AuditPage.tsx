import { useState } from 'react';
import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { clients } from '../../lib/mock';
// @ts-ignore
import { AlertCircle, FileText } from 'lucide-react';

type LedgerRow = {
  concept: string;
  ledger: number;
  draft: number;
};

const ledgerRows: LedgerRow[] = [
  { concept: 'Ventas sujetas IVA 21%', ledger: 24500.00, draft: 24500.00 },
  { concept: 'Ventas sujetas IVA 10%', ledger: 3200.00, draft: 3200.00 },
  { concept: 'Operaciones intracomunitarias', ledger: 8750.00, draft: 9100.00 },
  { concept: 'IVA soportado (deduc.)', ledger: -4320.00, draft: -4320.00 },
  { concept: 'Compensación trimestre anterior', ledger: -210.00, draft: -210.00 },
];

type InvoiceRow = {
  id: string;
  date: string;
  concept: string;
  nif: string;
  base: number;
  iva: number;
  total: number;
};

const invoices: InvoiceRow[] = [
  { id: 'F-001', date: '05/01/2026', concept: 'Servicios consulting enero', nif: '12345678A', base: 8000, iva: 1680, total: 9680 },
  { id: 'F-002', date: '12/01/2026', concept: 'Venta material técnico', nif: 'B12345678', base: 2200, iva: 462, total: 2662 },
  { id: 'F-003', date: '28/02/2026', concept: 'Formación empresa cliente', nif: '87654321B', base: 5500, iva: 1155, total: 6655 },
  { id: 'F-004', date: '15/03/2026', concept: 'Licencias software Q1', nif: 'B98765432', base: 3800, iva: 798, total: 4598 },
];

const fmt = (n: number) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

export const AuditPage = () => {
  const { lang } = useLang();
  const [clientId, setClientId] = useState(clients[0].id);
  const [quarter, setQuarter] = useState('Q1');
  const [year, setYear] = useState('2026');

  const totalLedger = ledgerRows.reduce((a, r) => a + r.ledger, 0);
  const totalDraft = ledgerRows.reduce((a, r) => a + r.draft, 0);
  const diff = totalDraft - totalLedger;
  const hasDiff = Math.abs(diff) > 0.01;

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Audit — Form 303" titleEs="Auditoría Modelo 303" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          {lang === 'en' ? 'Audit — Form 303' : 'Auditoría Modelo 303'}
        </h1>

        {/* Selectors */}
        <div className="flex flex-wrap gap-3 mb-6">
          <select
            value={clientId}
            onChange={e => setClientId(e.target.value)}
            className="px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
          >
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select
            value={quarter}
            onChange={e => setQuarter(e.target.value)}
            className="px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
          >
            {['Q1', 'Q2', 'Q3', 'Q4'].map(q => <option key={q}>{q}</option>)}
          </select>
          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            className="px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
          >
            {['2026', '2025', '2024'].map(y => <option key={y}>{y}</option>)}
          </select>
        </div>

        {/* Alert if diff */}
        {hasDiff && (
          <div className="flex items-start gap-2 bg-[#FAEEDA] dark:bg-amber-900/20 border border-[#BA7517]/30 dark:border-amber-700 rounded-xl p-4 mb-5">
            <AlertCircle size={16} className="text-[#BA7517] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#BA7517] dark:text-amber-400">
                {lang === 'en' ? 'There are differences between the ledger and the draft' : 'Hay diferencias entre el libro contable y el borrador'}
              </p>
              <p className="text-xs text-[#BA7517] dark:text-amber-500">
                {lang === 'en'
                  ? `The difference is ${fmt(Math.abs(diff))}. Review the intra-community transactions before filing.`
                  : `La diferencia es de ${fmt(Math.abs(diff))}. Revisa las operaciones intracomunitarias antes de presentar.`}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Summary table */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-black/[0.09] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                {lang === 'en' ? 'Tax base summary' : 'Resumen base imponible'}
              </p>
            </div>
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-600 dark:text-gray-400 border-b border-black/[0.05] dark:border-gray-700">
                  <th className="text-left px-4 py-2">{lang === 'en' ? 'Concept' : 'Concepto'}</th>
                  <th className="text-right px-4 py-2">{lang === 'en' ? 'Ledger' : 'Contable'}</th>
                  <th className="text-right px-4 py-2">{lang === 'en' ? 'Draft' : 'Borrador'}</th>
                  <th className="text-right px-4 py-2">{lang === 'en' ? 'Diff.' : 'Dif.'}</th>
                </tr>
              </thead>
              <tbody>
                {ledgerRows.map((row, i) => {
                  const d = row.draft - row.ledger;
                  return (
                    <tr key={i} className={`border-b border-black/[0.05] dark:border-gray-700 last:border-0 text-sm ${Math.abs(d) > 0.01 ? 'bg-[#FAEEDA]/20 dark:bg-amber-900/10' : ''}`}>
                      <td className="px-4 py-2 text-gray-600 dark:text-gray-400 text-xs">{row.concept}</td>
                      <td className="px-4 py-2 text-right text-gray-900 dark:text-white">{fmt(row.ledger)}</td>
                      <td className="px-4 py-2 text-right text-gray-900 dark:text-white">{fmt(row.draft)}</td>
                      <td className={`px-4 py-2 text-right font-medium ${Math.abs(d) > 0.01 ? 'text-[#BA7517] dark:text-amber-400' : 'text-[#9c9a92] dark:text-gray-500'}`}>
                        {Math.abs(d) > 0.01 ? fmt(d) : '—'}
                      </td>
                    </tr>
                  );
                })}
                <tr className="font-bold bg-[#f5f4f0] dark:bg-gray-800 text-sm">
                  <td className="px-4 py-2 text-gray-900 dark:text-white">TOTAL</td>
                  <td className="px-4 py-2 text-right text-gray-900 dark:text-white">{fmt(totalLedger)}</td>
                  <td className="px-4 py-2 text-right text-gray-900 dark:text-white">{fmt(totalDraft)}</td>
                  <td className={`px-4 py-2 text-right ${hasDiff ? 'text-[#BA7517] dark:text-amber-400' : 'text-[#3B6D11] dark:text-green-400'}`}>
                    {hasDiff ? fmt(diff) : '✓ OK'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Invoice table */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-black/[0.09] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                {lang === 'en' ? 'Issued invoices' : 'Facturas emitidas'}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-600 dark:text-gray-400 border-b border-black/[0.05] dark:border-gray-700">
                    <th className="text-left px-3 py-2">{lang === 'en' ? 'No.' : 'Nº'}</th>
                    <th className="text-left px-3 py-2">{lang === 'en' ? 'Date' : 'Fecha'}</th>
                    <th className="text-right px-3 py-2">{lang === 'en' ? 'Base' : 'Base'}</th>
                    <th className="text-right px-3 py-2">{lang === 'en' ? 'VAT' : 'IVA'}</th>
                    <th className="text-right px-3 py-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv.id} className="border-b border-black/[0.05] dark:border-gray-700 last:border-0">
                      <td className="px-3 py-2 font-mono text-xs text-[#185FA5] dark:text-blue-400">{inv.id}</td>
                      <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-400">{inv.date}</td>
                      <td className="px-3 py-2 text-right text-gray-900 dark:text-white">{fmt(inv.base)}</td>
                      <td className="px-3 py-2 text-right text-gray-600 dark:text-gray-400">{fmt(inv.iva)}</td>
                      <td className="px-3 py-2 text-right font-semibold text-gray-900 dark:text-white">{fmt(inv.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-bold bg-[#f5f4f0] dark:bg-gray-800 text-sm">
                    <td className="px-3 py-2" colSpan={2}>Total</td>
                    <td className="px-3 py-2 text-right">{fmt(invoices.reduce((a, i) => a + i.base, 0))}</td>
                    <td className="px-3 py-2 text-right">{fmt(invoices.reduce((a, i) => a + i.iva, 0))}</td>
                    <td className="px-3 py-2 text-right">{fmt(invoices.reduce((a, i) => a + i.total, 0))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors">
            <FileText size={14} />
            {lang === 'en' ? 'Export PDF' : 'Exportar PDF'}
          </button>
          <button
            disabled={hasDiff}
            className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title={hasDiff ? (lang === 'en' ? 'Fix differences before filing' : 'Corrige las diferencias antes de presentar') : ''}
          >
            {lang === 'en' ? 'Send draft to client' : 'Enviar borrador al cliente'}
          </button>
        </div>
      </div>
    </div>
  );
};
