import { useState } from 'react';
import { ArrowLeft, Check, MessageCircle, Moon, Send, Sun, X } from 'lucide-react';
import { useSoftOnboardingStore } from './store';

interface SoftOnboardingShellProps {
  progress: number; // 0–100
  onBack?: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  hideCard?: boolean;
  hideHelp?: boolean;
}

export function SoftOnboardingShell({
  progress,
  onBack,
  children,
  footer,
  hideCard,
  hideHelp,
}: SoftOnboardingShellProps) {
  const { language, theme, setLanguage, setTheme } = useSoftOnboardingStore();
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ from: 'user' | 'agent'; text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');

  const sendMessage = () => {
    const text = chatInput.trim();
    if (!text) return;
    setChatMessages((prev) => [...prev, { from: 'user', text }]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          from: 'agent',
          text:
            language === 'es'
              ? 'Gracias por tu mensaje. Un agente te atenderá en breve.'
              : 'Thanks for your message. An agent will be with you shortly.',
        },
      ]);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col">
      {/* Thin progress bar at top edge */}
      <div className="h-[3px] bg-gray-100 dark:bg-gray-800 w-full shrink-0">
        <div
          className="h-full bg-candosa-orange transition-all duration-500 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Header */}
      <header className="h-[72px] relative flex items-center justify-between px-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0">
        {/* Left — back arrow (only if onBack provided) */}
        <div className="w-10">
          {onBack && (
            <button
              onClick={onBack}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              aria-label={language === 'es' ? 'Volver' : 'Go back'}
            >
              <ArrowLeft size={20} />
            </button>
          )}
        </div>

        {/* Center — Candosa logo: absolutely centered */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
          <div className="w-7 h-7 overflow-hidden shrink-0">
            <img
              src={new URL('../../images/candosa_logo_dark.svg', import.meta.url).href}
              alt=""
              className="h-7 max-w-none dark:hidden"
            />
            <img
              src={new URL('../../images/candosa_logo.svg', import.meta.url).href}
              alt=""
              className="h-7 max-w-none hidden dark:block"
            />
          </div>
          <span className="text-gray-900 dark:text-white font-semibold text-base">Candosa</span>
        </div>

        {/* Right — language toggle + theme toggle */}
        <div className="flex items-center gap-2">
          {/* Language toggle */}
          <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden h-8">
            <button
              onClick={() => setLanguage('es')}
              className={[
                'px-2.5 h-full text-xs font-semibold transition-colors',
                language === 'es'
                  ? 'bg-candosa-orange text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800',
              ].join(' ')}
            >
              ES
            </button>
            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700 shrink-0" />
            <button
              onClick={() => setLanguage('en')}
              className={[
                'px-2.5 h-full text-xs font-semibold transition-colors',
                language === 'en'
                  ? 'bg-candosa-orange text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800',
              ].join(' ')}
            >
              EN
            </button>
          </div>

          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>

          {/* Save & exit — disabled in mandatory gate, shown as greyed hint */}
          <button
            disabled
            title={language === 'es' ? 'Completa el proceso para salir' : 'Complete the process to exit'}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-400 dark:text-gray-600 border border-gray-200 dark:border-gray-700 rounded-lg cursor-not-allowed opacity-50"
          >
            {language === 'es' ? 'Guardar y salir' : 'Save and exit'}
            <Check size={14} />
          </button>
        </div>
      </header>

      {/* Main scrollable content */}
      <main className="flex-1 flex flex-col items-center py-10 px-6 overflow-y-auto">
        <div
          className={`w-full max-w-[800px] p-6 ${
            hideCard
              ? ''
              : 'bg-white dark:bg-gray-800 rounded-[24px] border border-[#ededed] dark:border-gray-700 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]'
          }`}
        >
          {children}
        </div>

        {/* Help section below card */}
        {!hideHelp && (
          <div className="mt-12 flex flex-col items-center gap-4 pb-8">
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {language === 'es' ? '¿Necesitas ayuda?' : 'Need help?'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-[352px]">
                {language === 'es'
                  ? 'Nuestro equipo de soporte está aquí para ayudarte.'
                  : 'Our support team is here to help you.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-candosa-orange transition-colors"
              >
                <MessageCircle size={16} />
                {language === 'es' ? 'Chat en vivo' : 'Live chat'}
              </button>
              <span className="text-gray-300 dark:text-gray-600">·</span>
              <a
                href="https://wa.me/34600000000?text=Hola%2C%20necesito%20ayuda"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-candosa-orange transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Sticky footer */}
      {footer && (
        <footer className="sticky bottom-0 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end shrink-0">
          {footer}
        </footer>
      )}

      {/* Live chat bubble */}
      {chatOpen && (
        <div className="fixed bottom-6 right-6 w-[360px] max-h-[480px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-900 dark:bg-gray-800 text-white shrink-0">
            <div className="flex items-center gap-2">
              <MessageCircle size={16} />
              <span className="text-sm font-semibold">
                {language === 'es' ? 'Chat en vivo' : 'Live chat'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-[200px]">
            <div className="flex gap-2">
              <div className="w-7 h-7 rounded-full bg-candosa-orange flex items-center justify-center shrink-0">
                <MessageCircle size={12} className="text-white" />
              </div>
              <div className="bg-gray-100 dark:bg-gray-800 rounded-xl rounded-tl-sm px-3 py-2 max-w-[240px]">
                <p className="text-xs text-gray-700 dark:text-gray-300">
                  {language === 'es'
                    ? 'Hola, bienvenido al soporte de Candosa. ¿En qué podemos ayudarte?'
                    : 'Hi, welcome to Candosa support. How can we help you?'}
                </p>
              </div>
            </div>
            {chatMessages.map((msg, i) =>
              msg.from === 'user' ? (
                <div key={i} className="flex justify-end">
                  <div className="bg-candosa-orange text-white rounded-xl rounded-tr-sm px-3 py-2 max-w-[240px]">
                    <p className="text-xs">{msg.text}</p>
                  </div>
                </div>
              ) : (
                <div key={i} className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-candosa-orange flex items-center justify-center shrink-0">
                    <MessageCircle size={12} className="text-white" />
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-xl rounded-tl-sm px-3 py-2 max-w-[240px]">
                    <p className="text-xs text-gray-700 dark:text-gray-300">{msg.text}</p>
                  </div>
                </div>
              ),
            )}
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800 p-3 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }}
              placeholder={language === 'es' ? 'Escribe un mensaje...' : 'Type a message...'}
              className="flex-1 h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
            />
            <button
              type="button"
              onClick={sendMessage}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-candosa-orange text-white hover:bg-candosa-orange/90 transition-colors shrink-0"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
