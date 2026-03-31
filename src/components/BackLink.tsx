import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useLang } from '../contexts/LanguageContext';
// @ts-ignore
import { Sun, Moon, ArrowLeft } from 'lucide-react';

export const BackLink = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();

  return (
    <div className="flex items-center justify-between mb-6">
      <button
        onClick={() => navigate('/tracker')}
        className="flex items-center gap-1.5 text-sm text-[#6b6b66] dark:text-gray-400 hover:text-[#1a1a18] dark:hover:text-white transition-colors"
      >
        <ArrowLeft size={15} />
        {lang === 'en' ? 'Back to map' : 'Volver al mapa'}
      </button>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleLang}
          className="px-2.5 py-1 rounded-lg text-xs font-medium border border-black/[0.09] dark:border-gray-600 bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          {lang === 'en' ? 'ES' : 'EN'}
        </button>
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg border border-black/[0.09] dark:border-gray-600 bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </div>
  );
};
