import { useNavigate } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { Check, Clock, MessageCircle, ArrowRight } from 'lucide-react';

const progressSteps = [
  { labelEn: 'Account created',   labelEs: 'Cuenta creada',        detailEn: 'Verification complete',             detailEs: 'Verificación completada',             done: true  },
  { labelEn: 'Payment confirmed', labelEs: 'Pago confirmado',       detailEn: 'Subscription active',               detailEs: 'Suscripción activa',                  done: true  },
  { labelEn: 'Gestor assigned',   labelEs: 'Gestor asignado',       detailEn: 'Ana Martínez will contact you soon', detailEs: 'Ana Martínez te contactará pronto',   active: true },
  { labelEn: 'First tax review',  labelEs: 'Primera revisión fiscal', detailEn: 'Will take place in the next 3 days', detailEs: 'Se realizará en los próximos 3 días', done: false },
];

export const OnboardingDonePage = () => {
  const { lang } = useLang();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <BackLink />

        <div className="flex flex-col md:flex-row md:gap-8 md:items-start">
          {/* Left: welcome + gestor */}
          <div className="flex-1 min-w-0 mb-6 md:mb-0">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-8">
              <div className="text-center mb-6">
                <div className="text-5xl mb-4">🎉</div>
                <h1 className="text-2xl font-semibold text-[#1a1a18] dark:text-white mb-2">
                  {lang === 'en' ? 'Welcome to Candosa, María!' : '¡Bienvenida a Candosa, María!'}
                </h1>
                <p className="text-sm text-[#6b6b66] dark:text-gray-400">
                  {lang === 'en'
                    ? 'Your account is active. We have already assigned a gestor to your profile.'
                    : 'Tu cuenta está activa. Ya hemos asignado una gestora a tu perfil.'}
                </p>
              </div>

              {/* Gestor card */}
              <div className="bg-[#f5f4f0] dark:bg-gray-800 rounded-lg p-4 flex items-center gap-3 mb-6">
                <img src="https://i.pravatar.cc/40?img=9" alt="Gestor" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#1a1a18] dark:text-white">Ana Martínez García</p>
                  <p className="text-xs text-[#6b6b66] dark:text-gray-400">
                    {lang === 'en' ? 'Your assigned gestor · Available Mon–Fri 9–18h' : 'Tu gestora fiscal · Disponible L–V 9–18h'}
                  </p>
                </div>
                <div className="w-2 h-2 rounded-full bg-[#3B6D11] dark:bg-green-400" />
              </div>

              {/* WhatsApp hint */}
              <div className="flex items-center gap-2 justify-center text-xs text-[#9c9a92] dark:text-gray-500">
                <MessageCircle size={13} />
                <span>
                  {lang === 'en'
                    ? 'Your gestor will message you on WhatsApp within a few hours.'
                    : 'También puedes chatear con Ana por WhatsApp en cualquier momento.'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: progress + CTAs */}
          <div className="md:w-72 flex-shrink-0 space-y-4">
            {/* Progress */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <p className="text-xs font-semibold text-[#6b6b66] dark:text-gray-400 uppercase tracking-wide mb-3">
                {lang === 'en' ? 'Your setup' : 'Tu configuración'}
              </p>
              <div className="space-y-3">
                {progressSteps.map((step, i) => (
                  <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${step.done ? 'bg-[#EAF3DE] dark:bg-green-900/20 border-[#3B6D11]/20 dark:border-green-700' : step.active ? 'bg-[#E6F1FB] dark:bg-blue-900/20 border-[#185FA5]/20 dark:border-blue-700' : 'bg-[#f5f4f0] dark:bg-gray-800 border-black/[0.09] dark:border-gray-700'}`}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${step.done ? 'bg-[#3B6D11] dark:bg-green-600' : step.active ? 'bg-[#185FA5] dark:bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'}`}>
                      {step.done ? <Check size={11} className="text-white" /> : step.active ? <Clock size={11} className="text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />}
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${step.done ? 'text-[#3B6D11] dark:text-green-400' : step.active ? 'text-[#185FA5] dark:text-blue-300' : 'text-[#9c9a92] dark:text-gray-500'}`}>
                        {lang === 'en' ? step.labelEn : step.labelEs}
                      </p>
                      <p className="text-xs text-[#6b6b66] dark:text-gray-400">
                        {lang === 'en' ? step.detailEn : step.detailEs}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-2">
              <button
                onClick={() => navigate('/doc-upload')}
                className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors">
                {lang === 'en' ? 'Upload your invoices' : 'Subir mis facturas'}
                <ArrowRight size={14} />
              </button>
              <button
                onClick={() => navigate('/customer-dashboard')}
                className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-[#1a1a18] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors">
                {lang === 'en' ? 'Go to dashboard' : 'Ver mi dashboard'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
