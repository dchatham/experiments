import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, FileCheck, Receipt, Shield, Briefcase, TrendingUp,
  Menu, X, AlertTriangle, Download, CreditCard,
  ExternalLink, Check, ChevronDown, ChevronUp, MessageCircle, CalendarDays,
} from 'lucide-react';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';

const navigationItems = [
  {
    id: 'dashboard',
    title: { en: 'Dashboard', es: 'Panel' },
    icon: <Building2 size={20} />,
    path: '/customer-dashboard',
  },
  {
    id: 'compliance',
    title: { en: 'Compliance & Annual Reports', es: 'Cumplimiento' },
    icon: <FileCheck size={20} />,
    path: '/services/compliance',
  },
  {
    id: 'accounting',
    title: { en: 'Accounting for Compliance', es: 'Contabilidad' },
    icon: <Receipt size={20} />,
    path: '/services/accounting',
  },
  {
    id: 'insurance',
    title: { en: 'Business Insurance', es: 'Seguro Empresarial' },
    icon: <Shield size={20} />,
    path: '/services/insurance',
  },
  {
    id: 'affiliates',
    title: { en: 'Business Services', es: 'Servicios' },
    icon: <Briefcase size={20} />,
    path: '/services/affiliates',
  },
  {
    id: 'einvoicing',
    title: { en: 'E-Invoicing Platform', es: 'Facturación Electrónica' },
    icon: <TrendingUp size={20} />,
    path: '/services/einvoicing',
  },
];

const invoices = [
  { id: 'INV-007', label: 'Invoice #007 – Dec 2025', date: 'Dec 1, 2025', amount: '€ 136.00', plan: 'Autonomo' },
  { id: 'INV-006', label: 'Invoice #006 – Nov 2025', date: 'Nov 1, 2025', amount: '€ 136.00', plan: 'Autonomo' },
  { id: 'INV-005', label: 'Invoice #005 – Oct 2025', date: 'Oct 1, 2025', amount: '€ 136.00', plan: 'Autonomo' },
  { id: 'INV-004', label: 'Invoice #004 – Sep 2025', date: 'Sep 1, 2025', amount: '€ 136.00', plan: 'Autonomo' },
  { id: 'INV-003', label: 'Invoice #003 – Aug 2025', date: 'Aug 1, 2025', amount: '€ 136.00', plan: 'Autonomo' },
  { id: 'INV-002', label: 'Invoice #002 – Jul 2025', date: 'Jul 1, 2025', amount: '€ 136.00', plan: 'Autonomo' },
  { id: 'INV-001', label: 'Invoice #001 – Jun 2025', date: 'Jun 1, 2025', amount: '€ 136.00', plan: 'Autonomo' },
];

const cancelReasons = [
  { id: 'cease', en: 'I want to cease my company', es: 'Quiero cesar mi empresa' },
  { id: 'migrate', en: 'I want to migrate to another Gestoria', es: 'Quiero migrar a otra Gestoría' },
  { id: 'unsatisfied', en: "I'm not satisfied with the service", es: 'No estoy satisfecho con el servicio' },
  { id: 'other', en: 'Other (please specify)', es: 'Otro (especifique)' },
];

type ModalStep = 'reason' | 'date' | 'pending' | 'sign' | 'success';

