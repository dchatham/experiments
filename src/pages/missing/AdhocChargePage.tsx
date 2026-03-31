import { useState } from 'react';
import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { clients } from '../../lib/mock';
// @ts-ignore
import { Search, Plus, FileText, Clock } from 'lucide-react';

type RecentCharge = {
  client: string;
  description: string;
  amount: number;
  date: string;
};

const recentCharges: RecentCharge[] = [
  { client: 'María García López', description: 'Declaración de la Renta 2025', amount: 89, date: '10 mar 2026' },
  { client: 'Carlos Ruiz Sánchez', description: 'Recurso AEAT — Modelo 303', amount: 149, date: '5 mar 2026' },
  { client: 'Innovatech SL', description: 'Nóminas empleados extra enero', amount: 220, date: '1 mar 2026' },
];

const fmt = (n: number) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

export const AdhocChargePage = () => {
  const { lang } = useLang();
  const [searchClient, setSearchClient] = useState('');
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = clients.filter(c =>
    searchClient && c.name.toLowerCase().includes(searchClient.toLowerCase())
  );

  const client = clients.find(c => c.id === selectedClient);
  const amountNum = parseFloat(amount) || 0;
  const ivaAmt = amountNum * 0.21;
  const total = amountNum * 1.21;

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Create charge" titleEs="Crear cargo" />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
          {lang === 'en' ? 'Create ad-hoc charge' : 'Crear cargo puntual'}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          {lang === 'en' ? 'Invoice an additional service outside the monthly subscription.' : 'Factura un servicio adicional fuera de la suscripción mensual.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Form */}
          <div className="space-y-4">
            {/* Client search */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                {lang === 'en' ? 'Client' : 'Cliente'}
              </label>
              {selectedClient ? (
                <div className="flex items-center gap-2 p-2 bg-[#f5f4f0] dark:bg-gray-800 rounded-lg">
                  <img src={client?.avatar} alt={client?.name} className="w-7 h-7 rounded-full" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{client?.name}</span>
                  <button onClick={() => setSelectedClient(null)} className="ml-auto text-xs text-[#9c9a92] dark:text-gray-500 hover:text-[#A32D2D] dark:hover:text-red-400 transition-colors">
                    {lang === 'en' ? 'Change' : 'Cambiar'}
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9c9a92] dark:text-gray-500" />
                  <input
                    type="text"
                    value={searchClient}
                    onChange={e => setSearchClient(e.target.value)}
                    placeholder={lang === 'en' ? 'Search client by name...' : 'Buscar cliente por nombre...'}
                    className="w-full pl-8 pr-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {filtered.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-900 rounded-lg border border-black/[0.09] dark:border-gray-700 shadow-lg">
                      {filtered.map(c => (
                        <button
                          key={c.id}
                          onClick={() => { setSelectedClient(c.id); setSearchClient(''); }}
                          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#f5f4f0] dark:hover:bg-gray-800 text-left transition-colors"
                        >
                          <img src={c.avatar} alt={c.name} className="w-6 h-6 rounded-full" />
                          <span className="text-sm text-gray-900 dark:text-white">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Service details */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 space-y-3">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white">
                {lang === 'en' ? 'Service details' : 'Detalle del servicio'}
              </label>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {lang === 'en' ? 'Description' : 'Descripción'}
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder={lang === 'en' ? 'E.g.: Income tax return 2025' : 'Ej: Declaración Renta IRPF 2025'}
                  className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {lang === 'en' ? 'Amount (excl. VAT)' : 'Importe (sin IVA)'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9c9a92] dark:text-gray-500 text-sm">€</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full pl-7 pr-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {lang === 'en' ? 'Internal notes' : 'Notas internas'}
                </label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={2}
                  placeholder={lang === 'en' ? 'Notes visible only to gestors...' : 'Notas visibles solo para gestores...'}
                  className="w-full px-3 py-2 border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Preview + submit */}
          <div className="space-y-4">
            {/* Preview card */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText size={14} />
                {lang === 'en' ? 'Charge preview' : 'Vista previa del cargo'}
              </h3>
              {selectedClient && description && amountNum > 0 ? (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>{lang === 'en' ? 'Client' : 'Cliente'}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{client?.name}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>{lang === 'en' ? 'Concept' : 'Concepto'}</span>
                    <span className="font-medium text-gray-900 dark:text-white text-right max-w-[180px]">{description}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>{lang === 'en' ? 'Tax base' : 'Base imponible'}</span>
                    <span>{fmt(amountNum)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>{lang === 'en' ? 'VAT 21%' : 'IVA 21%'}</span>
                    <span>{fmt(ivaAmt)}</span>
                  </div>
                  <div className="border-t border-black/[0.09] dark:border-gray-700 pt-2 flex justify-between font-semibold text-gray-900 dark:text-white">
                    <span>{lang === 'en' ? 'Total to charge' : 'Total a cobrar'}</span>
                    <span>{fmt(total)}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#9c9a92] dark:text-gray-500 text-center py-4">
                  {lang === 'en' ? 'Complete the form to see the preview' : 'Completa el formulario para ver la vista previa'}
                </p>
              )}
            </div>

            <button
              disabled={!selectedClient || !description || !amountNum}
              className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
            >
              <Plus size={14} />
              {lang === 'en' ? 'Create and send charge' : 'Crear y enviar cargo'}
            </button>
          </div>
        </div>

        {/* Recent charges */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Clock size={14} className="text-gray-600 dark:text-gray-400" />
            {lang === 'en' ? 'Recent charges' : 'Cargos recientes'}
          </h3>
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
            {recentCharges.map((charge, i) => (
              <div key={i} className={`flex items-center justify-between px-4 py-3 ${i < recentCharges.length - 1 ? 'border-b border-black/[0.05] dark:border-gray-700' : ''}`}>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{charge.client}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{charge.description} · {charge.date}</p>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">{fmt(charge.amount * 1.21)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
