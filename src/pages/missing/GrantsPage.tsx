import { useState } from 'react';
import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { grants, clients } from '../../lib/mock';
// @ts-ignore
import { Star, Send, ChevronRight, ExternalLink } from 'lucide-react';

const relevanceColors: Record<string, { bg: string; color: string }> = {
  alta: { bg: '#EAF3DE', color: '#3B6D11' },
  media: { bg: '#FAEEDA', color: '#BA7517' },
  baja: { bg: '#f5f4f0', color: '#6b6b66' },
};

const statusColors: Record<string, { bg: string; color: string }> = {
  nueva: { bg: '#E6F1FB', color: '#185FA5' },
  revisada: { bg: '#FAEEDA', color: '#BA7517' },
  enviada: { bg: '#EAF3DE', color: '#3B6D11' },
  descartada: { bg: '#f5f4f0', color: '#6b6b66' },
};

export const GrantsPage = () => {
  const { lang } = useLang();
  const [selected, setSelected] = useState(grants[0]);
  const [sentTo, setSentTo] = useState<string[]>([]);

  const newCount = grants.filter(g => g.status === 'nueva').length;

  const eligibleClients = clients.filter(c => c.type !== 'sl').slice(0, 4);

  const toggleSend = (id: string) => {
    setSentTo(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Grants & subsidies" titleEs="Subvenciones y ayudas" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {lang === 'en' ? 'Identified grants' : 'Subvenciones identificadas'}
          </h1>
          {newCount > 0 && (
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E6F1FB] dark:bg-blue-900/30 text-[#185FA5] dark:text-blue-400 text-xs font-bold">
              {newCount}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-4">
          {/* Grant list */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-black/[0.09] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                {grants.length} {lang === 'en' ? 'grants' : 'subvenciones'}
              </p>
            </div>
            {grants.map(grant => (
              <button
                key={grant.id}
                onClick={() => setSelected(grant)}
                className={`w-full text-left p-4 border-b border-black/[0.05] dark:border-gray-700 last:border-0 hover:bg-[#f5f4f0] dark:hover:bg-gray-800 transition-colors ${selected.id === grant.id ? 'bg-[#f5f4f0] dark:bg-gray-800' : ''}`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2">{grant.title}</p>
                  {grant.status === 'nueva' && (
                    <div className="w-2 h-2 rounded-full bg-[#185FA5] dark:bg-blue-400 flex-shrink-0 mt-1" />
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className="text-xs px-1.5 py-0.5 rounded font-medium"
                    style={{ backgroundColor: relevanceColors[grant.relevance].bg, color: relevanceColors[grant.relevance].color }}
                  >
                    {lang === 'en' ? 'Relevance' : 'Relevancia'} {grant.relevance}
                  </span>
                  <span className="text-xs text-[#9c9a92] dark:text-gray-500">{grant.date}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Detail */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: relevanceColors[selected.relevance].bg, color: relevanceColors[selected.relevance].color }}
                  >
                    {lang === 'en' ? 'Relevance' : 'Relevancia'} {selected.relevance}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: statusColors[selected.status].bg, color: statusColors[selected.status].color }}
                  >
                    {selected.status === 'nueva' ? (lang === 'en' ? 'New' : 'Nueva')
                      : selected.status === 'revisada' ? (lang === 'en' ? 'Reviewed' : 'Revisada')
                      : selected.status === 'enviada' ? (lang === 'en' ? 'Sent' : 'Enviada')
                      : (lang === 'en' ? 'Discarded' : 'Descartada')}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{selected.title}</h2>
                <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                  {selected.source} · {lang === 'en' ? 'Detected' : 'Detectada'} {selected.date}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-[#f5f4f0] dark:bg-gray-800 rounded-lg p-3">
                <p className="text-xs text-gray-600 dark:text-gray-400">{lang === 'en' ? 'Maximum amount' : 'Importe máximo'}</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{selected.amount}</p>
              </div>
              <div className="bg-[#f5f4f0] dark:bg-gray-800 rounded-lg p-3">
                <p className="text-xs text-gray-600 dark:text-gray-400">{lang === 'en' ? 'Application deadline' : 'Plazo de solicitud'}</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{selected.deadline}</p>
              </div>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5 leading-relaxed">{selected.description}</p>

            {/* Eligible clients */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                {lang === 'en' ? 'Potentially eligible clients' : 'Clientes potencialmente elegibles'}
              </p>
              <div className="space-y-2">
                {eligibleClients.map(client => (
                  <div key={client.id} className="flex items-center justify-between py-2 border-b border-black/[0.05] dark:border-gray-700 last:border-0">
                    <div className="flex items-center gap-2">
                      <img src={client.avatar} alt={client.name} className="w-7 h-7 rounded-full" />
                      <span className="text-sm text-gray-900 dark:text-white">{client.name}</span>
                    </div>
                    <button
                      onClick={() => toggleSend(client.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${sentTo.includes(client.id) ? 'bg-[#EAF3DE] dark:bg-green-900/20 text-[#3B6D11] dark:text-green-400' : 'border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                    >
                      {sentTo.includes(client.id) ? (lang === 'en' ? '✓ Sent' : '✓ Enviado') : (lang === 'en' ? 'Notify' : 'Notificar')}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors">
                <Send size={14} />
                {lang === 'en' ? 'Send to all eligible' : 'Enviar a todos los elegibles'}
              </button>
              <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors">
                <ExternalLink size={14} />
                {lang === 'en' ? 'View grant call' : 'Ver convocatoria'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
