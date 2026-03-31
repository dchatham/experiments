import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, AlertCircle, FileText, Building2, Shield, Receipt, FileCheck, ChevronRight, ChevronDown, Globe, TrendingUp, Upload, ExternalLink, Briefcase, UserCircle, Settings, MoreVertical, Sun, Moon, Menu, X, Share2, Copy, Check, MessageSquare, Bell, Mail } from 'lucide-react';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';

interface Task {
  id: string;
  title: { en: string; es: string };
  description: { en: string; es: string };
  icon: React.ReactNode;
  status: 'completed' | 'pending';
  action: { en: string; es: string };
}

interface Document {
  id: string;
  name: { en: string; es: string };
  type: string;
  date: string;
  status: 'available' | 'processing';
  category: 'formation' | 'accounting' | 'compliance';
  link?: string;
}

const nextUpTasks: Task[] = [
  {
    id: 'upload-invoices',
    title: { en: 'Upload Invoices', es: 'Subir Facturas' },
    description: { en: 'Upload all sales and purchase invoices from the past year for tax filing', es: 'Cargue todas las facturas de ventas y compras del año pasado para la presentación fiscal' },
    icon: <Receipt className="text-orange-600" size={24} />,
    status: 'pending',
    action: { en: 'Upload', es: 'Subir' }
  },
  {
    id: 'upload-receipts',
    title: { en: 'Upload Receipts', es: 'Subir Recibos' },
    description: { en: 'Upload business expense receipts for deductions and record-keeping', es: 'Cargue recibos de gastos empresariales para deducciones y registro' },
    icon: <FileText className="text-orange-600" size={24} />,
    status: 'pending',
    action: { en: 'Upload', es: 'Subir' }
  },
  {
    id: 'upload-statements',
    title: { en: 'Upload Financial Statements', es: 'Subir Estados Financieros' },
    description: { en: 'Upload bank statements and financial records for compliance review', es: 'Cargue extractos bancarios y registros financieros para revisión de cumplimiento' },
    icon: <FileCheck className="text-orange-600" size={24} />,
    status: 'pending',
    action: { en: 'Upload', es: 'Subir' }
  },
  {
    id: 'tax-id',
    title: { en: 'Get Your Tax ID', es: 'Obtener su Número de Identificación Fiscal' },
    description: { en: 'Apply for your official tax identification number to start operating legally', es: 'Solicite su número de identificación fiscal oficial para comenzar a operar legalmente' },
    icon: <FileCheck className="text-candosa-orange" size={24} />,
    status: 'pending',
    action: { en: 'Apply Now', es: 'Solicitar Ahora' }
  },
  {
    id: 'bank-account',
    title: { en: 'Open Business Bank Account', es: 'Abrir Cuenta Bancaria Empresarial' },
    description: { en: 'Set up a dedicated business account to manage your finances separately', es: 'Configure una cuenta comercial dedicada para administrar sus finanzas por separado' },
    icon: <Building2 className="text-green-600" size={24} />,
    status: 'pending',
    action: { en: 'Get Started', es: 'Comenzar' }
  }
];

const allDocuments: Document[] = [
  {
    id: 'cert-incorporation',
    name: { en: 'Certificate of Incorporation', es: 'Certificado de Constitución' },
    type: 'PDF',
    date: 'Feb 10, 2026',
    status: 'available',
    category: 'formation'
  },
  {
    id: 'articles',
    name: { en: 'Articles of Association', es: 'Estatutos Sociales' },
    type: 'PDF',
    date: 'Feb 10, 2026',
    status: 'available',
    category: 'formation'
  },
  {
    id: 'ein',
    name: { en: 'Tax Registration', es: 'Registro Fiscal' },
    type: 'PDF',
    date: 'Processing',
    status: 'processing',
    category: 'formation'
  },
  {
    id: 'annual-report-2025',
    name: { en: 'Annual Report 2025', es: 'Informe Anual 2025' },
    type: 'PDF',
    date: 'Jan 15, 2026',
    status: 'available',
    category: 'compliance',
    link: '/tax-filing?doc=accounts'
  },
  {
    id: 'q4-financials',
    name: { en: 'Q4 2025 Financial Statements', es: 'Estados Financieros Q4 2025' },
    type: 'PDF',
    date: 'Jan 10, 2026',
    status: 'available',
    category: 'accounting',
    link: '/tax-filing?doc=ct600'
  }
];

