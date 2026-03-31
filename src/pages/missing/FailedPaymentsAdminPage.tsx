import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { clients } from '../../lib/mock';
// @ts-ignore
import { RefreshCw, AlertCircle, CreditCard } from 'lucide-react';

type FailedPayment = {
  clientId: string;
  plan: string;
  amount: number;
  failedDate: string;
  daysOverdue: number;
  attempts: number;
  status: 'open' | 'retrying' | 'recovered';
};

const failedPayments: FailedPayment[] = [
  { clientId: 'c5', plan: 'PYME €79/mes', amount: 79, failedDate: '1 mar 2026', daysOverdue: 15, attempts: 2, status: 'open' },
  { clientId: 'c1', plan: 'Autónomo €29/mes', amount: 29, failedDate: '3 mar 2026', daysOverdue: 13, attempts: 1, status: 'retrying' },
  { clientId: 'c4', plan: 'Autónomo €29/mes', amount: 29, failedDate: '8 mar 2026', daysOverdue: 8, attempts: 1, status: 'open' },
  { clientId: 'c6', plan: 'Autónomo €29/mes', amount: 29, failedDate: '12 mar 2026', daysOverdue: 4, attempts: 1, status: 'open' },
];

const fmt = (n: number) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

export const FailedPaymentsAdminPage = () => {
  const { lang } = useLang();
  const totalAtRisk = failedPayments.reduce((a, p) => a + p.amount, 0);

  const statusBadge = (status: string, daysOverdue: number) => {
    if (status === 'recovered') return { bg: '#EAF3DE', color: '#3B6D11', label: lang === 'en' ? 'Recovered' : 'Recuperado' };
    if (status === 'retrying') return { bg: '#FAEEDA', color: '#BA7517', label: lang === 'en' ? 'Retrying' : 'Reintentando' };
    if (daysOverdue > 14) return { bg: '#FCEBEB', color: '#A32D2D', label: lang === 'en' ? 'Critical' : 'Crítico' };
    return { bg: '#FAEEDA', color: '#BA7517', label: lang === 'en' ? 'Pending' : 'Pendiente' };
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Failed payments" titleEs="Pagos fallidos" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {lang === 'en' ? 'Failed payments' : 'Pagos fallidos'}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {lang === 'en' ? 'Total at risk:' : 'Total en riesgo:'}{' '}
              <strong className="text-[#A32D2D] dark:text-red-400">{fmt(totalAtRisk)}</strong>
              {' · '}{failedPayments.length} {lang === 'en' ? 'affected clients' : 'clientes afectados'}
            </p>
          </div>
          <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 transition-colors">
            <RefreshCw size={14} />
            {lang === 'en' ? 'Retry all' : 'Reintentar todos'}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.05] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Client' : 'Cliente'}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Plan' : 'Plan'}
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Amount' : 'Importe'}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Failed date' : 'Fecha fallo'}
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Days overdue' : 'Días vencido'}
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Attempts' : 'Intentos'}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Status' : 'Estado'}
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">
                    {lang === 'en' ? 'Action' : 'Acción'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {failedPayments.map((payment) => {
                  const client = clients.find(c => c.id === payment.clientId)!;
                  const badge = statusBadge(payment.status, payment.daysOverdue);
                  const isOverdue = payment.daysOverdue > 14;

                  return (
                    <tr
                      key={payment.clientId}
                      className={`border-b border-black/[0.05] dark:border-gray-700 last:border-0 ${isOverdue ? 'bg-[#FCEBEB]/20 dark:bg-red-900/10' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <img src={client.avatar} alt={client.name} className="w-7 h-7 rounded-full flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{client.name}</p>
                            <p className="text-xs text-[#9c9a92] dark:text-gray-500">{client.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{payment.plan}</td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-[#A32D2D] dark:text-red-400">
                        {fmt(payment.amount)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{payment.failedDate}</td>
                      <td className={`px-4 py-3 text-right text-sm font-semibold ${isOverdue ? 'text-[#A32D2D] dark:text-red-400' : 'text-[#BA7517] dark:text-amber-400'}`}>
                        {payment.daysOverdue}d
                        {isOverdue && <AlertCircle size={12} className="inline ml-1" />}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600 dark:text-gray-400">{payment.attempts}</td>
                      <td className="px-4 py-3">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: badge.bg, color: badge.color }}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title={lang === 'en' ? 'Retry charge' : 'Reintentar cobro'}
                          >
                            <RefreshCw size={13} className="text-gray-600 dark:text-gray-400" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title={lang === 'en' ? 'Edit card' : 'Editar tarjeta'}
                          >
                            <CreditCard size={13} className="text-gray-600 dark:text-gray-400" />
                          </button>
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
