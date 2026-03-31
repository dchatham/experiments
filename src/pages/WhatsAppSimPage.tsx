import React, { useState } from 'react';
import { WhatsAppChatSim, type Lang } from './LandingPage';
import { ThemeToggle } from '../components';

export const WhatsAppSimPage: React.FC = () => {
  const [language, setLanguage] = useState<Lang>('en');

  return (
    <div className="min-h-screen bg-candosa-cream-light dark:bg-gray-950 flex flex-col items-center justify-center px-4 py-12">
      {/* Controls */}
      <div className="flex items-center gap-2 mb-8">
        <button
          onClick={() => setLanguage('en')}
          className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            language === 'en'
              ? 'bg-candosa-orange text-white'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          EN
        </button>
        <button
          onClick={() => setLanguage('es')}
          className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            language === 'es'
              ? 'bg-candosa-orange text-white'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          ES
        </button>
        <ThemeToggle />
      </div>

      <WhatsAppChatSim language={language} />
    </div>
  );
};
