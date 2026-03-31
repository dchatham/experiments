import { CheckCircle } from 'lucide-react';
import { useSoftOnboardingStore } from '../store';

interface Step01WelcomeProps {
  onConfirm: () => void;
  onNotMe: () => void;
}

export function Step01Welcome({ onConfirm, onNotMe }: Step01WelcomeProps) {
  const { language, user } = useSoftOnboardingStore();

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Subtitle */}
      <div className="flex flex-col gap-3">
        <h1 className="text-[30px] font-semibold leading-[38px] text-gray-900 dark:text-white">
          {language === 'es'
            ? '¡Bienvenido a tu nueva experiencia Liberfy!'
            : 'Welcome to your new Liberfy experience !'}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-5">
          {language === 'es'
            ? 'Gracias por unirte a nuestra plataforma. Hemos trabajado duro entre bastidores para hacer Liberfy más rápido e intuitivo. Hemos transferido los detalles de tu cuenta, solo necesitamos confirmar que eres tú.'
            : "Thank you for joining our platform. We've been working hard behind the scenes to make Liberfy faster and more intuitive. We've moved your account details over, we just need you to confirm it's really you."}
        </p>
      </div>

      {/* Identity card section */}
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Por favor, confirma tu identidad' : 'Please, confirm your identity'}
        </p>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.05)]">
          {/* User info row */}
          <div className="flex items-start gap-3 mb-6">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shrink-0">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{initials}</span>
            </div>
            {/* Name + details */}
            <div className="flex flex-col gap-0.5">
              <p className="text-lg font-semibold text-gray-900 dark:text-white leading-7">{user.name}</p>
              <p className="text-base text-[#293746] dark:text-primary-300 leading-6">{user.accountType}</p>
              <p className="text-base text-gray-500 dark:text-gray-400 leading-6">
                {language === 'es' ? `Cliente desde: ${user.clientSince}` : `Client since: ${user.clientSince}`}
              </p>
            </div>
          </div>

          {/* CTA buttons */}
          <div className="flex gap-3">
            {/* Secondary: Not me */}
            <button
              onClick={onNotMe}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-400 bg-white dark:bg-transparent border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {language === 'es' ? 'No soy yo' : "It's not me"}
            </button>
            {/* Primary: Yes it's me */}
            <button
              onClick={onConfirm}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-gray-900 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 rounded-lg transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
            >
              <CheckCircle size={16} />
              {language === 'es' ? 'Sí, soy yo' : "Yes, it's me"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
