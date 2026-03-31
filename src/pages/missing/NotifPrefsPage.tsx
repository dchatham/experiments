import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { MessageCircle, Mail, BellOff, Check, Edit2, Info } from 'lucide-react';

type Channel = 'whatsapp' | 'email' | 'off';

type NotifRow = {
  id: string;
  labelEn: string;
  labelEs: string;
  descEn: string;
  descEs: string;
};

const notifTypes: NotifRow[] = [
  { id: 'tax_deadline', labelEn: 'Tax deadlines', labelEs: 'Plazos fiscales', descEn: 'Reminders before form due dates', descEs: 'Recordatorios antes de vencimientos de modelos' },
  { id: 'doc_request', labelEn: 'Document requests', labelEs: 'Solicitud de documentos', descEn: 'When your gestor needs an invoice or other doc', descEs: 'Cuando tu gestor necesita una factura u otro doc' },
  { id: 'doc_approved', labelEn: 'Document approved', labelEs: 'Documento aprobado', descEn: 'Confirmation when a doc is validated correctly', descEs: 'Confirmación cuando un doc se valida correctamente' },
  { id: 'payment', labelEn: 'Payments & billing', labelEs: 'Pagos y facturación', descEn: 'Charges, invoices and failed payment alerts', descEs: 'Cargos, facturas y alertas de pago fallido' },
  { id: 'gestor_msg', labelEn: 'Gestor messages', labelEs: 'Mensajes de tu gestor', descEn: 'Direct communications from your tax advisor', descEs: 'Comunicaciones directas de tu asesor fiscal' },
  { id: 'grants', labelEn: 'Grants & subsidies', labelEs: 'Subvenciones y ayudas', descEn: 'New relevant grants detected', descEs: 'Nuevas subvenciones relevantes detectadas' },
];

export const NotifPrefsPage = () => {
  const { lang } = useLang();
  const [prefs, setPrefs] = useState<Record<string, Channel>>({
    tax_deadline: 'whatsapp',
    doc_request: 'whatsapp',
    doc_approved: 'email',
    payment: 'whatsapp',
    gestor_msg: 'whatsapp',
    grants: 'email',
  });
  const [saved, setSaved] = useState(false);

  const toggle = (id: string, channel: Channel) => {
    setPrefs(prev => ({ ...prev, [id]: channel }));
    setSaved(false);
  };

  const handleSave = () => setSaved(true);

  const ChannelBtn = ({ id, channel, icon: Icon, label }: { id: string; channel: Channel; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => toggle(id, channel)}
      className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-xs font-medium transition-colors ${prefs[id] === channel ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 border-[#1a1a18] dark:border-white' : 'border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
      title={label}
    >
      <Icon size={14} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <BackLink />
        <h1 className="text-2xl font-semibold text-[#1a1a18] dark:text-white mb-1">
          {lang === 'en' ? 'Notification Preferences' : 'Preferencias de notificaciones'}
        </h1>
        <p className="text-sm text-[#6b6b66] dark:text-gray-400 mb-6">
          {lang === 'en' ? 'Choose how you want to receive each type of alert.' : 'Elige cómo quieres recibir cada tipo de aviso.'}
        </p>

        <div className="flex flex-col md:flex-row md:gap-6 md:items-start">
          {/* Left: main preferences */}
          <div className="flex-1 min-w-0">
            {/* WhatsApp verification row */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4 mb-4 flex items-center gap-3">
              <MessageCircle size={18} className="text-green-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-[#1a1a18] dark:text-white">
                  {lang === 'en' ? 'WhatsApp verified' : 'WhatsApp verificado'}
                </p>
                <p className="text-xs text-[#6b6b66] dark:text-gray-400">+34 612 345 678</p>
              </div>
              <button className="px-3 py-1.5 rounded-lg border border-black/[0.09] dark:border-gray-600 text-xs font-medium text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-1 transition-colors">
                <Edit2 size={11} /> {lang === 'en' ? 'Change' : 'Cambiar'}
              </button>
            </div>

            {/* Notification rows */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden mb-4">
              {/* Header */}
              <div className="grid grid-cols-[1fr_auto] items-center px-4 py-3 border-b border-black/[0.09] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
                <span className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide">
                  {lang === 'en' ? 'Notification type' : 'Tipo de notificación'}
                </span>
                <div className="flex gap-2">
                  <span className="w-16 text-center text-xs text-[#6b6b66] dark:text-gray-400">WhatsApp</span>
                  <span className="w-16 text-center text-xs text-[#6b6b66] dark:text-gray-400">Email</span>
                  <span className="w-16 text-center text-xs text-[#6b6b66] dark:text-gray-400">Off</span>
                </div>
              </div>

              {notifTypes.map((notif, i) => (
                <div key={notif.id} className={`grid grid-cols-[1fr_auto] items-center px-4 py-3 ${i < notifTypes.length - 1 ? 'border-b border-black/[0.05] dark:border-gray-700' : ''}`}>
                  <div>
                    <p className="text-sm font-medium text-[#1a1a18] dark:text-white">{lang === 'en' ? notif.labelEn : notif.labelEs}</p>
                    <p className="text-xs text-[#9c9a92] dark:text-gray-500">{lang === 'en' ? notif.descEn : notif.descEs}</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-16 flex justify-center">
                      <ChannelBtn id={notif.id} channel="whatsapp" icon={MessageCircle} label="WA" />
                    </div>
                    <div className="w-16 flex justify-center">
                      <ChannelBtn id={notif.id} channel="email" icon={Mail} label="Email" />
                    </div>
                    <div className="w-16 flex justify-center">
                      <ChannelBtn id={notif.id} channel="off" icon={BellOff} label="Off" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleSave}
                className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center gap-2 transition-colors"
              >
                {saved ? <><Check size={14} /> {lang === 'en' ? 'Saved' : 'Guardado'}</> : (lang === 'en' ? 'Save preferences' : 'Guardar preferencias')}
              </button>
            </div>
          </div>

          {/* Right sidebar: tips */}
          <div className="hidden md:block md:w-60 flex-shrink-0">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Info size={14} className="text-[#6b6b66] dark:text-gray-400" />
                <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide">
                  {lang === 'en' ? 'Tips' : 'Consejos'}
                </p>
              </div>
              <ul className="space-y-3 text-xs text-[#6b6b66] dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <MessageCircle size={12} className="text-green-500 flex-shrink-0 mt-0.5" />
                  <span>{lang === 'en' ? 'WhatsApp alerts arrive instantly — best for deadlines.' : 'WhatsApp llega al instante — ideal para plazos.'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Mail size={12} className="text-[#185FA5] dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>{lang === 'en' ? 'Email is better for documents you want to archive.' : 'Email es mejor para documentos que quieres archivar.'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <BellOff size={12} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0 mt-0.5" />
                  <span>{lang === 'en' ? 'Off means you can still check these in the app.' : 'Off significa que puedes verlos en la app igualmente.'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
