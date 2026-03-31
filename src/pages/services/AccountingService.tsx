import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt, FileText, TrendingUp, FileCheck, Shield, Building2, ChevronRight, Menu, X, CheckCircle, Upload, UserCircle, Briefcase, MessageCircle, Send, Settings, MoreVertical, Sun, Moon, Globe, ReceiptText, Lock, Bell, Zap, ShoppingCart, Users, ArrowRight } from 'lucide-react';
import candosaLogo from '../../images/candosa_logo.svg';
import candosaLogoDark from '../../images/candosa_logo_dark.svg';
import { ThemeToggle } from '../../components';
import { useTheme } from '../../contexts/ThemeContext';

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

const profileItems = [
  {
    id: 'messages',
    title: { en: 'Messages', es: 'Mensajes' },
    icon: <MessageCircle className="text-gray-600 dark:text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white transition-colors" size={20} />,
    path: '/messages',
    available: true
  },
  {
    id: 'business-profile',
    title: { en: 'Business Profile', es: 'Perfil Empresarial' },
    icon: <Building2 className="text-gray-600 dark:text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white transition-colors" size={20} />,
    path: '/business-profile',
    available: true
  },
  {
    id: 'account-settings',
    title: { en: 'Account Settings', es: 'Configuración de Cuenta' },
    icon: <Settings className="text-gray-600 dark:text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white transition-colors" size={20} />,
    path: '/account-settings',
    available: true
  }
];

