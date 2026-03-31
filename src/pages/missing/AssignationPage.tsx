import { useState } from 'react';
import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { gestors } from '../../lib/mock';
// @ts-ignore
import { RefreshCw, Settings, Users, ChevronRight } from 'lucide-react';

export const AssignationPage = () => {
  const { lang } = useLang();
  const [roundRobin, setRoundRobin] = useState(true);
  const [maxCapacity, setMaxCapacity] = useState('30');
  const [selectedGestor, setSelectedGestor] = useState('');
  const [targetGestor, setTargetGestor] = useState('');

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Client assignment" titleEs="Asignación de clientes" />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
          {lang === 'en' ? 'Client assignment' : 'Asignación de clientes'}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          {lang === 'en' ? 'Configure automatic rules and manual gestor assignments.' : 'Configura las reglas automáticas y asignaciones manuales de gestores.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Automatic rules */}
          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 mb-4">
              <div className="flex items-center gap-2 mb-4">
                <Settings size={16} className="text-gray-600 dark:text-gray-400" />
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{lang === 'en' ? 'Automatic rules' : 'Reglas automáticas'}</h3>
              </div>

              {/* Round robin toggle */}
              <div className="flex items-center justify-between py-3 border-b border-black/[0.05] dark:border-gray-700">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{lang === 'en' ? 'Automatic round-robin' : 'Round-robin automático'}</p>
                  <p className="text-xs text-[#9c9a92] dark:text-gray-500">{lang === 'en' ? 'Distributes new clients evenly' : 'Distribuye nuevos clientes equitativamente'}</p>
                </div>
                <button
                  onClick={() => setRoundRobin(!roundRobin)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${roundRobin ? 'bg-[#1a1a18] dark:bg-white' : 'bg-gray-200 dark:bg-gray-600'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white dark:bg-gray-900 shadow transition-transform ${roundRobin ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Capacity */}
              <div className="py-3 border-b border-black/[0.05] dark:border-gray-700">
                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                  {lang === 'en' ? 'Maximum capacity per gestor' : 'Capacidad máxima por gestor'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={maxCapacity}
                    onChange={e => setMaxCapacity(e.target.value)}
                    className="w-20 px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">{lang === 'en' ? 'clients / gestor' : 'clientes / gestor'}</span>
                </div>
              </div>

              {/* Entity routing */}
              <div className="pt-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">{lang === 'en' ? 'Routing by entity type' : 'Routing por tipo de entidad'}</p>
                <div className="space-y-2">
                  {[
                    { type: 'Autónomos y Particulares', gestor: 'Ana Martínez' },
                    { type: 'SL / SA', gestor: 'Laura Vidal' },
                    { type: 'Sin preferencia', gestor: 'Pedro Gómez' },
                  ].map((rule, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">{rule.type}</span>
                      <span className="font-medium text-gray-900 dark:text-white">{rule.gestor}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Manual reassignment */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <div className="flex items-center gap-2 mb-4">
                <RefreshCw size={16} className="text-gray-600 dark:text-gray-400" />
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{lang === 'en' ? 'Manual reassignment' : 'Reasignación manual'}</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{lang === 'en' ? 'Source gestor' : 'Gestor origen'}</label>
                  <select
                    value={selectedGestor}
                    onChange={e => setSelectedGestor(e.target.value)}
                    className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="">{lang === 'en' ? 'Select gestor...' : 'Seleccionar gestor...'}</option>
                    {gestors.map(g => <option key={g.id} value={g.name}>{g.name}</option>)}
                  </select>
                </div>
                <div className="flex items-center justify-center">
                  <ChevronRight size={16} className="text-[#9c9a92] dark:text-gray-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{lang === 'en' ? 'Target gestor' : 'Gestor destino'}</label>
                  <select
                    value={targetGestor}
                    onChange={e => setTargetGestor(e.target.value)}
                    className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="">{lang === 'en' ? 'Select gestor...' : 'Seleccionar gestor...'}</option>
                    {gestors.map(g => <option key={g.id} value={g.name}>{g.name}</option>)}
                  </select>
                </div>
                <button
                  disabled={!selectedGestor || !targetGestor || selectedGestor === targetGestor}
                  className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                >
                  {lang === 'en' ? 'Reassign all clients' : 'Reasignar todos los clientes'}
                </button>
              </div>
            </div>
          </div>

          {/* Gestor load table */}
          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-black/[0.09] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800 flex items-center gap-2">
                <Users size={14} className="text-gray-600 dark:text-gray-400" />
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">{lang === 'en' ? 'Gestor workload' : 'Carga de gestores'}</span>
              </div>
              {gestors.map((gestor, i) => {
                const pct = Math.round((gestor.clients / gestor.capacity) * 100);
                const barColor = pct > 90 ? '#A32D2D' : pct > 70 ? '#BA7517' : '#3B6D11';
                return (
                  <div key={gestor.id} className={`p-4 ${i < gestors.length - 1 ? 'border-b border-black/[0.05] dark:border-gray-700' : ''}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <img src={gestor.avatar} alt={gestor.name} className="w-8 h-8 rounded-full" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{gestor.name}</p>
                        <p className="text-xs text-[#9c9a92] dark:text-gray-500">{gestor.specialties.join(' · ')}</p>
                      </div>
                      <span className="text-sm font-bold" style={{ color: barColor }}>{gestor.clients}/{gestor.capacity}</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: barColor }}
                      />
                    </div>
                    <p className="text-xs text-[#9c9a92] dark:text-gray-500 mt-1">{pct}% {lang === 'en' ? 'capacity' : 'de capacidad'}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