const navigationItems = [
  {
    id: 'dashboard',
    title: { en: 'Dashboard', es: 'Panel' },
    icon: <Building2 className="text-gray-600 dark:text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white transition-colors" size={20} />,
    path: '/customer-dashboard',
    available: true
  },
  {
    id: 'compliance',
    title: { en: 'Compliance & Annual Reports', es: 'Cumplimiento e Informes Anuales' },
    icon: <FileCheck className="text-gray-600 dark:text-gray-500 group-hover:text-candosa-orange transition-colors" size={20} />,
    badge: { en: 'Essential', es: 'Esencial' },
    path: '/services/compliance',
    available: true
  },
  {
    id: 'bookkeeping-spain',
    title: { en: 'Accounting for Compliance', es: 'Contabilidad para Cumplimiento' },
    icon: <Receipt className="text-gray-600 dark:text-gray-500 group-hover:text-candosa-orange transition-colors" size={20} />,
    badge: { en: 'Spain Only', es: 'Solo España' },
    path: '/services/accounting',
    available: true
  },
  {
    id: 'insurance',
    title: { en: 'Business Insurance', es: 'Seguro Empresarial' },
    icon: <Shield className="text-gray-600 dark:text-gray-500 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors" size={20} />,
    path: '/services/insurance',
    available: true
  },
  {
    id: 'affiliates',
    title: { en: 'Business Services', es: 'Servicios Empresariales' },
    icon: <Briefcase className="text-gray-600 dark:text-gray-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" size={20} />,
    path: '/services/affiliates',
    available: true
  },
  {
    id: 'einvoicing',
    title: { en: 'E-Invoicing Platform', es: 'Plataforma de Facturación Electrónica' },
    icon: <TrendingUp className="text-gray-600 dark:text-gray-500 group-hover:text-candosa-orange transition-colors" size={20} />,
    badge: { en: 'Coming Soon', es: 'Próximamente' },
    path: '/services/einvoicing',
    available: true
  }
];

