import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { AlertCircle, CreditCard, RefreshCw, Edit2, Shield } from 'lucide-react';

export const FailedPaymentClientPage = () => {
  const { lang } = useLang();
  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <BackLink />

        {/* Red banner */}
        <div className="flex items-start gap-3 bg-[#FCEBEB] dark:bg-red-900/20 border border-[#A32D2D]/30 dark:border-red-700 rounded-xl p-4 mb-6">
          <AlertCircle size={18} className="text-[#A32D2D] dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#A32D2D] dark:text-red-400">
              {lang === 'en' ? 'Your March payment has failed' : 'Tu pago de marzo ha fallado'}
            </p>
            <p className="text-xs text-[#A32D2D]/80 dark:text-red-500 mt-0.5">
              {lang === 'en'
                ? 'We were unable to charge your monthly subscription fee. Update your payment method to avoid service interruptions.'
                : 'No hemos podido cobrar la cuota mensual de tu suscripción. Actualiza tu método de pago para evitar interrupciones en el servicio.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:gap-6 md:items-start">
          {/* Left: charge details */}
          <div className="flex-1 min-w-0 mb-6 md:mb-0">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-4">
                {lang === 'en' ? 'Failed charge details' : 'Detalle del cargo fallido'}
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#6b6b66] dark:text-gray-400">{lang === 'en' ? 'Concept' : 'Concepto'}</span>
                  <span className="text-[#1a1a18] dark:text-white font-medium">
                    {lang === 'en' ? 'Self-employed Plan — March 2026' : 'Plan Autónomo — Marzo 2026'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6b6b66] dark:text-gray-400">{lang === 'en' ? 'Amount' : 'Importe'}</span>
                  <span className="text-[#1a1a18] dark:text-white font-bold">€29,00</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6b6b66] dark:text-gray-400">{lang === 'en' ? 'Attempt date' : 'Fecha de intento'}</span>
                  <span className="text-[#1a1a18] dark:text-white">1 mar 2026</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6b6b66] dark:text-gray-400">{lang === 'en' ? 'Error reason' : 'Motivo del error'}</span>
                  <span className="text-[#A32D2D] dark:text-red-400 font-medium">
                    {lang === 'en' ? 'Insufficient funds' : 'Fondos insuficientes'}
                  </span>
                </div>

                <div className="border-t border-black/[0.09] dark:border-gray-700 pt-3">
                  <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 mb-2 uppercase tracking-wide">
                    {lang === 'en' ? 'Card on file' : 'Tarjeta en archivo'}
                  </p>
                  <div className="flex items-center gap-3 p-3 bg-[#f5f4f0] dark:bg-gray-800 rounded-lg">
                    <CreditCard size={18} className="text-[#9c9a92] dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-[#1a1a18] dark:text-white">VISA •••• 3456</p>
                      <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                        {lang === 'en' ? 'Expires 09/2027 · María García' : 'Caduca 09/2027 · María García'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: actions + info */}
          <div className="md:w-64 flex-shrink-0 space-y-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-3">
                {lang === 'en' ? 'Resolve now' : 'Resolver ahora'}
              </h3>
              <div className="flex flex-col gap-2">
                <button className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors">
                  <Edit2 size={14} />
                  {lang === 'en' ? 'Update payment method' : 'Actualizar método de pago'}
                </button>
                <button className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors">
                  <RefreshCw size={14} />
                  {lang === 'en' ? 'Retry with current card' : 'Reintentar con tarjeta actual'}
                </button>
              </div>
            </div>

            <div className="bg-[#f5f4f0] dark:bg-gray-800 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield size={14} className="text-[#9c9a92] dark:text-gray-500" />
                <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400">
                  {lang === 'en' ? 'What happens next?' : '¿Qué ocurre ahora?'}
                </p>
              </div>
              <ul className="text-xs text-[#6b6b66] dark:text-gray-400 space-y-1.5">
                <li>{lang === 'en' ? '· We retry automatically in 3 days' : '· Reintentamos en 3 días automáticamente'}</li>
                <li>{lang === 'en' ? '· Your gestor stays assigned' : '· Tu gestor sigue asignado'}</li>
                <li>{lang === 'en' ? '· Service pauses after 2 failed attempts' : '· Servicio se pausa tras 2 reintentos fallidos'}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
