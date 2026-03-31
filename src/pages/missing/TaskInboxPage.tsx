import { useState } from 'react';
import { AdminHeader } from '../../components/AdminHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useLang } from '../../contexts/LanguageContext';
import { tasks } from '../../lib/mock';
// @ts-ignore
import { ChevronDown, ChevronUp, Clock, User } from 'lucide-react';

const priorityStatus: Record<string, 'urgent' | 'pending' | 'done'> = {
  urgent: 'urgent',
  high: 'pending',
  medium: 'pending',
  low: 'done',
};

export const TaskInboxPage = () => {
  const { lang } = useLang();

  const groups = lang === 'en' ? ['Urgent', 'This week', 'Later'] : ['Urgente', 'Esta semana', 'Más tarde'];

  const priorityGroup = (priority: string): string => {
    if (priority === 'urgent') return lang === 'en' ? 'Urgent' : 'Urgente';
    if (priority === 'high') return lang === 'en' ? 'This week' : 'Esta semana';
    return lang === 'en' ? 'Later' : 'Más tarde';
  };

  const [filter, setFilter] = useState<'all' | 'unassigned' | 'mine'>('all');
  const [typeFilter, setTypeFilter] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = tasks.filter(t => {
    if (filter === 'mine' && t.gestor !== 'Ana Martínez') return false;
    if (typeFilter && t.type !== typeFilter) return false;
    return true;
  });

  const toggleExpand = (id: string) => setExpanded(prev => prev === id ? null : id);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Task inbox" titleEs="Bandeja de tareas" />
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {lang === 'en' ? 'Task inbox' : 'Bandeja de tareas'}
          </h1>
          <span className="text-sm text-gray-600 dark:text-gray-400">{filtered.length} {lang === 'en' ? 'tasks' : 'tareas'}</span>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['all', 'unassigned', 'mine'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900' : 'bg-white dark:bg-gray-800 border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400'}`}
            >
              {f === 'all' ? (lang === 'en' ? 'All' : 'Todas') : f === 'unassigned' ? (lang === 'en' ? 'Unassigned' : 'Sin asignar') : (lang === 'en' ? 'My tasks' : 'Mis tareas')}
            </button>
          ))}
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 border border-black/[0.09] dark:border-gray-600 rounded-lg text-xs bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 focus:outline-none"
          >
            <option value="">{lang === 'en' ? 'All types' : 'Todos los tipos'}</option>
            <option value="doc-request">{lang === 'en' ? 'Doc request' : 'Solicitud de doc'}</option>
            <option value="review">{lang === 'en' ? 'Review' : 'Revisión'}</option>
            <option value="sign">{lang === 'en' ? 'Signature' : 'Firma'}</option>
            <option value="payment">{lang === 'en' ? 'Payment' : 'Pago'}</option>
            <option value="query">{lang === 'en' ? 'Query' : 'Consulta'}</option>
          </select>
        </div>

        {/* Grouped tasks */}
        {groups.map(group => {
          const groupTasks = filtered.filter(t => priorityGroup(t.priority) === group);
          if (groupTasks.length === 0) return null;
          return (
            <div key={group} className="mb-6">
              <h2 className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2 px-1">
                {(group === 'Urgente' || group === 'Urgent') ? '🔴' : (group === 'Esta semana' || group === 'This week') ? '🟡' : '⚪'} {group}
              </h2>
              <div className="space-y-2">
                {groupTasks.map(task => (
                  <div key={task.id} className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
                    <button
                      onClick={() => toggleExpand(task.id)}
                      className="w-full text-left p-4 flex items-start gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{task.title}</p>
                          <StatusBadge status={priorityStatus[task.priority]} />
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-[#9c9a92] dark:text-gray-500 flex items-center gap-1">
                            <User size={11} /> {task.client}
                          </span>
                          <span className="text-xs text-[#9c9a92] dark:text-gray-500 flex items-center gap-1">
                            <Clock size={11} /> {lang === 'en' ? 'Due ' : 'Vence '}{task.dueDate}
                          </span>
                        </div>
                      </div>
                      {expanded === task.id ? (
                        <ChevronUp size={16} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0 mt-0.5" />
                      ) : (
                        <ChevronDown size={16} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0 mt-0.5" />
                      )}
                    </button>

                    {expanded === task.id && (
                      <div className="px-4 pb-4 border-t border-black/[0.05] dark:border-gray-700 pt-3">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{task.description}</p>
                        <div className="flex gap-2">
                          <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 transition-colors">
                            {lang === 'en' ? 'Open task' : 'Abrir tarea'}
                          </button>
                          <button className="px-3 py-1.5 rounded-lg text-xs font-medium border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                            {lang === 'en' ? 'Reassign' : 'Reasignar'}
                          </button>
                          <button className="px-3 py-1.5 rounded-lg text-xs font-medium border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                            {lang === 'en' ? 'Mark done' : 'Marcar hecha'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