export const CustomerDashboard: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [selectedDocCategory, setSelectedDocCategory] = useState<'all' | 'formation' | 'accounting' | 'compliance'>('all');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isTasksExpanded, setIsTasksExpanded] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);
  const referralCode = 'TECHSTART-X7K2';
  const referralUrl = `https://candosa.com/join?ref=${referralCode}`;
  const [isMobileToolsOpen, setIsMobileToolsOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const mobileToolsRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const companyName = 'TechStart SL';

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
      if (mobileToolsRef.current && !mobileToolsRef.current.contains(event.target as Node)) {
        setIsMobileToolsOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredDocuments = selectedDocCategory === 'all'
    ? allDocuments
    : allDocuments.filter(doc => doc.category === selectedDocCategory);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsNavOpen(!isNavOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle navigation"
              >
                {isNavOpen ? <X size={20} className="text-gray-700 dark:text-gray-300" /> : <Menu size={20} className="text-gray-700 dark:text-gray-300" />}
              </button>
              <a href="/customer-dashboard">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              </a>
              <div className="hidden sm:block border-l border-gray-200 dark:border-gray-700 h-8" />
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-gray-900 dark:text-white">{companyName}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {language === 'es' ? 'Panel del Cliente' : 'Customer Dashboard'}
                </div>
              </div>
            </div>

            {/* Desktop Controls */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Mail */}
              <button
                onClick={() => navigate('/messages')}
                className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label={language === 'es' ? 'Mensajes' : 'Messages'}
              >
                <Mail size={20} className="text-gray-700 dark:text-gray-300" />
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-candosa-orange text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-white dark:border-gray-900">3</span>
              </button>

              {/* Notifications Bell */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={20} className="text-gray-700 dark:text-gray-300" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-gray-900" />
                </button>
                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {language === 'es' ? 'Notificaciones' : 'Notifications'}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-candosa-orange text-white rounded-full">2</span>
                    </div>
                    {[
                      { from: 'Candosa', time: language === 'es' ? 'Hace 10 min' : '10 min ago', msg: language === 'es' ? 'Hemos recibido sus documentos y los estamos revisando.' : 'We\'ve received your documents and are reviewing them.' },
                      { from: 'Candosa', time: language === 'es' ? 'Hace 1 hora' : '1 hour ago', msg: language === 'es' ? 'Su declaración del T4 está lista para su revisión.' : 'Your Q4 filing is ready for your review.' },
                    ].map((n, i) => (
                      <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-candosa-orange/10 flex items-center justify-center mt-0.5">
                          <MessageSquare size={14} className="text-candosa-orange" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-semibold text-gray-900 dark:text-white">{n.from}</span>
                            <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0">{n.time}</span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{n.msg}</p>
                        </div>
                      </div>
                    ))}
                    <div className="px-4 py-2.5">
                      <a
                        href="/messages"
                        onClick={() => setIsNotificationsOpen(false)}
                        className="block w-full text-center text-xs font-semibold text-candosa-orange hover:text-candosa-orange/80 transition-colors"
                      >
                        {language === 'es' ? 'Ver todos los mensajes' : 'View all messages'}
                      </a>
                    </div>
                  </div>
                )}
              </div>
              <ThemeToggle />
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'en'
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <span className="text-gray-300 dark:text-gray-700">|</span>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'es'
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  ES
                </button>
              </div>
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Profile menu"
                >
                  <UserCircle size={24} className="text-gray-700 dark:text-gray-300" />
                </button>
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                    <button
                      onClick={() => { navigate('/business-profile'); setIsProfileDropdownOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Building2 size={18} />
                      <span>{language === 'es' ? 'Perfil Empresarial' : 'Business Profile'}</span>
                    </button>
                    <button
                      onClick={() => { navigate('/account-settings'); setIsProfileDropdownOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Settings size={18} />
                      <span>{language === 'es' ? 'Configuración de Cuenta' : 'Account Settings'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile: MoreVertical dropdown */}
            <div className="lg:hidden relative" ref={mobileToolsRef}>
              <button
                onClick={() => setIsMobileToolsOpen(!isMobileToolsOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Tools menu"
              >
                <MoreVertical size={24} className="text-gray-700 dark:text-gray-300" />
              </button>
              {isMobileToolsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                          {theme === 'dark' ? <Moon size={16} className="text-gray-700 dark:text-gray-300" /> : <Sun size={16} className="text-gray-700 dark:text-gray-300" />}
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{language === 'es' ? 'Tema' : 'Theme'}</span>
                      </div>
                      <ThemeToggle />
                    </div>
                  </div>
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                        <Globe size={16} className="text-gray-700 dark:text-gray-300" />
                      </div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{language === 'es' ? 'Idioma' : 'Language'}</span>
                    </div>
                    <div className="flex gap-2 pl-11">
                      <button onClick={() => setLanguage('en')} className={`flex-1 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${language === 'en' ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>EN</button>
                      <button onClick={() => setLanguage('es')} className={`flex-1 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${language === 'es' ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>ES</button>
                    </div>
                  </div>
                  <button onClick={() => { navigate('/business-profile'); setIsMobileToolsOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0"><Building2 size={16} className="text-gray-700 dark:text-gray-300" /></div>
                    <span>{language === 'es' ? 'Perfil Empresarial' : 'Business Profile'}</span>
                  </button>
                  <button onClick={() => { navigate('/account-settings'); setIsMobileToolsOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0"><Settings size={16} className="text-gray-700 dark:text-gray-300" /></div>
                    <span>{language === 'es' ? 'Configuración de Cuenta' : 'Account Settings'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </header>

      {/* Main Content with Navigation */}
      <div className="flex flex-1 relative">

        {/* Left Sidebar */}
        <aside className={`fixed top-16 left-0 h-[calc(100vh-4rem)] border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 transition-all duration-300 ease-in-out overflow-y-auto z-40 ${
          isNavOpen ? 'w-64' : 'w-0 lg:w-64'
        }`}>
          <div className="p-4">
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {language === 'es' ? 'Navegación' : 'Navigation'}
              </h3>
              <button
                onClick={() => setIsNavOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X size={20} className="text-gray-700 dark:text-gray-300" />
              </button>
            </div>
            <h3 className="hidden lg:block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              {language === 'es' ? 'Navegación' : 'Navigation'}
            </h3>
            <nav className="space-y-1">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { if (item.available) { navigate(item.path); setIsNavOpen(false); } }}
                  disabled={!item.available}
                  className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    item.id === 'dashboard'
                      ? 'bg-candosa-orange/10 dark:bg-candosa-orange/10 text-gray-900 dark:text-white'
                      : item.available
                      ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                      : 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                  }`}
                >
                  <div className="flex-shrink-0">{item.icon}</div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="truncate">{item.title[language]}</div>
                    {item.badge && (
                      <div className="text-xs mt-0.5 text-candosa-orange">
                        {item.badge[language]}
                      </div>
                    )}
                  </div>
                  {item.available && item.id !== 'dashboard' && (
                    <ChevronRight size={16} className="flex-shrink-0 text-gray-400" />
                  )}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto w-full lg:ml-64">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Banner */}
        {!isBannerDismissed && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center flex-shrink-0">
                <CheckCircle size={24} className="text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  {language === 'es' ? '¡Enhorabuena! Su empresa está constituida' : 'Congratulations! Your company is formed'}
                </h2>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {language === 'es'
                    ? 'Su empresa ha sido constituida con éxito. Aquí están los próximos pasos para poner en marcha su negocio.'
                    : 'Your company has been successfully formed. Here are the next steps to get your business up and running.'
                  }
                </p>
              </div>
              <button
                onClick={() => setIsBannerDismissed(true)}
                className="flex-shrink-0 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-lg transition-colors"
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            {
              label: language === 'es' ? 'Constituida' : 'Date Formed',
              value: 'Jan 14',
              sub: language === 'es' ? '2025 · hace 40 días' : '2025 · 40 days ago',
              icon: <Building2 size={18} className="text-primary-600 dark:text-primary-400" />,
              iconBg: 'bg-primary-50 dark:bg-primary-900/20',
            },
            {
              label: language === 'es' ? 'Documentos' : 'Documents',
              value: '12',
              sub: language === 'es' ? 'archivos subidos' : 'files uploaded',
              icon: <FileText size={18} className="text-emerald-600 dark:text-emerald-400" />,
              iconBg: 'bg-emerald-50 dark:bg-emerald-900/20',
            },
            {
              label: language === 'es' ? 'Tareas hechas' : 'Tasks Done',
              value: '2/5',
              sub: language === 'es' ? 'completadas' : 'completed',
              icon: <CheckCircle size={18} className="text-candosa-orange" />,
              iconBg: 'bg-orange-50 dark:bg-orange-900/20',
            },
            {
              label: language === 'es' ? 'Próx. vencimiento' : 'Next Due',
              value: 'Mar 31',
              sub: language === 'es' ? 'IVA trimestral' : 'Quarterly VAT',
              icon: <Clock size={18} className="text-amber-600 dark:text-amber-400" />,
              iconBg: 'bg-amber-50 dark:bg-amber-900/20',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 flex flex-col gap-3"
            >
              <div className={`w-9 h-9 rounded-lg ${stat.iconBg} flex items-center justify-center self-start`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold leading-none mb-1 text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>


        {/* Next Up Section - Todo List Style */}
        <div className="mb-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Header with Progress */}
            <button
              onClick={() => setIsTasksExpanded(!isTasksExpanded)}
              className="w-full px-6 py-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors text-left"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {language === 'es' ? 'Próximos Pasos' : 'Next up'}
                  </h3>
                  <ChevronDown
                    size={20}
                    className={`text-gray-500 transition-transform ${isTasksExpanded ? 'rotate-180' : ''}`}
                  />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {nextUpTasks.length} {language === 'es' ? 'tareas' : 'tasks'}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                <div className="bg-candosa-orange h-1.5 rounded-full" style={{ width: '40%' }} />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                2 {language === 'es' ? 'de' : 'of'} 5 {language === 'es' ? 'completadas' : 'completed'}
              </p>
            </button>

            {/* Todo List Items */}
            {isTasksExpanded && (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {nextUpTasks.map((task, index) => (
                <div
                  key={task.id}
                  className={`group hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors ${
                    index < 3 ? 'bg-orange-50 dark:bg-orange-900/10' : ''
                  }`}
                >
                  <div className="px-6 py-4">
                    <div className="flex items-start gap-4">
                      {/* Checkbox */}
                      <div className="flex-shrink-0 mt-1">
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                          task.status === 'completed'
                            ? 'bg-green-600 border-green-600'
                            : index < 3
                              ? 'border-orange-600 dark:border-orange-500'
                              : 'border-gray-300 dark:border-gray-600 group-hover:border-gray-400 dark:group-hover:border-gray-500'
                        }`}>
                          {task.status === 'completed' && (
                            <CheckCircle size={14} className="text-white" />
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <div className={`flex-shrink-0 ${
                                index < 3 ? 'text-orange-600 dark:text-orange-500' : ''
                              }`}>
                                {task.icon}
                              </div>
                              <h4 className={`font-semibold ${
                                index < 3
                                  ? 'text-orange-900 dark:text-orange-200'
                                  : 'text-gray-900 dark:text-white'
                              }`}>
                                {task.title[language]}
                              </h4>
                              {index < 3 && (
                                <span className="px-2 py-0.5 text-xs font-medium bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded">
                                  {language === 'es' ? 'Prioritario' : 'Priority'}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                              {task.description[language]}
                            </p>
                          </div>

                          {/* Action Button */}
                          <a
                            href={
                              task.id === 'upload-invoices' ? '/tax-filing?document=invoices' :
                              task.id === 'upload-receipts' ? '/tax-filing?document=receipts' :
                              task.id === 'upload-statements' ? '/tax-filing?document=statements' :
                              '#'
                            }
                            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                              index < 3
                                ? 'bg-orange-600 hover:bg-orange-700 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
                            }`}
                          >
                            {task.action[language]}
                            <ChevronRight size={16} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                ))}
              </div>
            )}
        </div>

        {/* Widgets Row */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200 dark:divide-gray-700 overflow-hidden mb-8">
            {/* Upcoming Deadlines */}
            <div className="p-6 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">
                  {language === 'es' ? 'Próximos vencimientos' : 'Upcoming Deadlines'}
                </h4>
                <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <Clock size={18} />
                </div>
              </div>
              <div className="flex-1 grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-700">
                {[
                  { month: 'MAR', day: '31', label: language === 'es' ? 'IVA trimestral (Q1)' : 'Quarterly VAT (Q1)', urgent: true },
                  { month: 'APR', day: '20', label: language === 'es' ? 'Retenciones IRPF' : 'IRPF Withholdings', urgent: false },
                  { month: 'MAY', day: '30', label: language === 'es' ? 'Impuesto Sociedades' : 'Corporate Tax', urgent: false },
                ].map((d) => (
                  <div key={d.day + d.month} className="flex flex-col items-center justify-center px-2">
                    <div className={`w-12 rounded-lg overflow-hidden border ${d.urgent ? 'border-amber-400 dark:border-amber-600 shadow-sm' : 'border-gray-200 dark:border-gray-700'} mb-2`}>
                      <div className={`text-center text-[10px] font-bold py-0.5 tracking-widest ${d.urgent ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
                        {d.month}
                      </div>
                      <div className="bg-white dark:bg-gray-800 text-center py-1">
                        <span className={`text-xl font-bold leading-none ${d.urgent ? 'text-amber-600 dark:text-amber-500' : 'text-gray-900 dark:text-white'}`}>
                          {d.day}
                        </span>
                      </div>
                    </div>
                    <p className={`text-[10px] text-center font-medium leading-tight ${d.urgent ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-400'}`}>
                      {d.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Plan */}
            <div className="p-6 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">
                  {language === 'es' ? 'Tu plan' : 'Your Plan'}
                </h4>
                <span className="px-3 py-1 text-xs font-bold bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full">
                  Pro
                </span>
              </div>
              <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400 flex-1">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-gray-400">{language === 'es' ? 'Próxima factura' : 'Next invoice'}</span>
                  <span className="font-semibold text-gray-900 dark:text-white">Feb 14</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-gray-400">{language === 'es' ? 'Importe' : 'Amount'}</span>
                  <span className="font-semibold text-gray-900 dark:text-white">€149/mo</span>
                </div>
              </div>
              <a
                href="#"
                className="mt-6 w-full py-2.5 px-4 rounded-lg border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 font-semibold text-sm hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors flex items-center justify-center gap-1"
              >
                {language === 'es' ? 'Gestionar suscripción' : 'Manage subscription'}
                <ChevronRight size={14} />
              </a>
            </div>

            {/* Account Manager */}
            <div className="bg-purple-50 dark:bg-purple-900/10 p-6 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">
                  Account Manager
                </h4>
                <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center text-purple-700 dark:text-purple-300">
                  <UserCircle size={18} />
                </div>
              </div>
              <div className="mb-6 flex-1">
                <h5 className="text-lg font-bold text-gray-900 dark:text-white mb-1">María García</h5>
                <p className="text-sm text-gray-600 dark:text-gray-400">maria@candosa.com</p>
              </div>
              <a
                href="https://wa.me/34600000000"
                className="mt-auto w-full py-2.5 px-4 rounded-lg border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 font-semibold text-sm hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors flex items-center justify-center gap-2"
              >
                <ExternalLink size={16} />
                {language === 'es' ? 'Contactar por WhatsApp' : 'Contact via WhatsApp'}
              </a>
            </div>
        </div>

        {/* Documents Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {language === 'es' ? 'Sus Documentos' : 'Your Documents'}
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {language === 'es'
                  ? 'Gestione sus documentos de formación, contabilidad y cumplimiento'
                  : 'Manage your formation, accounting, and compliance documents'
                }
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/tax-filing"
                className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors flex items-center gap-2"
              >
                <Upload size={16} />
                {language === 'es' ? 'Subir Documentos' : 'Upload Documents'}
              </a>
              <a
                href="/tax-filing"
                className="px-3 py-2 text-sm font-medium text-candosa-orange hover:bg-candosa-orange/5 rounded-lg transition-colors"
              >
                {language === 'es' ? 'Ver Todo' : 'View All'}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[1fr_260px] gap-6 items-start">
            {/* Left: Filter + List */}
            <div>
              {/* Category Filter */}
              <div className="flex gap-2 mb-4">
                {(['all', 'formation', 'accounting', 'compliance'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedDocCategory(cat)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                      selectedDocCategory === cat
                        ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {cat === 'all' && (language === 'es' ? 'Todos' : 'All')}
                    {cat === 'formation' && (language === 'es' ? 'Constitución' : 'Formation')}
                    {cat === 'accounting' && (language === 'es' ? 'Contabilidad' : 'Accounting')}
                    {cat === 'compliance' && (language === 'es' ? 'Cumplimiento' : 'Compliance')}
                  </button>
                ))}
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                {filteredDocuments.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    {language === 'es' ? 'No hay documentos en esta categoría' : 'No documents in this category'}
                  </div>
                ) : (
                  filteredDocuments.map((doc, index) => (
                    <a
                      key={doc.id}
                      href={doc.link || '#'}
                      className={`flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all group ${
                        index !== filteredDocuments.length - 1 ? 'border-b border-gray-200 dark:border-gray-700' : ''
                      } ${doc.link ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`w-10 h-10 rounded flex items-center justify-center flex-shrink-0 ${
                          doc.category === 'formation' ? 'bg-candosa-orange/10' :
                          doc.category === 'accounting' ? 'bg-green-100 dark:bg-green-900/30' :
                          'bg-primary-100 dark:bg-primary-900/30'
                        }`}>
                          {doc.status === 'available' ? (
                            <FileText size={20} className={
                              doc.category === 'formation' ? 'text-candosa-orange' :
                              doc.category === 'accounting' ? 'text-green-600 dark:text-green-400' :
                              'text-primary-600 dark:text-primary-400'
                            } />
                          ) : (
                            <Clock size={20} className="text-amber-600 dark:text-amber-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-candosa-orange transition-colors truncate">
                              {doc.name[language]}
                            </h4>
                            <span className={`px-2 py-0.5 text-xs font-medium rounded flex-shrink-0 ${
                              doc.category === 'formation' ? 'bg-candosa-orange/10 text-candosa-orange' :
                              doc.category === 'accounting' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                              'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                            }`}>
                              {doc.category === 'formation' && (language === 'es' ? 'Constitución' : 'Formation')}
                              {doc.category === 'accounting' && (language === 'es' ? 'Contabilidad' : 'Accounting')}
                              {doc.category === 'compliance' && (language === 'es' ? 'Cumplimiento' : 'Compliance')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              {doc.type} • {doc.date}
                            </p>
                            {doc.link && (
                              <span className="flex items-center gap-1 text-xs text-candosa-orange opacity-0 group-hover:opacity-100 transition-opacity">
                                <ExternalLink size={12} />
                                {language === 'es' ? 'Abrir' : 'Open'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                        {doc.status === 'available' ? (
                          <button
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            className="px-3 py-1.5 text-sm font-medium text-candosa-orange hover:bg-candosa-orange/5 rounded transition-colors"
                          >
                            {language === 'es' ? 'Descargar' : 'Download'}
                          </button>
                        ) : (
                          <span className="px-3 py-1.5 text-sm font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded">
                            {language === 'es' ? 'Procesando' : 'Processing'}
                          </span>
                        )}
                      </div>
                    </a>
                  ))
                )}
              </div>
            </div>

            {/* Right: Summary Sidebar */}
            <div className="space-y-4 mt-10">
              {/* Totals by category */}
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {language === 'es' ? 'Resumen' : 'Summary'}
                </h4>
                <div className="space-y-2.5">
                  {[
                    { cat: 'formation', label: language === 'es' ? 'Constitución' : 'Formation', color: 'bg-candosa-orange' },
                    { cat: 'accounting', label: language === 'es' ? 'Contabilidad' : 'Accounting', color: 'bg-green-500' },
                    { cat: 'compliance', label: language === 'es' ? 'Cumplimiento' : 'Compliance', color: 'bg-primary-500' },
                  ].map(({ cat, label, color }) => {
                    const count = allDocuments.filter(d => d.category === cat).length;
                    return (
                      <div key={cat} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${color}`} />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{count}</span>
                      </div>
                    );
                  })}
                  <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{language === 'es' ? 'Total' : 'Total'}</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{allDocuments.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Referral Box */}
        <section className="mt-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] items-center">
            {/* Left: text + code + copy */}
            <div className="p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-candosa-orange/10 rounded-full mb-4">
                <Share2 size={12} className="text-candosa-orange" />
                <span className="text-xs font-semibold text-candosa-orange uppercase tracking-wider">
                  {language === 'es' ? 'Programa de referidos' : 'Referral Program'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {language === 'es' ? 'Comparte Candosa, gana juntos' : 'Share Candosa, win together'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-5 max-w-sm">
                {language === 'es'
                  ? 'Invita a otros negocios españoles. Tú y tu referido obtendréis 1 mes gratis cuando se suscriban.'
                  : 'Invite other Spanish businesses. You and your referral both get 1 free month when they subscribe.'}
              </p>

              {/* Referral code + copy */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1 flex items-center gap-3 px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <span className="text-sm font-mono font-bold text-gray-900 dark:text-white tracking-widest">{referralCode}</span>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(referralUrl);
                    setCodeCopied(true);
                    setTimeout(() => setCodeCopied(false), 2000);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    codeCopied
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                      : 'bg-candosa-orange text-white hover:bg-candosa-orange/90'
                  }`}
                >
                  {codeCopied ? <Check size={14} /> : <Copy size={14} />}
                  {codeCopied
                    ? (language === 'es' ? 'Copiado' : 'Copied!')
                    : (language === 'es' ? 'Copiar enlace' : 'Copy link')}
                </button>
              </div>

              <p className="text-xs text-gray-400 dark:text-gray-500">
                {language === 'es'
                  ? '3 referidos activos · 0 pendientes · €0 ganados'
                  : '3 active referrals · 0 pending · €0 earned'}
              </p>
            </div>

            {/* Right: QR code */}
            <div className="hidden md:flex flex-col items-center justify-center px-8 py-6 border-l border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 min-w-[200px]">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(referralUrl)}&color=FF4D06&bgcolor=FFFFFF&qzone=1`}
                alt="Referral QR code"
                className="w-36 h-36 rounded-lg"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                {language === 'es' ? 'Escanea para unirte' : 'Scan to join'}
              </p>
            </div>
          </div>
        </section>

        {/* Help Section */}
        <div className="mt-8 bg-candosa-orange/5 dark:bg-candosa-orange/10 border border-candosa-orange/20 dark:border-candosa-orange/20 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-candosa-orange/10 dark:bg-candosa-orange/20 flex items-center justify-center flex-shrink-0">
              <AlertCircle size={20} className="text-candosa-orange" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                {language === 'es' ? '¿Necesita Ayuda?' : 'Need Help?'}
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                {language === 'es'
                  ? 'Nuestro equipo está aquí para ayudarle a comenzar. Contáctenos en cualquier momento.'
                  : 'Our team is here to help you get started. Contact us anytime.'
                }
              </p>
              <button className="text-sm font-medium text-candosa-orange hover:text-candosa-orange/80 transition-colors">
                {language === 'es' ? 'Contactar Soporte →' : 'Contact Support →'}
              </button>
            </div>
          </div>
        </div>
        </div>
        </main>
      </div>
    </div>
  );
};
