import { useState } from 'react';
import { AdminHeader } from '../../components/AdminHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useLang } from '../../contexts/LanguageContext';
import { clients } from '../../lib/mock';
// @ts-ignore
import { Plus, Search, MoreHorizontal } from 'lucide-react';

const typeLabels: Record<string, string> = {
  autonomo: 'Autónomo',
  pyme: 'PYME',
  sl: 'SL',
};

const typeBg: Record<string, { bg: string; color: string }> = {
  autonomo: { bg: '#E6F1FB', color: '#185FA5' },
  pyme: { bg: '#FAEEDA', color: '#BA7517' },
  sl: { bg: '#EAF3DE', color: '#3B6D11' },
};

const statusMap: Record<string, 'approved' | 'pending' | 'missing' | 'exists'> = {
  active: 'approved',
  pending: 'pending',
  churned: 'missing',
  onboarding: 'exists',
};

export const ClientListPage = () => {
  const { lang } = useLang();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [gestorFilter, setGestorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = clients.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.nif.toLowerCase().includes(search.toLowerCase());
    const matchType = !typeFilter || c.type === typeFilter;
    const matchGestor = !gestorFilter || c.gestor === gestorFilter;
    const matchStatus = !statusFilter || c.status === statusFilter;
    return matchSearch && matchType && matchGestor && matchStatus;
  });

  const uniqueGestors = [...new Set(clients.map(c => c.gestor))];

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Clients" titleEs="Clientes" />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {lang === 'en' ? 'Clients' : 'Clientes'}
          </h1>
          <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center gap-2 transition-colors">
            <Plus size={14} />
            {lang === 'en' ? 'New client' : 'Nuevo cliente'}
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4 mb-4">
          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
            >
              <option value="">{lang === 'en' ? 'All statuses' : 'Todos los estados'}</option>
              <option value="active">{lang === 'en' ? 'Active' : 'Activo'}</option>
              <option value="pending">{lang === 'en' ? 'Pending' : 'Pendiente'}</option>
              <option value="onboarding">Onboarding</option>
              <option value="churned">Churned</option>
            </select>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
            >
              <option value="">{lang === 'en' ? 'All types' : 'Todos los tipos'}</option>
              <option value="autonomo">{lang === 'en' ? 'Self-employed' : 'Autónomo'}</option>
              <option value="pyme">PYME</option>
              <option value="sl">SL</option>
            </select>
            <select
              value={gestorFilter}
              onChange={e => setGestorFilter(e.target.value)}
              className="px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
            >
              <option value="">{lang === 'en' ? 'All gestors' : 'Todos los gestores'}</option>
              {uniqueGestors.map(g => <option key={g}>{g}</option>)}
            </select>
            <div className="flex-1 min-w-[200px] relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9c9a92] dark:text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={lang === 'en' ? 'Search by name or NIF...' : 'Buscar por nombre o NIF...'}
                className="w-full pl-8 pr-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.05] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Client' : 'Cliente'}</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">NIF</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Type' : 'Tipo'}</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">Gestor</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Status' : 'Estado'}</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Last activity' : 'Última actividad'}</th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((client) => (
                  <tr key={client.id} className="border-b border-black/[0.05] dark:border-gray-700 last:border-0 hover:bg-[#f5f4f0] dark:hover:bg-gray-800 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={client.avatar} alt={client.name} className="w-8 h-8 rounded-full flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{client.name}</p>
                          <p className="text-xs text-[#9c9a92] dark:text-gray-500">{client.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 font-mono">{client.nif}</td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: typeBg[client.type].bg, color: typeBg[client.type].color }}
                      >
                        {typeLabels[client.type]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{client.gestor}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={statusMap[client.status] as 'approved' | 'pending' | 'missing' | 'exists'} label={client.status === 'active' ? (lang === 'en' ? 'Active' : 'Activo') : client.status === 'pending' ? (lang === 'en' ? 'Pending' : 'Pendiente') : client.status === 'churned' ? (lang === 'en' ? 'Churned' : 'Baja') : 'Onboarding'} />
                    </td>
                    <td className="px-4 py-3 text-sm text-[#9c9a92] dark:text-gray-500">{client.lastActivity}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        <MoreHorizontal size={16} className="text-[#9c9a92] dark:text-gray-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-black/[0.05] dark:border-gray-700 flex items-center justify-between">
            <p className="text-xs text-[#9c9a92] dark:text-gray-500">{filtered.length} {lang === 'en' ? 'clients' : 'clientes'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
