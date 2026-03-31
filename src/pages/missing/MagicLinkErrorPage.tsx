import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { AlertCircle, Send, Edit2 } from 'lucide-react';

const MOCK_EMAIL = 'maria@empresa.es';

export const MagicLinkErrorPage = () => {
  const { lang } = useLang();
  const [email, setEmail] = useState(MOCK_EMAIL);
  const [editing, setEditing] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-[400px]">
        <BackLink />
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#FCEBEB] dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={24} className="text-[#A32D2D] dark:text-red-400" />
          </div>
          <h1 className="text-xl font-semibold text-[#1a1a18] dark:text-white mb-2">
            {lang === 'en' ? 'This link has expired' : 'Este enlace ha caducado'}
          </h1>
          <p className="text-sm text-[#6b6b66] dark:text-gray-400 mb-6">
            {lang === 'en'
              ? 'Magic links are single-use and expire after 15 minutes.'
              : 'Los enlaces de acceso expiran a los 15 minutos por seguridad. Solicita uno nuevo para continuar.'}
          </p>

          <div className="text-left mb-4">
            <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
              {lang === 'en' ? 'Email address' : 'Correo electrónico'}
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!editing}
                className="flex-1 px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white disabled:bg-[#f5f4f0] dark:disabled:bg-gray-700 disabled:text-[#6b6b66] focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => setEditing(!editing)}
                className="px-3 py-2 border border-black/[0.09] dark:border-gray-600 rounded-lg text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                aria-label={lang === 'en' ? 'Edit' : 'Editar'}
              >
                <Edit2 size={14} />
              </button>
            </div>
          </div>

          <button className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 flex items-center justify-center gap-2 transition-colors">
            <Send size={14} />
            {lang === 'en' ? 'Send a new link' : 'Enviar nuevo enlace'}
          </button>
        </div>
      </div>
    </div>
  );
};
