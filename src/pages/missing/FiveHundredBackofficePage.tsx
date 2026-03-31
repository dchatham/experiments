import { useState } from 'react';
import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { transactions } from '../../lib/mock';
// @ts-ignore
import { Paperclip, Check, AlertTriangle, X } from 'lucide-react';

type MatchState = {
  response: string;
  doc: string | null;
  status: 'open' | 'matched' | 'discarded';
};

export const FiveHundredBackofficePage = () => {
  const { lang } = useLang();
  const unmatched = transactions.filter(t => !t.identified);

  const [states, setStates] = useState<Record<string, MatchState>>(
    Object.fromEntries(unmatched.map(t => [t.id, { response: '', doc: null, status: 'open' }]))
  );

  const update = (id: string, partial: Partial<MatchState>) => {
    setStates(prev => ({ ...prev, [id]: { ...prev[id], ...partial } }));
  };

  const fmt = (n: number) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Reconcile transactions" titleEs="Conciliar movimientos" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {lang === 'en' ? '555 — Unidentified transactions' : '555 — Movimientos sin identificar'}
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            María García López · Q1 2026 · {unmatched.length} {lang === 'en' ? 'unreconciled transactions' : 'movimientos sin conciliar'}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.05] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Date' : 'Fecha'}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Description' : 'Descripción'}
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Amount' : 'Importe'}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Client response' : 'Respuesta cliente'}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Attached invoice' : 'Factura adjunta'}
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Actions' : 'Acciones'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {unmatched.map((tx) => {
                  const state = states[tx.id];
                  return (
                    <tr
                      key={tx.id}
                      className={`border-b border-black/[0.05] dark:border-gray-700 last:border-0 ${state.status === 'matched' ? 'bg-[#EAF3DE]/20 dark:bg-green-900/10' : state.status === 'discarded' ? 'bg-[#FCEBEB]/20 dark:bg-red-900/10 opacity-60' : ''}`}
                    >
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{tx.date}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-900 dark:text-white">{tx.description}</p>
                        <p className="text-xs text-[#9c9a92] dark:text-gray-500">{tx.merchant}</p>
                      </td>
                      <td className={`px-4 py-3 text-right text-sm font-semibold ${tx.amount < 0 ? 'text-[#A32D2D] dark:text-red-400' : 'text-[#3B6D11] dark:text-green-400'}`}>
                        {tx.amount < 0 ? '' : '+'}{fmt(tx.amount)}
                      </td>
                      <td className="px-4 py-3">
                        {state.status === 'open' ? (
                          <input
                            type="text"
                            value={state.response}
                            onChange={e => update(tx.id, { response: e.target.value })}
                            placeholder={lang === 'en' ? 'Client response...' : 'Respuesta del cliente...'}
                            className="w-36 px-2.5 py-1.5 border border-black/[0.09] dark:border-gray-600 rounded-lg text-xs bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none"
                          />
                        ) : (
                          <span className="text-xs text-gray-600 dark:text-gray-400">{state.response || '—'}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {state.doc ? (
                          <span className="text-xs text-[#3B6D11] dark:text-green-400 flex items-center gap-1">
                            <Paperclip size={11} />{state.doc}
                          </span>
                        ) : (
                          state.status === 'open' && (
                            <button
                              onClick={() => update(tx.id, { doc: 'factura.pdf' })}
                              className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1 transition-colors"
                            >
                              <Paperclip size={11} /> {lang === 'en' ? 'Attach' : 'Adjuntar'}
                            </button>
                          )
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {state.status === 'open' ? (
                            <>
                              <button
                                onClick={() => update(tx.id, { status: 'matched' })}
                                className="p-1.5 rounded-lg bg-[#EAF3DE] dark:bg-green-900/20 text-[#3B6D11] dark:text-green-400 hover:bg-green-100 transition-colors"
                                title={lang === 'en' ? 'Reconcile' : 'Conciliar'}
                              >
                                <Check size={13} />
                              </button>
                              <button
                                onClick={() => update(tx.id, { status: 'discarded' })}
                                className="p-1.5 rounded-lg bg-[#FCEBEB] dark:bg-red-900/20 text-[#A32D2D] dark:text-red-400 hover:bg-red-100 transition-colors"
                                title={lang === 'en' ? 'Discard' : 'Descartar'}
                              >
                                <X size={13} />
                              </button>
                            </>
                          ) : (
                            <span className="text-xs font-medium" style={{ color: state.status === 'matched' ? '#3B6D11' : '#A32D2D' }}>
                              {state.status === 'matched'
                                ? (lang === 'en' ? 'Reconciled' : 'Conciliado')
                                : (lang === 'en' ? 'Discarded' : 'Descartado')}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
