import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { Bell, ExternalLink, Download, ChevronRight, Archive } from 'lucide-react';

type GovNotif = {
  id: string;
  title: string;
  source: string;
  date: string;
  unread: boolean;
  body: string;
  type: 'requerimiento' | 'propuesta' | 'notificacion' | 'acuerdo';
};

const notifications: GovNotif[] = [
  {
    id: 'n1',
    title: 'Requerimiento de información — Modelo 303 4T2025',
    source: 'AEAT',
    date: '14 mar 2026',
    unread: true,
    type: 'requerimiento',
    body: 'La Agencia Estatal de Administración Tributaria solicita información adicional sobre las declaraciones del IVA correspondientes al 4T 2025. Se requiere aportar las facturas de los proveedores identificados en la línea 10 del modelo presentado, así como una justificación de las cuotas compensadas del período anterior.',
  },
  {
    id: 'n2',
    title: 'Propuesta de liquidación — Ejercicio 2024',
    source: 'DEHú',
    date: '10 mar 2026',
    unread: true,
    type: 'propuesta',
    body: 'Se notifica propuesta de liquidación provisional del IRPF del ejercicio 2024 por importe de 1.234,56 €. Dispone de 15 días hábiles para presentar alegaciones o aceptar la propuesta.',
  },
  {
    id: 'n3',
    title: 'Acuse de recibo — Modelo 130 Q4 2025',
    source: 'AEAT',
    date: '3 mar 2026',
    unread: false,
    type: 'acuerdo',
    body: 'Se confirma la correcta recepción y procesamiento del Modelo 130 del cuarto trimestre del ejercicio 2025, presentado con fecha 29 de enero de 2026. El número de justificante de presentación es 9900123456789.',
  },
];

const sourceColors: Record<string, { bg: string; text: string }> = {
  'AEAT': { bg: '#E6F1FB', text: '#185FA5' },
  'DEHú': { bg: '#FAEEDA', text: '#BA7517' },
};

export const GovNotifsPage = () => {
  const { lang } = useLang();
  const [selected, setSelected] = useState<GovNotif>(notifications[0]);

  const typeLabels: Record<string, string> = {
    requerimiento: lang === 'en' ? 'Request' : 'Requerimiento',
    propuesta: lang === 'en' ? 'Proposal' : 'Propuesta',
    notificacion: lang === 'en' ? 'Notification' : 'Notificación',
    acuerdo: lang === 'en' ? 'Acknowledgement' : 'Acuse de recibo',
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <BackLink />
        <h1 className="text-2xl font-semibold text-[#1a1a18] dark:text-white mb-6">
          {lang === 'en' ? 'Government Notifications' : 'Notificaciones de organismos'}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-4">
          {/* Sidebar list */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-black/[0.09] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
              <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide">
                {notifications.length} {lang === 'en' ? 'notifications' : 'notificaciones'}
              </p>
            </div>
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => setSelected(n)}
                className={`w-full text-left p-4 border-b border-black/[0.05] dark:border-gray-700 last:border-0 hover:bg-[#f5f4f0] dark:hover:bg-gray-800 transition-colors ${selected.id === n.id ? 'bg-[#f5f4f0] dark:bg-gray-800' : ''}`}
              >
                <div className="flex items-start gap-2">
                  {n.unread && <div className="w-2 h-2 rounded-full bg-[#185FA5] dark:bg-blue-400 mt-1.5 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm truncate ${n.unread ? 'font-semibold text-[#1a1a18] dark:text-white' : 'text-[#6b6b66] dark:text-gray-400'}`}>
                      {n.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="text-xs px-1.5 py-0.5 rounded font-medium"
                        style={{ backgroundColor: sourceColors[n.source]?.bg, color: sourceColors[n.source]?.text }}
                      >
                        {n.source}
                      </span>
                      <span className="text-xs text-[#9c9a92] dark:text-gray-500">{n.date}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Detail panel */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="text-xs px-2 py-0.5 rounded font-medium"
                    style={{ backgroundColor: sourceColors[selected.source]?.bg, color: sourceColors[selected.source]?.text }}
                  >
                    {selected.source}
                  </span>
                  <span className="text-xs text-[#9c9a92] dark:text-gray-500">{typeLabels[selected.type]}</span>
                  <span className="text-xs text-[#9c9a92] dark:text-gray-500">· {selected.date}</span>
                </div>
                <h2 className="text-lg font-semibold text-[#1a1a18] dark:text-white">{selected.title}</h2>
              </div>
            </div>

            <div className="text-sm text-[#6b6b66] dark:text-gray-400 leading-relaxed mb-8 p-4 bg-[#f5f4f0] dark:bg-gray-800 rounded-lg">
              {selected.body}
            </div>

            <div className="flex flex-wrap gap-3">
              <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center gap-2 transition-colors">
                <ExternalLink size={14} />
                {lang === 'en' ? 'View on DEHú / AEAT' : 'Ver en DEHú / Sede AEAT'}
              </button>
              <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors">
                <Download size={14} />
                {lang === 'en' ? 'Download PDF' : 'Descargar PDF'}
              </button>
              <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors">
                <Archive size={14} />
                {lang === 'en' ? 'Archive' : 'Archivar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
