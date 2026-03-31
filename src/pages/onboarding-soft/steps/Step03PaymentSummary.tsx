import { HelpCircle } from 'lucide-react';
import { useSoftOnboardingStore } from '../store';

interface Step03PaymentSummaryProps {
  onContinue: () => void;
}

export function Step03PaymentSummary({ onContinue }: Step03PaymentSummaryProps) {
  const { language, nextPaymentDate } = useSoftOnboardingStore();

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Subtitle */}
      <div className="flex flex-col gap-3">
        <h1 className="text-[30px] font-semibold leading-[38px] text-gray-900 dark:text-white">
          {language === 'es'
            ? 'Mantén tu servicio funcionando con Stripe'
            : 'Keep your service running smoothly with Stripe'}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-5">
          {language === 'es'
            ? 'Para garantizar una transición perfecta, te pediremos que añadas de forma segura tus datos de pago en la siguiente pantalla. Pero no te preocupes, no se te cobrará nada hoy.'
            : "To ensure your transition is seamless, we will ask you to securely add your payment details in the next screen. But don't worry, you wont be charge anything today."}
        </p>
      </div>

      {/* Help card */}
      <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl p-5 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] flex gap-4 items-start">
        <div className="shrink-0 mt-0.5">
          <HelpCircle size={20} className="text-gray-400 dark:text-gray-500" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
            {language === 'es' ? '¿Qué significa esto?' : 'What does it mean ?'}
          </p>
          <ul className="flex flex-col gap-1.5 list-disc list-inside">
            <li className="text-sm text-gray-600 dark:text-gray-300">
              {language === 'es'
                ? 'No se te cobrará nada hoy.'
                : 'Nothing will be charged today.'}
            </li>
            <li className="text-sm text-gray-600 dark:text-gray-300">
              {language === 'es'
                ? `Tu próximo pago programado es el ${nextPaymentDate}.`
                : `Your next scheduled payment is ${nextPaymentDate}.`}
            </li>
            <li className="text-sm text-gray-600 dark:text-gray-300">
              {language === 'es'
                ? 'Puedes cambiar o eliminar tu tarjeta en cualquier momento desde la configuración.'
                : 'You can change or remove your card at any time from your settings.'}
            </li>
            <li className="text-sm text-gray-600 dark:text-gray-300">
              {language === 'es'
                ? 'Tus datos están cifrados y gestionados por Stripe, nuestro socio PCI-compliant.'
                : 'Your data is encrypted and handled by Stripe, our PCI-compliant partner.'}
            </li>
          </ul>
        </div>
      </div>

      {/* The primary CTA is in the sticky footer — this component only renders the card content.
          The footer button is rendered via the `footer` prop in SoftOnboardingPage. */}
      {/* Inline fallback for mobile / if no footer slot available */}
      <div className="hidden">
        <button
          onClick={onContinue}
          className="px-5 py-3 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-candosa-brand-dark dark:hover:bg-candosa-brand-dark/90 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {language === 'es' ? 'Continuar con Stripe' : 'Continue to Stripe'}
        </button>
      </div>
    </div>
  );
}

// Export footer CTA separately so the shell can render it in sticky footer
export function Step03Footer({ onContinue }: { onContinue: () => void }) {
  const { language } = useSoftOnboardingStore();
  return (
    <button
      onClick={onContinue}
      className="px-5 py-2.5 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
    >
      {language === 'es' ? 'Continuar con Stripe' : 'Continue to Stripe'}
    </button>
  );
}