export const AccountingService: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileToolsOpen, setIsMobileToolsOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const mobileToolsRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
      if (mobileToolsRef.current && !mobileToolsRef.current.contains(event.target as Node)) {
        setIsMobileToolsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col">
      {/* Header - Full Width */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsNavOpen(!isNavOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle navigation"
              >
                {isNavOpen ? (
                  <X size={20} className="text-gray-700 dark:text-gray-300" />
                ) : (
                  <Menu size={20} className="text-gray-700 dark:text-gray-300" />
                )}
              </button>
              <a href="/customer-dashboard">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              </a>
              <div className="hidden sm:block border-l border-gray-200 dark:border-gray-700 h-8" />
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-gray-900 dark:text-white">TechStart SL</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{language === 'es' ? 'Panel del Cliente' : 'Customer Dashboard'}</div>
              </div>
            </div>
            {/* Desktop Tools - Hidden on Mobile */}
            <div className="hidden lg:flex items-center gap-3">

              <ThemeToggle />
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'en' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <span className="text-gray-300 dark:text-gray-700">|</span>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'es' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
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

                {/* Profile Dropdown */}
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                    <button
                      onClick={() => {
                        navigate('/business-profile');
                        setIsProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Building2 size={18} />
                      <span>{language === 'es' ? 'Perfil Empresarial' : 'Business Profile'}</span>
                    </button>
                    <button
                      onClick={() => {
                        navigate('/account-settings');
                        setIsProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Settings size={18} />
                      <span>{language === 'es' ? 'Configuración de Cuenta' : 'Account Settings'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Tools Dropdown - Visible on Mobile Only */}
            <div className="lg:hidden relative" ref={mobileToolsRef}>
              <button
                onClick={() => setIsMobileToolsOpen(!isMobileToolsOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Tools menu"
              >
                <MoreVertical size={24} className="text-gray-700 dark:text-gray-300" />
              </button>

              {/* Mobile Tools Dropdown Menu */}
              {isMobileToolsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                  {/* Theme Toggle */}
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                          {theme === 'dark' ? <Moon size={16} className="text-gray-700 dark:text-gray-300" /> : <Sun size={16} className="text-gray-700 dark:text-gray-300" />}
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {language === 'es' ? 'Tema' : 'Theme'}
                        </span>
                      </div>
                      <ThemeToggle />
                    </div>
                  </div>

                  {/* Language Toggle */}
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                          <Globe size={16} className="text-gray-700 dark:text-gray-300" />
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {language === 'es' ? 'Idioma' : 'Language'}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 pl-11">
                      <button
                        onClick={() => setLanguage('en')}
                        className={`flex-1 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                          language === 'en'
                            ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        EN
                      </button>
                      <button
                        onClick={() => setLanguage('es')}
                        className={`flex-1 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                          language === 'es'
                            ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        ES
                      </button>
                    </div>
                  </div>

                  {/* Profile Menu Items */}
                  <button
                    onClick={() => {
                      navigate('/business-profile');
                      setIsMobileToolsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                      <Building2 size={16} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span>{language === 'es' ? 'Perfil Empresarial' : 'Business Profile'}</span>
                  </button>
                  <button
                    onClick={() => {
                      navigate('/account-settings');
                      setIsMobileToolsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                      <Settings size={16} className="text-gray-700 dark:text-gray-300" />
                    </div>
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
        {/* Left Navigation - Fixed Position */}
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
                aria-label="Close navigation"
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
                  onClick={() => {
                    if (item.available) {
                      navigate(item.path);
                      setIsNavOpen(false);
                    }
                  }}
                  disabled={!item.available}
                  className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    item.id === 'bookkeeping-spain'
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-200'
                      : item.available
                      ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                      : 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                  }`}
                >
                  <div className="flex-shrink-0">
                    {item.icon}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="truncate">{item.title[language]}</div>
                    {item.badge && (
                      <div className={`text-xs mt-0.5 ${
                        item.id === 'compliance' ? 'text-candosa-orange' :
                        item.id === 'bookkeeping-spain' ? 'text-candosa-orange' :
                        item.id === 'einvoicing' ? 'text-orange-600 dark:text-orange-400' :
                        'text-gray-500'
                      }`}>
                        {item.badge[language]}
                      </div>
                    )}
                  </div>
                  {item.available && item.id !== 'bookkeeping-spain' && (
                    <ChevronRight size={16} className="flex-shrink-0 text-gray-400" />
                  )}
                </button>
              ))}
            </nav>

            {/* Divider + Account section */}
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                {language === 'es' ? 'Cuenta' : 'Account'}
              </h3>
              <nav className="space-y-1">
                {profileItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { navigate(item.path); setIsNavOpen(false); }}
                    className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-all"
                  >
                    <div className="flex-shrink-0">{item.icon}</div>
                    <div className="flex-1 text-left truncate">{item.title[language]}</div>
                    <ChevronRight size={16} className="flex-shrink-0 text-gray-400" />
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className={`flex-1 overflow-y-auto w-full transition-all duration-300 ${isNavOpen ? 'lg:ml-64' : 'lg:ml-64'}`}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

            {/* Hero */}
            <div className="text-center mb-10">
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
                  {language === 'es' ? 'Solo España' : 'Spain Only'}
                </span>
                <span className="px-3 py-1 bg-candosa-orange/10 border border-candosa-orange/20 text-candosa-orange text-xs font-semibold rounded-full flex items-center gap-1">
                  <Zap size={10} />
                  {language === 'es' ? 'Certificado Veri*factu' : 'Veri*factu Certified'}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                {language === 'es' ? 'Contabilidad para Cumplimiento' : 'Accounting for Compliance'}
              </h1>
              <p className="text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                {language === 'es'
                  ? 'Deja de preocuparte por el IVA, IRPF y Veri*factu. Nos encargamos de cada obligación fiscal en España para que te centres en tu negocio.'
                  : 'Stop worrying about IVA, IRPF, and Veri*factu. We handle every Spanish tax obligation so you can focus on your business.'
                }
              </p>
            </div>

            {/* Pain points → Benefits */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">
              {/* Left: pain points */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
                  {language === 'es' ? '¿Te suena familiar?' : 'Sound familiar?'}
                </p>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                  {language === 'es'
                    ? 'No montaste tu negocio para pasarte la vida con el papeleo fiscal.'
                    : "You didn't start your business to spend it on tax admin."}
                </h2>
                <ul className="space-y-3">
                  {(language === 'es' ? [
                    'Horas perdidas recopilando facturas cada trimestre',
                    'Ansiedad antes de cada plazo fiscal',
                    'Facturas inesperadas de tu gestoría a fin de año',
                    'Miedo a inspecciones de la AEAT y multas por incumplimiento',
                    'Confusión con Veri*factu y la facturación electrónica B2B',
                  ] : [
                    'Hours lost gathering invoices every quarter',
                    'Anxiety before every tax deadline',
                    'Unexpected gestoría bills at the end of the year',
                    'Fear of AEAT inspections and non-compliance fines',
                    'Confusion over Veri*factu and B2B e-invoicing rules',
                  ]).map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-4 h-4 rounded-full bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center justify-center mt-0.5">
                        <X size={9} className="text-red-500" />
                      </div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: Candosa solution */}
              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl border border-candosa-orange/20 p-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-candosa-orange/10 border border-candosa-orange/20 rounded-full text-xs font-semibold text-candosa-orange mb-3">
                  <Zap size={10} />
                  {language === 'es' ? 'Con Candosa' : 'With Candosa'}
                </div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                  {language === 'es' ? 'Tu vida fiscal, en piloto automático.' : 'Your fiscal life, on autopilot.'}
                </h2>
                <ul className="space-y-3">
                  {(language === 'es' ? [
                    'Documentos procesados en segundos, no semanas',
                    'Declaraciones presentadas a tiempo — automáticamente',
                    'Cumplimiento de Veri*factu gestionado por nosotros',
                    'Tu gestor disponible en WhatsApp en cualquier momento',
                    'Todos los documentos archivados y listos para inspección',
                  ] : [
                    'Documents processed in seconds, not weeks',
                    'Tax returns filed on time — automatically',
                    'Veri*factu compliance handled for you',
                    'Your gestor available on WhatsApp anytime',
                    'All documents archived and inspection-ready',
                  ]).map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle size={14} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Current Progress */}
            <div className="mb-10 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  {language === 'es' ? 'Progreso Actual' : 'Current Progress'}
                </h2>
                <span className="px-2.5 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-xs font-semibold rounded-full">
                  {language === 'es' ? 'Documentos 2026' : '2026 Documents'}
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg">
                  <CheckCircle size={18} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {language === 'es' ? 'Servicio Configurado' : 'Service Set Up'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {language === 'es' ? 'Tu gestor dedicado está listo para revisar tus documentos' : 'Your dedicated gestor is ready to review your documents'}
                    </p>
                  </div>
                </div>
                <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-lg border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Upload size={18} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {language === 'es' ? 'Recopilación de Documentos' : 'Document Collection'}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {language === 'es' ? 'Suba facturas, recibos y extractos bancarios' : 'Upload invoices, receipts, and bank statements'}
                        </p>
                      </div>
                    </div>
                    <a
                      href="/customer-dashboard"
                      className="flex-shrink-0 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium text-xs transition-colors"
                    >
                      {language === 'es' ? 'Subir' : 'Upload'}
                    </a>
                  </div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      {language === 'es' ? '4 de 7 documentos subidos' : '4 of 7 documents uploaded'}
                    </span>
                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">57%</span>
                  </div>
                  <div className="w-full bg-amber-100 dark:bg-amber-900/30 rounded-full h-1.5">
                    <div className="bg-amber-600 dark:bg-amber-500 h-1.5 rounded-full" style={{ width: '57%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* What's included */}
            <div className="mb-10">
              <div className="mb-5">
                <p className="text-xs font-semibold text-candosa-orange uppercase tracking-widest mb-1">
                  {language === 'es' ? 'Lo que incluye' : "What's included"}
                </p>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {language === 'es' ? 'Todo lo que el cumplimiento español requiere.' : 'Everything Spanish compliance requires.'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(language === 'es' ? [
                  { icon: ReceiptText, title: 'Facturación Certificada Veri*factu', desc: 'Cada factura con huella única, encadenada y reportada a la AEAT en tiempo real automáticamente.' },
                  { icon: Upload, title: 'Procesamiento de Documentos con IA', desc: 'Foto o archivo — nuestra IA lee, extrae y categoriza facturas y recibos al instante.' },
                  { icon: FileText, title: 'Declaraciones Fiscales Automáticas', desc: 'Modelo 303, 390, 111, 200 — preparados y presentados a tiempo, siempre.' },
                  { icon: Lock, title: 'Archivo Seguro de 4 Años', desc: 'Cada documento cifrado y conservado el período legal, accesible con un clic.' },
                  { icon: Bell, title: 'Calendario de Cumplimiento', desc: 'Alertas automáticas antes de cada plazo fiscal español. Nunca más pierdas un trámite.' },
                  { icon: Zap, title: 'Reporte en Tiempo Real (SII)', desc: 'Presentación de libros de IVA SII para grandes empresas — dentro de la ventana obligatoria de 4 días.' },
                ] : [
                  { icon: ReceiptText, title: 'Veri*factu-Certified Invoicing', desc: 'Every invoice automatically fingerprinted, chained, and reported to the AEAT in real time.' },
                  { icon: Upload, title: 'AI Document Processing', desc: 'Photo or file — our AI reads, extracts, and categorises invoices and receipts instantly.' },
                  { icon: FileText, title: 'Automated Tax Filings', desc: 'Modelo 303, 390, 111, 200 — prepared and submitted on time, every time.' },
                  { icon: Lock, title: '4-Year Secure Archive', desc: 'Every document encrypted and retained for the legally required period, one click away.' },
                  { icon: Bell, title: 'Compliance Calendar', desc: 'Automated alerts before every Spanish tax deadline. Never miss a filing window again.' },
                  { icon: Zap, title: 'Real-Time Reporting (SII)', desc: 'SII VAT ledger submission for large companies — within the mandatory 4-day window.' },
                ]).map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:border-candosa-orange/30 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-3">
                      <Icon size={18} className="text-candosa-orange" />
                    </div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Who this covers */}
            <div className="mb-10">
              <div className="mb-5">
                <p className="text-xs font-semibold text-candosa-orange uppercase tracking-widest mb-1">
                  {language === 'es' ? '¿Para quién?' : 'Who this covers'}
                </p>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {language === 'es' ? 'Diseñado para todo tipo de negocio en España.' : 'Built for every kind of Spanish business.'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(language === 'es' ? [
                  { icon: Briefcase, title: 'Autónomos y Freelancers', tags: ['Modelo 303', 'IRPF', 'Veri*factu'] },
                  { icon: ShoppingCart, title: 'Negocios Digitales', tags: ['IVA transfronterizo', 'E-commerce', 'OSS'] },
                  { icon: Users, title: 'Pequeñas Empresas (PYMEs)', tags: ['Modelo 200', 'Nóminas', 'SII'] },
                  { icon: Building2, title: 'Inmobiliarias e Inversores', tags: ['Rentas de alquiler', 'ITP/AJD', 'Arrendamientos'] },
                ] : [
                  { icon: Briefcase, title: 'Autónomos & Freelancers', tags: ['Modelo 303', 'IRPF', 'Veri*factu'] },
                  { icon: ShoppingCart, title: 'Digital Businesses', tags: ['Cross-border VAT', 'E-commerce', 'OSS'] },
                  { icon: Users, title: 'Small Companies (PYMEs)', tags: ['Modelo 200', 'Nóminas', 'SII'] },
                  { icon: Building2, title: 'Real Estate & Investors', tags: ['Rental income', 'ITP/AJD', 'Commercial leases'] },
                ]).map(({ icon: Icon, title, tags }) => (
                  <div key={title} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-3">
                      <Icon size={18} className="text-gray-500 dark:text-gray-400" />
                    </div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">{title}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">{tag}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* How it works */}
            <div className="mb-10">
              <div className="mb-5">
                <p className="text-xs font-semibold text-candosa-orange uppercase tracking-widest mb-1">
                  {language === 'es' ? 'Cómo funciona' : 'How it works'}
                </p>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {language === 'es' ? 'En marcha en 24 horas.' : 'Up and running in 24 hours.'}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(language === 'es' ? [
                  { n: '01', title: 'Sube tus documentos', body: 'Envía fotos o archivos de tus facturas, recibos y extractos bancarios. Nuestra IA lo lee y categoriza todo al instante. Tu gestor dedicado revisa y aprueba.' },
                  { n: '02', title: 'Tu gestor lo revisa', body: 'Un gestor certificado revisa cada declaración antes de presentarla. Recibirás notificaciones cuando algo se presente o necesite tu atención.' },
                  { n: '03', title: 'Nosotros nos encargamos del resto', body: 'Declaraciones fiscales, informes Veri*factu, calendario de cumplimiento, archivo seguro. Tú te centras en tu negocio, nosotros en los plazos.' },
                ] : [
                  { n: '01', title: 'Upload your documents', body: 'Send photos or files of your invoices, receipts, and bank statements. Our AI reads and categorises everything instantly. Your dedicated gestor reviews and approves.' },
                  { n: '02', title: 'Your gestor reviews', body: 'A certified gestor reviews every filing before submission. You get notifications when anything is filed or needs your attention.' },
                  { n: '03', title: 'We handle everything else', body: 'Tax filings, Veri*factu reporting, compliance calendar, secure archive. You focus on your business, we focus on the deadlines.' },
                ]).map(({ n, title, body }) => (
                  <div key={n} className="flex gap-4">
                    <div className="text-4xl font-black text-gray-200 dark:text-gray-700 select-none leading-none flex-shrink-0">{n}</div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gray-900 dark:bg-gray-800 rounded-xl p-8 text-center">
              <h2 className="text-xl font-bold text-white mb-2">
                {language === 'es' ? '¿Listo para dejar de preocuparte por los impuestos?' : 'Ready to stop worrying about Spanish taxes?'}
              </h2>
              <p className="text-sm text-gray-400 mb-6 max-w-lg mx-auto">
                {language === 'es'
                  ? 'Dedícate a crecer tu negocio. Nosotros nos encargamos de la fiscalidad, la contabilidad y las nóminas.'
                  : 'Focus on growing your business. We handle tax, accounting, and payroll — so you never miss a deadline.'
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href="/messages"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg font-medium text-sm transition-colors"
                >
                  <MessageCircle size={16} />
                  {language === 'es' ? 'Hablar con mi gestor' : 'Message my gestor'}
                  <ArrowRight size={14} />
                </a>
                <a
                  href="/customer-dashboard"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium text-sm transition-colors"
                >
                  <Upload size={16} />
                  {language === 'es' ? 'Subir documentos' : 'Upload documents'}
                </a>
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* Chat Popup */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col z-50 animate-in slide-in-from-bottom-4 duration-200">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <MessageCircle size={20} />
              </div>
              <div>
                <h3 className="font-semibold">{language === 'es' ? 'Soporte Candosa' : 'Candosa Support'}</h3>
                <p className="text-xs text-blue-100">{language === 'es' ? 'En línea ahora' : 'Online now'}</p>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="p-1 hover:bg-white/20 rounded transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
            <div className="flex gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageCircle size={16} className="text-white" />
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg rounded-tl-none p-3 max-w-[80%] shadow-sm">
                <p className="text-sm text-gray-900 dark:text-white">
                  {language === 'es' ? '¡Hola! 👋 ¿Cómo podemos ayudarle hoy?' : 'Hello! 👋 How can we help you today?'}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 px-2">{language === 'es' ? 'Preguntas frecuentes:' : 'Quick questions:'}</p>
              <button className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-left p-3 rounded-lg text-sm text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 transition-colors">
                {language === 'es' ? '¿Cómo subo documentos?' : 'How do I upload documents?'}
              </button>
              <button className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-left p-3 rounded-lg text-sm text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 transition-colors">
                {language === 'es' ? '¿Cuándo vence mi presentación fiscal?' : 'When is my tax filing due?'}
              </button>
              <button className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-left p-3 rounded-lg text-sm text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 transition-colors">
                {language === 'es' ? 'Hablar con un agente' : 'Speak to an agent'}
              </button>
            </div>
          </div>
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-b-lg">
            <div className="flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder={language === 'es' ? 'Escriba su mensaje...' : 'Type your message...'}
                className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button onClick={() => chatMessage.trim() && setChatMessage('')} className="px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg transition-colors flex items-center justify-center">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Support Button */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center group z-50"
        aria-label={language === 'es' ? 'Soporte' : 'Support'}
      >
        {isChatOpen ? <X size={24} className="group-hover:scale-110 transition-transform" /> : <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />}
      </button>

      {/* AI Chat Modal */}

    </div>
  );
};
