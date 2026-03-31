import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, MapPin, Globe, Phone,
  ChevronRight, Shield, Menu, X, FileCheck,
  Receipt, TrendingUp, Briefcase, UserCircle, MessageCircle, Send, Settings,
  MoreVertical, Sun, Moon
} from 'lucide-react';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';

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
    available: false
  }
];

export const BusinessProfile: React.FC = () => {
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
                    item.available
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
                  {item.available && (
                    <ChevronRight size={16} className="flex-shrink-0 text-gray-400" />
                  )}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className={`flex-1 overflow-y-auto w-full transition-all duration-300 ${isNavOpen ? 'lg:ml-64' : 'lg:ml-64'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm mb-6">
              <a href="/customer-dashboard" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                Dashboard
              </a>
              <ChevronRight size={16} className="text-gray-400" />
              <span className="text-gray-900 dark:text-white font-medium">Business Profile</span>
            </nav>

            <div className="max-w-4xl mx-auto">
              {/* Business Info */}
              <div className="space-y-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">TechStart SL</h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    {language === 'es' ? 'Información de su empresa' : 'Your company information'}
                  </p>
                </div>

                {/* Update Banner */}
                <div className="bg-candosa-orange/5 dark:bg-candosa-orange/10 border border-candosa-orange/20 dark:border-candosa-orange/20 rounded-lg p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {language === 'es' ? '¿Necesita actualizar la información de su empresa?' : 'Need to update your business information?'}
                      </h3>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {language === 'es'
                          ? 'Mantenga la información de su empresa actualizada para garantizar el cumplimiento.'
                          : 'Keep your company information up to date to ensure compliance.'
                        }
                      </p>
                    </div>
                    <button className="px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg font-medium text-sm transition-colors whitespace-nowrap">
                      {language === 'es' ? 'Actualizar mi información' : 'Update my info'}
                    </button>
                  </div>
                </div>

                {/* General Information */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                    {language === 'es' ? 'Información General' : 'General Information'}
                  </h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                          {language === 'es' ? 'Nombre Legal' : 'Legal Name'}
                        </label>
                        <p className="text-gray-900 dark:text-white">TechStart SL</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                          {language === 'es' ? 'Tipo de Entidad' : 'Entity Type'}
                        </label>
                        <p className="text-gray-900 dark:text-white">Limited Liability Company</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                          {language === 'es' ? 'Provincia de Formación' : 'Formation Province'}
                        </label>
                        <p className="text-gray-900 dark:text-white">Madrid</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                          {language === 'es' ? 'Fecha de Formación' : 'Formation Date'}
                        </label>
                        <p className="text-gray-900 dark:text-white">10 de febrero de 2026</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                        {language === 'es' ? 'Dirección Registrada' : 'Registered Address'}
                      </label>
                      <div className="flex items-start gap-2">
                        <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                        <p className="text-gray-900 dark:text-white">
                          Calle Gran Vía, 28<br />
                          Planta 5, Oficina 12<br />
                          28013 Madrid, España
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                          {language === 'es' ? 'Teléfono' : 'Phone'}
                        </label>
                        <div className="flex items-center gap-2">
                          <Phone size={16} className="text-gray-400" />
                          <p className="text-gray-900 dark:text-white">+34 91 234 5678</p>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                          {language === 'es' ? 'Sitio Web' : 'Website'}
                        </label>
                        <div className="flex items-center gap-2">
                          <Globe size={16} className="text-gray-400" />
                          <p className="text-gray-900 dark:text-white">www.meridianbg.es</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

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
