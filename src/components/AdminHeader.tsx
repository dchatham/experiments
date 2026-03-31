import { useNavigate } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../contexts/ThemeContext';
import { useLang } from '../contexts/LanguageContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
// @ts-ignore
import { Bell, ChevronDown, LogOut, User } from 'lucide-react';
import { useState } from 'react';

type Props = {
  titleEn: string;
  titleEs: string;
};

export const AdminHeader = ({ titleEn, titleEs }: Props) => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { lang, setLang } = useLang();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="max-w-[1440px] mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
              <img
                src={theme === 'dark' ? candosaLogoDark : candosaLogo}
                alt="Candosa"
                className="h-7"
              />
            </button>
            <div className="h-5 w-px bg-gray-200 dark:bg-gray-700" />
            <h1 className="text-base font-semibold text-gray-900 dark:text-white">
              {lang === 'en' ? titleEn : titleEs}
            </h1>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
              <Bell size={18} className="text-gray-600 dark:text-gray-400" />
            </button>
            <ThemeToggle />
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded font-medium transition-colors ${lang === 'en' ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('es')}
                className={`px-2 py-1 rounded font-medium transition-colors ${lang === 'es' ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
              >
                ES
              </button>
            </div>
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-xs">
                  AM
                </div>
                <ChevronDown size={14} className={`text-gray-500 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">Ana Martínez</div>
                    <div className="text-xs text-gray-500 mt-0.5">ana.martinez@candosa.com</div>
                  </div>
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                    <User size={14} /> {lang === 'en' ? 'Profile' : 'Perfil'}
                  </button>
                  <button className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                    <LogOut size={14} /> {lang === 'en' ? 'Sign out' : 'Cerrar sesión'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
