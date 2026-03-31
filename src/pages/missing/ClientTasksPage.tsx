import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { StatusBadge } from '../../components/StatusBadge';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { AlertCircle, Clock, CheckCircle, ArrowRight, FileText, CreditCard, Filter } from 'lucide-react';

type TaskCard = {
  id: string;
  icon: React.ElementType;
  borderColor: string;
  bgColor: string;
  titleEn: string;
  titleEs: string;
  descEn: string;
  descEs: string;
  status: 'urgent' | 'pending' | 'done';
  ctaEn: string;
  ctaEs: string;
  dueDateEn: string;
  dueDateEs: string;
};

const taskCards: TaskCard[] = [
  {
    id: 't1',
    icon: AlertCircle,
    borderColor: '#A32D2D',
    bgColor: '#FCEBEB',
    titleEn: 'Approve your Form 303 Q1 2026',
    titleEs: 'Aprueba tu Modelo 303 Q1 2026',
    descEn: 'Your gestor has prepared the quarterly VAT draft. You need to review and approve it before April 20th so we can file on time.',
    descEs: 'Tu gestor ha preparado el borrador del IVA trimestral. Necesitas revisarlo y aprobarlo antes del 20 de abril para que lo presentemos a tiempo.',
    status: 'urgent',
    ctaEn: 'Review draft',
    ctaEs: 'Revisar borrador',
    dueDateEn: 'Due Apr 20',
    dueDateEs: 'Vence 20 abr',
  },
  {
    id: 't2',
    icon: FileText,
    borderColor: '#BA7517',
    bgColor: '#FAEEDA',
    titleEn: 'Upload 4 pending expense invoices',
    titleEs: 'Subir 4 facturas de gastos pendientes',
    descEn: 'Missing invoices for office supplies, software and professional services to complete the Q1 2026 closing.',
    descEs: 'Faltan facturas de material de oficina, software y servicios profesionales para completar el cierre del Q1 2026.',
    status: 'pending',
    ctaEn: 'Upload invoices',
    ctaEs: 'Subir facturas',
    dueDateEn: 'Due Apr 10',
    dueDateEs: 'Vence 10 abr',
  },
  {
    id: 't3',
    icon: CreditCard,
    borderColor: '#185FA5',
    bgColor: '#E6F1FB',
    titleEn: 'Confirm 3 bank transactions',
    titleEs: 'Confirmar 3 movimientos bancarios',
    descEn: 'Your gestor needs you to identify the origin/destination of 3 transactions from the quarter to categorise them correctly.',
    descEs: 'Tu gestor necesita que identifiques el origen/destino de 3 transacciones del trimestre para categorizar correctamente.',
    status: 'pending',
    ctaEn: 'View transactions',
    ctaEs: 'Ver movimientos',
    dueDateEn: 'No deadline',
    dueDateEs: 'Sin fecha límite',
  },
  {
    id: 't4',
    icon: CheckCircle,
    borderColor: '#9c9a92',
    bgColor: '#f5f4f0',
    titleEn: 'January payrolls delivered',
    titleEs: 'Nóminas de enero entregadas',
    descEn: 'January payrolls have been processed and correctly accounted for.',
    descEs: 'Las nóminas del mes de enero han sido procesadas y contabilizadas correctamente.',
    status: 'done',
    ctaEn: 'View details',
    ctaEs: 'Ver detalles',
    dueDateEn: 'Completed 5 Mar',
    dueDateEs: 'Completada 5 mar',
  },
];

type Filter = 'all' | 'urgent' | 'pending' | 'done';

export const ClientTasksPage = () => {
  const { lang } = useLang();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = filter === 'all' ? taskCards : taskCards.filter(t => t.status === filter);
  const urgent  = taskCards.filter(t => t.status === 'urgent').length;
  const pending = taskCards.filter(t => t.status === 'pending').length;
  const done    = taskCards.filter(t => t.status === 'done').length;

  const filterLabels: Record<Filter, string> = {
    all:     lang === 'en' ? 'All' : 'Todas',
    urgent:  lang === 'en' ? 'Urgent' : 'Urgentes',
    pending: lang === 'en' ? 'Pending' : 'Pendientes',
    done:    lang === 'en' ? 'Done' : 'Hechas',
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <BackLink />

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a18] dark:text-white">
            {lang === 'en' ? 'My Tasks' : 'Mis tareas'}
          </h1>
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#FCEBEB] dark:bg-red-900/30 text-[#A32D2D] dark:text-red-400 text-xs font-bold">
            {urgent + pending}
          </span>
        </div>

        {/* Desktop: sidebar layout */}
        <div className="flex flex-col md:flex-row md:gap-6 md:items-start">

          {/* Left: task cards */}
          <div className="flex-1 min-w-0">
            {/* Mobile filter pills */}
            <div className="flex gap-2 mb-4 md:hidden overflow-x-auto pb-1">
              {(Object.keys(filterLabels) as Filter[]).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filter === f ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900' : 'bg-white dark:bg-gray-800 border border-black/[0.09] dark:border-gray-700 text-[#6b6b66] dark:text-gray-400'}`}
                >
                  {filterLabels[f]}
                </button>
              ))}
            </div>

            {/* Cards — 2-col grid on desktop */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((task) => (
                <div
                  key={task.id}
                  className={`bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 flex gap-4 ${task.status === 'done' ? 'opacity-60' : ''}`}
                  style={{ borderLeftWidth: '4px', borderLeftColor: task.borderColor }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: task.bgColor }}
                  >
                    <task.icon size={18} style={{ color: task.borderColor }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white">
                        {lang === 'en' ? task.titleEn : task.titleEs}
                      </h3>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="text-xs text-[#6b6b66] dark:text-gray-400 mb-3">
                      {lang === 'en' ? task.descEn : task.descEs}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#9c9a92] dark:text-gray-500 flex items-center gap-1">
                        <Clock size={11} />
                        {lang === 'en' ? task.dueDateEn : task.dueDateEs}
                      </span>
                      {task.status !== 'done' && (
                        <button className="text-xs font-medium text-[#185FA5] dark:text-blue-400 hover:underline flex items-center gap-1 transition-colors">
                          {lang === 'en' ? task.ctaEn : task.ctaEs} <ArrowRight size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right sidebar — desktop only */}
          <div className="hidden md:flex flex-col gap-3 w-56 flex-shrink-0 sticky top-6">
            {/* Summary */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4">
              <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide mb-3">
                {lang === 'en' ? 'Overview' : 'Resumen'}
              </p>
              <div className="space-y-2">
                {[
                  { label: lang === 'en' ? 'Urgent' : 'Urgentes', count: urgent, color: '#A32D2D', bg: '#FCEBEB' },
                  { label: lang === 'en' ? 'Pending' : 'Pendientes', count: pending, color: '#BA7517', bg: '#FAEEDA' },
                  { label: lang === 'en' ? 'Done' : 'Hechas', count: done, color: '#3B6D11', bg: '#EAF3DE' },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-sm text-[#6b6b66] dark:text-gray-400">{s.label}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: s.bg, color: s.color }}>{s.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Filter */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4">
              <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <Filter size={11} /> {lang === 'en' ? 'Filter' : 'Filtrar'}
              </p>
              <div className="space-y-1">
                {(Object.keys(filterLabels) as Filter[]).map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${filter === f ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 font-medium' : 'text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                  >
                    {filterLabels[f]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
