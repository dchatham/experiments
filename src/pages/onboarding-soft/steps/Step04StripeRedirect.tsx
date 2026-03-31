import { useEffect } from 'react';
import { useSoftOnboardingStore } from '../store';

interface Step04StripeRedirectProps {
  onComplete: () => void;
}

export function Step04StripeRedirect({ onComplete }: Step04StripeRedirectProps) {
  const { language } = useSoftOnboardingStore();

  // Simulate Stripe redirect + return after 2.5s
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-6">
      {/* Spinner */}
      <div className="relative w-14 h-14">
        <svg
          className="animate-spin w-14 h-14 text-primary-600"
          viewBox="0 0 56 56"
          fill="none"
        >
          <circle
            cx="28"
            cy="28"
            r="24"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="4"
          />
          <path
            d="M28 4a24 24 0 0 1 24 24"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
        {/* Stripe lock icon in center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-600">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
      </div>

      {/* Copy */}
      <div className="text-center flex flex-col gap-2">
        <p className="text-base font-semibold text-gray-900 dark:text-white">
          {language === 'es'
            ? 'Redirigiendo a Stripe de forma segura...'
            : 'Redirecting to Stripe securely...'}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {language === 'es'
            ? 'Por favor, no cierres esta pestaña.'
            : 'Please do not close this tab.'}
        </p>
      </div>

      {/* Stripe trust badge */}
      <div className="flex items-center gap-2 mt-2 px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600 shrink-0">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
          {language === 'es' ? 'Conexión segura — cifrado SSL 256 bits' : 'Secure connection — 256-bit SSL encryption'}
        </span>
      </div>
    </div>
  );
}