export const ChurnedClient: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'plan' | 'notifications'>('plan');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<ModalStep>('reason');
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [otherText, setOtherText] = useState('');
  const [ceasingDate, setCeasingDate] = useState('');
  const [allChecked, setAllChecked] = useState(false);
  const [ceasingRequested, setCeasingRequested] = useState(false);

  const t = (en: string, es: string) => language === 'en' ? en : es;

  const openModal = () => {
    setModalStep('reason');
    setSelectedReason('');
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);
  const completeCeasing = () => { setCeasingRequested(true); setModalOpen(false); };

  const progressByStep: Record<ModalStep, number> = {
    reason: 33,
    date: 66,
    pending: 100,
    sign: 90,
    success: 100,
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transform transition-transform duration-200 ${isNavOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 lg:flex`}>
        {/* Logo */}
        <div className="p-6 pb-4">
          <img
            src={theme === 'dark' ? candosaLogoDark : candosaLogo}
            alt="Candosa"
            className="h-8"
          />
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-4 space-y-1">
          {navigationItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
            >
              <span className="text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300">
                {item.icon}
              </span>
              {item.title[language]}
            </button>
          ))}
        </nav>

        {/* Footer user */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-sm font-semibold text-gray-700 dark:text-gray-300 shrink-0">
              OR
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">Olivia Rhye</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">olivia@untitledui.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isNavOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setIsNavOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-6 h-16 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <button className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setIsNavOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={() => setLanguage(l => l === 'en' ? 'es' : 'en')}
              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {language === 'en' ? 'ES' : 'EN'}
            </button>
            <ThemeToggle />
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 py-8 px-8 max-w-5xl">
          {/* Page heading + tabs */}
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-5">
              {t('Account', 'Cuenta')}
            </h1>
            <div className="inline-flex items-center gap-0.5 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
              {(['profile', 'plan', 'notifications'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors ${
                    activeTab === tab
                      ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm border border-gray-200 dark:border-gray-600'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  {tab === 'profile' ? t('Profile', 'Perfil') : tab === 'plan' ? t('Plan', 'Plan') : t('Notifications', 'Notificaciones')}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'plan' && (
            <div className="space-y-8">
              {/* Alert banner — only shown after ceasing request submitted */}
              {ceasingRequested && <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
                <AlertTriangle size={20} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                    {t('Company ceasing in progress', 'Cese de empresa en curso')}
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">
                    {t(
                      'Your company ceasing request has been received. We\'ll handle all formalities and contact you once processed.',
                      'Hemos recibido tu solicitud de cese. Nos encargaremos de todos los trámites y nos pondremos en contacto contigo una vez procesado.'
                    )}
                  </p>
                </div>
              </div>}

              {/* Plan + Payment row */}
              <div className="grid grid-cols-2 gap-6">
                {/* Pricing tier card */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm relative">
                  <div className="mb-1">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">Autonomo</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                    {t('VAT included. No hidden costs.', 'IVA incluido. Sin costes ocultos.')}
                  </p>
                  <div className="flex items-end gap-1.5">
                    <span className="text-5xl font-semibold tracking-tight text-gray-900 dark:text-white">€136</span>
                    <span className="text-base font-medium text-gray-500 dark:text-gray-400 mb-1">
                      {t('per month', 'por mes')}
                    </span>
                  </div>
                  <button
                    onClick={openModal}
                    disabled={ceasingRequested}
                    className="absolute top-6 right-6 px-3.5 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {t('Manage', 'Gestionar')}
                  </button>
                </div>

                {/* Payment method card */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm relative flex flex-col justify-between">
                  <div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white mb-0.5">
                      {t('Payment method', 'Método de pago')}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t('Change how you pay for your plan.', 'Cambia cómo pagas tu plan.')}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 mt-6">
                    <div className="w-14 h-10 bg-blue-600 rounded-md flex items-center justify-center shrink-0">
                      <CreditCard size={20} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('Card ending in 1234', 'Tarjeta terminada en 1234')}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">billing@untitledui.com</p>
                    </div>
                  </div>
                  <button className="absolute top-6 right-6 px-3.5 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                    {t('Manage', 'Gestionar')}
                  </button>
                </div>
              </div>

              {/* Billing & invoicing table */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {t('Billing and invoicing', 'Facturación')}
                  </h2>
                  <button className="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                    <Download size={16} />
                    {t('Download all', 'Descargar todo')}
                  </button>
                </div>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
                  {/* Table header */}
                  <div className="grid grid-cols-[1fr_130px_100px_120px_110px] border-b border-gray-200 dark:border-gray-700">
                    <div className="px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      {t('Invoice', 'Factura')} <ChevronUp size={12} />
                    </div>
                    <div className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      {t('Billing date', 'Fecha')} <ChevronDown size={12} />
                    </div>
                    <div className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      {t('Status', 'Estado')} <ChevronUp size={12} />
                    </div>
                    <div className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      {t('Amount', 'Importe')} <ChevronUp size={12} />
                    </div>
                    <div className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      {t('Plan', 'Plan')} <ChevronUp size={12} />
                    </div>
                  </div>
                  {/* Rows */}
                  {invoices.map((inv, i) => (
                    <div
                      key={inv.id}
                      className={`grid grid-cols-[1fr_130px_100px_120px_110px] items-center border-b border-gray-100 dark:border-gray-700 last:border-b-0 ${i % 2 === 0 ? '' : ''}`}
                    >
                      <div className="px-5 py-4 flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
                          <FileCheck size={16} className="text-gray-500 dark:text-gray-400" />
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{inv.label}</span>
                      </div>
                      <div className="px-6 py-4">
                        <span className="text-sm text-gray-600 dark:text-gray-400">{inv.date}</span>
                      </div>
                      <div className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700">
                          <Check size={10} />
                          {t('Paid', 'Pagado')}
                        </span>
                      </div>
                      <div className="px-6 py-4">
                        <span className="text-sm text-gray-600 dark:text-gray-400">{inv.amount}</span>
                      </div>
                      <div className="px-6 py-4">
                        <span className="text-sm text-gray-600 dark:text-gray-400">{inv.plan}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="text-sm text-gray-500 dark:text-gray-400">{t('Profile settings coming soon.', 'Configuración de perfil próximamente.')}</div>
          )}
          {activeTab === 'notifications' && (
            <div className="text-sm text-gray-500 dark:text-gray-400">{t('Notification preferences coming soon.', 'Preferencias de notificaciones próximamente.')}</div>
          )}
        </main>
      </div>

      {/* Manage plan modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900">
          {/* Modal header */}
          <div className="flex items-center justify-between px-6 h-[72px] border-b border-gray-200 dark:border-gray-800 relative">
            <div className="flex-1" />
            <p className="flex-1 text-center text-base font-semibold text-gray-900 dark:text-white">
              {t('Manage plan', 'Gestionar plan')}
            </p>
            <div className="flex-1 flex justify-end">
              <button onClick={closeModal} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <X size={20} />
              </button>
            </div>
            {/* Progress bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700">
              <div
                className="h-1 bg-gray-900 dark:bg-white transition-all duration-300"
                style={{ width: `${progressByStep[modalStep]}%` }}
              />
            </div>
          </div>

          {/* Modal body */}
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 overflow-y-auto">

            {/* Step 1: Reason */}
            {modalStep === 'reason' && (
              <div className="w-full max-w-[800px]">
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                    {t('What would you like to do?', '¿Qué te gustaría hacer?')}
                  </h2>
                  <div className="space-y-3">
                    {cancelReasons.map(reason => (
                      <div key={reason.id}>
                        <button
                          onClick={() => setSelectedReason(reason.id)}
                          className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
                            selectedReason === reason.id
                              ? 'border-gray-900 dark:border-white bg-white dark:bg-gray-800'
                              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                            selectedReason === reason.id
                              ? 'border-gray-900 dark:border-white'
                              : 'border-gray-400 dark:border-gray-500'
                          }`}>
                            {selectedReason === reason.id && (
                              <div className="w-2 h-2 rounded-full bg-gray-900 dark:bg-white" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                            {reason[language]}
                          </span>
                        </button>
                        {reason.id === 'other' && selectedReason === 'other' && (
                          <textarea
                            autoFocus
                            value={otherText}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setOtherText(e.target.value)}
                            placeholder={t('Please describe your reason…', 'Por favor, describe tu motivo…')}
                            rows={3}
                            className="mt-2 w-full px-4 py-3 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:ring-offset-0 resize-none"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 1b: Ceasing date */}
            {modalStep === 'date' && (
              <div className="w-full max-w-[480px] flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
                  <CalendarDays size={24} className="text-gray-600 dark:text-gray-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {t('When do you want to cease your company?', '¿Cuándo quieres cesar tu empresa?')}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                  {t(
                    'Select the date you would like the ceasing process to begin.',
                    'Selecciona la fecha en la que deseas iniciar el proceso de cese.'
                  )}
                </p>
                <div className="w-full text-left">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    {t('Ceasing date', 'Fecha de cese')}
                  </label>
                  <input
                    type="date"
                    value={ceasingDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCeasingDate(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:ring-offset-0 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Step 1c: Team will contact — non-cease reasons */}
            {modalStep === 'pending' && (
              <div className="w-full max-w-[480px] flex flex-col items-center text-center py-8">
                <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
                  <MessageCircle size={28} className="text-gray-600 dark:text-gray-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  {t("We'll be in touch soon", 'Nos pondremos en contacto pronto')}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-4">
                  {t(
                    "One of our team members will reach out to you before we proceed. We want to make sure we understand your situation and explore all options.",
                    'Uno de nuestros gestores se pondrá en contacto contigo antes de continuar. Queremos asegurarnos de entender tu situación y explorar todas las opciones.'
                  )}
                </p>
                <div className="w-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-left">
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-1">
                    {t('Document signing is on hold', 'La firma del documento está en espera')}
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    {t(
                      "You won't be able to sign the cancellation document until a team member has spoken with you.",
                      'No podrás firmar el documento de cancelación hasta que un gestor haya hablado contigo.'
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Sign document */}
            {modalStep === 'sign' && (
              <div className="w-full max-w-[800px]">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white text-center mb-6">
                  {t('Sign company ceasing document', 'Firmar documento de cese de empresa')}
                </h2>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                  {/* Document preview */}
                  <div className="relative bg-white dark:bg-gray-900 rounded-xl p-8 shadow-sm min-h-64 overflow-hidden">
                    <p className="text-center text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
                      Escrito de Cancelación de Servicio
                    </p>
                    <p className="text-right text-xs text-gray-500 dark:text-gray-400 mb-6">
                      En Madrid a 01/01/2026
                    </p>
                    <div className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                      <p className="font-semibold">Datos del Cliente</p>
                      <p><span className="font-semibold">Nombre del Cliente:</span></p>
                      <p><span className="font-semibold">DNI/NIF:</span></p>
                      <p><span className="font-semibold">Dirección:</span></p>
                      <p><span className="font-semibold">Teléfono:</span></p>
                      <div className="mt-4">
                        <p className="font-semibold">Datos del Proveedor</p>
                        <p><span className="font-semibold">Nombre de la Empresa:</span> LBFY SOLUTION SL</p>
                        <p><span className="font-semibold">Dirección:</span> Paseo de la Castellana, 194 28046 Madrid.</p>
                        <p><span className="font-semibold">CIF:</span> B67689505</p>
                        <p><span className="font-semibold">Teléfono de Contacto:</span> 688759986</p>
                        <p><span className="font-semibold">Correo Electrónico:</span> administracion@liberfy.es</p>
                      </div>
                      <div className="mt-4">
                        <p className="font-semibold">Objeto del Documento</p>
                      </div>
                    </div>
                    {/* Blur fade + signer badge */}
                    <div className="absolute bottom-0 left-0 right-0">
                      <div className="h-20 bg-gradient-to-t from-white dark:from-gray-900 to-transparent" />
                      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm px-6 pb-5 pt-1 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-lime-400 flex items-center justify-center text-sm font-black text-gray-900 shrink-0">Y/</div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{t('You Sign Document', 'Tú firmas el documento')}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">3 March, 2026</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Checkbox */}
                <button
                  onClick={() => setAllChecked(c => !c)}
                  className="flex items-center gap-3 mt-4 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${allChecked ? 'bg-primary-600 border-primary-600' : 'border-gray-300 dark:border-gray-600'}`}>
                    {allChecked && <Check size={12} className="text-white" />}
                  </div>
                  {t('I have read and agree to the document above', 'He leído y acepto el documento anterior')}
                </button>
              </div>
            )}

            {/* Step 3: Success */}
            {modalStep === 'success' && (
              <div className="w-full max-w-[800px] flex flex-col items-center text-center py-12">
                <div className="relative mb-6">
                  <div className="w-32 h-32 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-sm flex items-center justify-center">
                        <Check size={20} className="text-gray-700 dark:text-gray-300" />
                      </div>
                    </div>
                  </div>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {t('Company ceasing request sent', 'Solicitud de cese enviada')}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                  {t(
                    "We'll deal with all the formalities and come back to you once processed",
                    'Nos encargaremos de todos los trámites y nos pondremos en contacto contigo una vez procesado'
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Modal footer */}
          <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="flex justify-end px-6 py-4">
              {modalStep === 'reason' && (
                <button
                  onClick={() => {
                    if (!selectedReason) return;
                    setModalStep(selectedReason === 'cease' ? 'date' : 'pending');
                  }}
                  disabled={!selectedReason || (selectedReason === 'other' && !otherText.trim())}
                  className="px-5 py-2.5 text-base font-semibold text-white bg-gray-900 dark:bg-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {t('Continue', 'Continuar')}
                </button>
              )}
              {modalStep === 'date' && (
                <button
                  onClick={() => setModalStep('sign')}
                  disabled={!ceasingDate}
                  className="px-5 py-2.5 text-base font-semibold text-white bg-gray-900 dark:bg-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {t('Continue', 'Continuar')}
                </button>
              )}
              {modalStep === 'pending' && (
                <button
                  onClick={completeCeasing}
                  className="px-5 py-2.5 text-base font-semibold text-white bg-gray-900 dark:bg-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
                >
                  {t('Got it', 'Entendido')}
                </button>
              )}
              {modalStep === 'sign' && (
                <button
                  onClick={() => allChecked && setModalStep('success')}
                  disabled={!allChecked}
                  className="flex items-center gap-2 px-5 py-2.5 text-base font-semibold text-white bg-gray-900 dark:bg-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {t('Sign the document', 'Firmar el documento')}
                  <ExternalLink size={16} />
                </button>
              )}
              {modalStep === 'success' && (
                <button
                  onClick={completeCeasing}
                  className="px-5 py-2.5 text-base font-semibold text-white bg-gray-900 dark:bg-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
                >
                  {t('Done', 'Hecho')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
