import { MessageCircle } from 'lucide-react';
import { useSoftOnboardingStore } from '../store';

// WhatsApp icon SVG
function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function Step02WrongUser() {
  const { language } = useSoftOnboardingStore();

  const openChat = () => {
    // Trigger existing chat widget — placeholder
    console.log('[SoftOnboarding] Open chat widget');
    // In production: window.Intercom?.('show') or similar
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Subtitle */}
      <div className="flex flex-col gap-3">
        <h1 className="text-[30px] font-semibold leading-[38px] text-gray-900 dark:text-white">
          {language === 'es'
            ? '¿No es la cuenta correcta? ¡Sin problema!'
            : "Not the right account ? No problem !"}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-5">
          {language === 'es'
            ? 'Haz clic en una de las siguientes opciones para contactar con nuestro equipo, te asignarán manualmente a la cuenta correcta.'
            : 'Click on one of the following options to contact our team, they will manually assign you to the right account.'}
        </p>
      </div>

      {/* Action buttons — secondary style, side by side */}
      <div className="flex gap-3 w-full">
        {/* Open Chat */}
        <button
          onClick={openChat}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
        >
          <MessageCircle size={16} />
          {language === 'es' ? 'Chat en vivo' : 'Open Chat'}
        </button>

        {/* Open WhatsApp */}
        <a
          href="https://wa.me/34600000000?text=Hola%2C%20mi%20cuenta%20de%20Liberfy%20no%20es%20la%20correcta"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
        >
          <WhatsAppIcon size={16} />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
