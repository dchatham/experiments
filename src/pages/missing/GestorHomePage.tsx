import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { AlertCircle, Clock, FileText, TrendingUp, ArrowRight } from 'lucide-react';

export const GestorHomePage = () => {
  const { lang } = useLang();

  const stats = [
    { labelEn: 'Urgent actions', labelEs: 'Acciones urgentes', value: 4, color: '#A32D2D', bg: '#FCEBEB', icon: AlertCircle },
    { labelEn: 'Pending docs', labelEs: 'Docs pendientes', value: 11, color: '#BA7517', bg: '#FAEEDA', icon: Clock },
    { labelEn: 'Up-to-date clients', labelEs: 'Clientes al día', value: 19, color: '#3B6D11', bg: '#EAF3DE', icon: TrendingUp },
  ];

  const urgentTasks = [
    {
      client: 'Distribuciones Morales SL',
      taskEn: 'Failed payment — 14 days overdue',
      taskEs: 'Pago fallido — 14 días de mora',
      dueEn: 'Today',
      dueEs: 'Hoy',
    },
    {
      client: 'Carlos Ruiz Sánchez',
      taskEn: 'Duplicate invoice unresolved',
      taskEs: 'Factura duplicada sin resolver',
      dueEn: 'Today',
      dueEs: 'Hoy',
    },
  ];

  const pendingDocs = [
    { client: 'Innovatech SL', docEn: '4 Q1 2026 invoices', docEs: '4 facturas Q1 2026', due: '10 abr' },
    { client: 'Elena Fernández Torres', docEn: 'Unsigned contract', docEs: 'Contrato sin firmar', due: '25 mar' },
    { client: 'Javier López Martín', docEn: 'Form 130 Q1', docEs: 'Modelo 130 Q1', due: '20 abr' },
  ];

  const today = new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Dashboard" titleEs="Dashboard" />
      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {lang === 'en' ? 'Good morning, Ana 👋' : 'Buenos días, Ana 👋'}
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">{today}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {stats.map((stat) => (
            <div key={stat.labelEn} className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: stat.bg }}>
                <stat.icon size={20} style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{lang === 'en' ? stat.labelEn : stat.labelEs}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Urgent section */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            🔴 {lang === 'en' ? 'Require action now' : 'Requieren acción ahora'}
          </h2>
          <div className="space-y-2">
            {urgentTasks.map((task, i) => (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border border-[#A32D2D]/20 dark:border-red-800 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{task.client}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{lang === 'en' ? task.taskEn : task.taskEs}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-[#A32D2D] dark:text-red-400">{lang === 'en' ? task.dueEn : task.dueEs}</span>
                  <button className="p-1.5 rounded-lg hover:bg-[#FCEBEB] dark:hover:bg-red-900/20 transition-colors">
                    <ArrowRight size={14} className="text-[#A32D2D] dark:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending docs */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            🟡 {lang === 'en' ? 'Pending client documents' : 'Documentos pendientes de clientes'}
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
            {pendingDocs.map((item, i) => (
              <div key={i} className={`flex items-center justify-between px-4 py-3 ${i < pendingDocs.length - 1 ? 'border-b border-black/[0.05] dark:border-gray-700' : ''}`}>
                <div className="flex items-center gap-3">
                  <FileText size={15} className="text-[#BA7517] dark:text-amber-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{item.client}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{lang === 'en' ? item.docEn : item.docEs}</p>
                  </div>
                </div>
                <span className="text-xs text-[#BA7517] dark:text-amber-400 font-medium">
                  {lang === 'en' ? 'Due ' : 'Vence '}{item.due}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
