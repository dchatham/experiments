import { CheckCircle } from 'lucide-react';
import { useSoftOnboardingStore } from '../store';

interface Step05SuccessProps {
  onExplore: () => void;
}

export function Step05Success({ onExplore }: Step05SuccessProps) {
  const { language } = useSoftOnboardingStore();

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Subtitle */}
      <div className="flex flex-col gap-3">
        <h1 className="text-[30px] font-semibold leading-[38px] text-gray-900 dark:text-white">
          {language === 'es' ? '¡Todo listo!' : "You're all set !"}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-5">
          {language === 'es'
            ? 'Tu cuenta está completamente migrada y lista para usar. Hemos enviado un correo de confirmación a tu bandeja de entrada.'
            : "Your account is now fully migrated and ready to use. We've sent a confirmation email to your inbox for your records."}
        </p>
      </div>

      {/* Completion card */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-8 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.05)] flex flex-col items-center gap-5">
        {/* Success icon */}
        <div className="w-16 h-16 rounded-full bg-emerald-600 flex items-center justify-center shadow-[0px_4px_8px_0px_rgba(5,150,105,0.3)]">
          <CheckCircle size={32} className="text-white" strokeWidth={2.5} />
        </div>

        {/* Card text */}
        <div className="flex flex-col items-center gap-2 text-center max-w-[320px]">
          <p className="text-lg font-semibold text-gray-900 dark:text-white leading-7">
            {language === 'es' ? 'Onboarding completado' : 'Onboarding completed'}
          </p>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-6">
            {language === 'es'
              ? 'Gracias por seguir con nosotros. No podemos esperar a que veas las novedades.'
              : "Thank you for staying with us. We can't wait for you to see what's new."}
          </p>
        </div>

        {/* CTA */}
        <button
          onClick={onExplore}
          className="px-5 py-2.5 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
        >
          {language === 'es' ? 'Empezar a explorar la plataforma' : 'Start exploring the platform'}
        </button>
      </div>
    </div>
  );
}
