import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
import { transactions } from '../../lib/mock';
// @ts-ignore
import { AlertTriangle, Paperclip, Check, ClipboardList } from 'lucide-react';

type TransactionState = {
  label: string;
  note: string;
  confirmed: boolean;
};

export const FiveHundredClientPage = () => {
  const { lang } = useLang();
  const unmatched = transactions.filter(t => !t.identified).slice(0, 3);

  const [states, setStates] = useState<Record<string, TransactionState>>(
    Object.fromEntries(unmatched.map(t => [t.id, { label: '', note: '', confirmed: false }]))
  );

  const update = (id: string, field: keyof TransactionState, value: string | boolean) => {
    setStates(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  const confirmedCount = Object.values(states).filter(s => s.confirmed).length;

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <BackLink />

        {/* Alert */}
        <div className="flex items-start gap-2 bg-[#FAEEDA] dark:bg-amber-900/20 border border-[#BA7517]/30 dark:border-amber-700 rounded-xl p-4 mb-6">
          <AlertTriangle size={16} className="text-[#BA7517] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#BA7517] dark:text-amber-400">
              {lang === 'en'
                ? `Your gestor needs you to identify ${unmatched.length} transactions`
                : `Tu gestora necesita que identifiques ${unmatched.length} movimientos`}
            </p>
            <p className="text-xs text-[#BA7517] dark:text-amber-500 mt-0.5">
              {lang === 'en'
                ? 'To complete the Q1 2026 closing, we need you to describe the following charges or income.'
                : 'Para completar el cierre del Q1 2026, necesitamos que describas los siguientes cargos o ingresos.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:gap-6 md:items-start">
          {/* Left: transaction cards */}
          <div className="flex-1 min-w-0 space-y-4">
            {unmatched.map((tx) => {
              const state = states[tx.id];
              return (
                <div key={tx.id} className={`bg-white dark:bg-gray-900 rounded-xl border ${state.confirmed ? 'border-[#3B6D11]/30 dark:border-green-700' : 'border-black/[0.09] dark:border-gray-700'} p-5`}>
                  {/* Transaction info */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-sm font-semibold text-[#1a1a18] dark:text-white">{tx.description}</p>
                      <p className="text-xs text-[#9c9a92] dark:text-gray-500">{tx.merchant} · {tx.date}</p>
                    </div>
                    <span className={`text-lg font-bold ${tx.amount < 0 ? 'text-[#A32D2D] dark:text-red-400' : 'text-[#3B6D11] dark:text-green-400'}`}>
                      {tx.amount < 0 ? '' : '+'}{tx.amount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                    </span>
                  </div>

                  {state.confirmed ? (
                    <div className="flex items-center gap-2 bg-[#EAF3DE] dark:bg-green-900/20 rounded-lg p-2.5">
                      <Check size={14} className="text-[#3B6D11] dark:text-green-400" />
                      <p className="text-xs text-[#3B6D11] dark:text-green-400 font-medium">
                        {lang === 'en' ? 'Confirmed:' : 'Confirmado:'} {state.label}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mb-3">
                        <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
                          {lang === 'en' ? 'What is this transaction?' : '¿Qué es este movimiento?'}
                        </label>
                        <input
                          type="text"
                          value={state.label}
                          onChange={e => update(tx.id, 'label', e.target.value)}
                          placeholder={lang === 'en' ? 'e.g. Office supplies for client project' : 'Ej: Compra material oficina para proyecto cliente'}
                          className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button className="flex-1 px-3 py-2 border border-black/[0.09] dark:border-gray-600 rounded-lg text-xs font-medium text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center gap-1 transition-colors">
                          <Paperclip size={12} />
                          {lang === 'en' ? 'Attach invoice' : 'Adjuntar factura'}
                        </button>
                        <button
                          disabled={!state.label.trim()}
                          onClick={() => update(tx.id, 'confirmed', true)}
                          className="flex-1 px-3 py-2 rounded-lg text-xs font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1 transition-colors"
                        >
                          <Check size={12} />
                          {lang === 'en' ? 'Confirm' : 'Confirmar'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right sidebar: progress */}
          <div className="hidden md:block md:w-56 flex-shrink-0 md:sticky md:top-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4">
              <div className="flex items-center gap-2 mb-3">
                <ClipboardList size={14} className="text-[#6b6b66] dark:text-gray-400" />
                <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide">
                  {lang === 'en' ? 'Progress' : 'Progreso'}
                </p>
              </div>

              <div className="flex items-end gap-2 mb-2">
                <span className="text-3xl font-bold text-[#1a1a18] dark:text-white">{confirmedCount}</span>
                <span className="text-sm text-[#9c9a92] dark:text-gray-500 mb-1">/ {unmatched.length}</span>
              </div>
              <p className="text-xs text-[#6b6b66] dark:text-gray-400 mb-3">
                {lang === 'en' ? 'transactions identified' : 'movimientos identificados'}
              </p>

              <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 mb-4">
                <div
                  className="h-2 rounded-full bg-[#3B6D11] dark:bg-green-500 transition-all"
                  style={{ width: `${(confirmedCount / unmatched.length) * 100}%` }}
                />
              </div>

              {confirmedCount === unmatched.length ? (
                <div className="flex items-center gap-1.5 text-xs text-[#3B6D11] dark:text-green-400 font-medium">
                  <Check size={12} />
                  {lang === 'en' ? 'All done! Your gestor has been notified.' : '¡Listo! Tu gestor ha sido notificado.'}
                </div>
              ) : (
                <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                  {lang === 'en'
                    ? `${unmatched.length - confirmedCount} remaining`
                    : `${unmatched.length - confirmedCount} restantes`}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
