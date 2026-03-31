import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';

const MOCK_EMAIL = 'maria@empresa.es';

export const MagicLinkPage = () => {
  const { lang } = useLang();

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-[520px]">
        <BackLink />
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-8 text-center">
          <div className="text-5xl mb-4">📬</div>
          <h1 className="text-2xl font-semibold text-[#1a1a18] dark:text-white mb-2">
            {lang === 'en' ? 'Check your email' : 'Revisa tu correo'}
          </h1>
          <p className="text-[#6b6b66] dark:text-gray-400 text-sm mb-1">
            {lang === 'en' ? 'We sent an access link to:' : 'Hemos enviado un enlace de acceso a:'}
          </p>
          <p className="font-semibold text-[#1a1a18] dark:text-white text-sm mb-6">
            {MOCK_EMAIL}
          </p>

          <div className="bg-[#f5f4f0] dark:bg-gray-800 rounded-lg p-4 text-left mb-6">
            <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide mb-3">
              {lang === 'en' ? 'How to access' : 'Cómo acceder'}
            </p>
            <ol className="space-y-2">
              {(lang === 'en' ? [
                'Open the Candosa email in your inbox.',
                'Click the "Access Candosa" button.',
                'You will be automatically redirected to your account.',
              ] : [
                'Abre el correo de Candosa en tu bandeja de entrada.',
                'Haz clic en el botón "Acceder a Candosa".',
                'Serás redirigido automáticamente a tu cuenta.',
              ]).map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#1a1a18] dark:text-gray-300">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#1a1a18] dark:bg-gray-600 text-white text-xs flex items-center justify-center font-medium">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <p className="text-xs text-[#9c9a92] dark:text-gray-500 mb-6">
            {lang === 'en'
              ? <>Link expires in <strong>15 minutes</strong>.</>
              : <>El enlace expira en <strong>15 minutos</strong>.</>}
          </p>

          <div className="flex flex-col gap-2 mb-6">
            <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
              <RefreshCw size={14} />
              {lang === 'en' ? 'Resend link' : 'Reenviar enlace'}
            </button>
            <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium text-[#6b6b66] dark:text-gray-400 hover:text-[#1a1a18] dark:hover:text-white flex items-center justify-center gap-2 transition-colors">
              <ArrowLeft size={14} />
              {lang === 'en' ? 'Use a different email' : 'Usar otro correo'}
            </button>
          </div>

          <div className="flex items-start gap-2 bg-[#FAEEDA] dark:bg-amber-900/30 border border-[#BA7517]/30 dark:border-amber-700 rounded-lg p-3 text-left">
            <AlertTriangle size={15} className="text-[#BA7517] flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#BA7517] dark:text-amber-400">
              {lang === 'en'
                ? <>Can{"'"}t find it? Check spam or <span className="underline cursor-pointer">contact support</span>.</>
                : <>¿No lo encuentras? Revisa tu carpeta de spam o{' '}<span className="underline cursor-pointer">contacta con soporte</span>.</>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
