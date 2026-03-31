import React, { useState } from 'react';
import candosaLogo from '../images/candosa_logo.svg';

const pages = [
  {
    path: '/home',
    name: { en: 'Marketing Homepage', es: 'Página de Inicio' },
    description: { en: 'candosa.com company formation marketing page', es: 'Página de marketing para creación de empresas' },
    lastModified: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    created: { en: 'Sep 1, 2025', es: '1 Sep, 2025' },
    audience: 'business',
    thumbnail: '🏠'
  },
  {
    path: '/landing',
    name: { en: 'Landing Page', es: 'Página de Aterrizaje' },
    description: { en: 'Verifactu / Spanish tax compliance landing page', es: 'Página de cumplimiento fiscal español y Veri*factu' },
    lastModified: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    created: { en: 'Sep 1, 2025', es: '1 Sep, 2025' },
    audience: 'business',
    thumbnail: '📋'
  },
  {
    path: '/homepage_spain',
    name: { en: 'Homepage Spain', es: 'Homepage España' },
    description: { en: 'Liberfy-inspired homepage — empathy-led, segment-focused, with testimonials', es: 'Homepage estilo Liberfy — empática, segmentada, con testimonios' },
    lastModified: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    created: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    audience: 'business',
    thumbnail: '🚀'
  },
  {
    path: '/designSystem',
    name: { en: 'Design System', es: 'Sistema de Diseño' },
    description: { en: 'Component library and design tokens', es: 'Biblioteca de componentes y tokens de diseño' },
    lastModified: { en: 'Sep 1, 2025', es: '1 Sep, 2025' },
    created: { en: 'Sep 1, 2025', es: '1 Sep, 2025' },
    audience: 'internal',
    thumbnail: '🎨'
  },
  {
    path: '/tax-filing',
    name: { en: 'Tax Filing & Customer Portal', es: 'Presentación de Impuestos y Portal del Cliente' },
    description: { en: 'Document upload, exception handling, and tax filing', es: 'Carga de documentos, manejo de excepciones y presentación de impuestos' },
    lastModified: { en: 'Feb 1, 2026', es: '1 Feb, 2026' },
    created: { en: 'Jan 14, 2026', es: '14 Ene, 2026' },
    audience: 'customer',
    thumbnail: '📄'
  },
  {
    path: '/tax-filing/review',
    name: { en: 'Tax Filing Review', es: 'Revisión de Presentación de Impuestos' },
    description: { en: 'Review and submit documents to HMRC', es: 'Revisar y enviar documentos a HMRC' },
    lastModified: { en: 'Feb 1, 2026', es: '1 Feb, 2026' },
    created: { en: 'Jan 16, 2026', es: '16 Ene, 2026' },
    audience: 'customer',
    thumbnail: '✅'
  },
  {
    path: '/dashboard',
    name: { en: 'Dashboard', es: 'Panel de Control' },
    description: { en: 'Client management with Sankey flow visualization', es: 'Gestión de clientes con visualización de flujo Sankey' },
    lastModified: { en: 'Feb 1, 2026', es: '1 Feb, 2026' },
    created: { en: 'Feb 1, 2023', es: '1 Feb, 2023' },
    audience: 'internal',
    thumbnail: '📊'
  },
  {
    path: '/messages',
    name: { en: 'Messages', es: 'Mensajes' },
    description: { en: 'Customer communication and messaging hub', es: 'Centro de comunicación y mensajería con clientes' },
    lastModified: { en: 'Feb 1, 2026', es: '1 Feb, 2026' },
    created: { en: 'Feb 1, 2026', es: '1 Feb, 2026' },
    audience: 'internal',
    thumbnail: '💬'
  },
  {
    path: '/whatsapp',
    name: { en: 'WhatsApp Simulator', es: 'Simulador de WhatsApp' },
    description: { en: 'WhatsApp conversation simulation and messaging UI', es: 'Simulación de conversación y UI de mensajería por WhatsApp' },
    lastModified: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    created: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    audience: 'business',
    thumbnail: '📱'
  },
  {
    path: '/tiktok-ad',
    name: { en: 'TikTok Ad', es: 'Anuncio TikTok' },
    description: { en: 'TikTok mobile ad mockup with Candosa branding', es: 'Mockup de anuncio TikTok móvil con marca Candosa' },
    lastModified: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    created: { en: 'Feb 23, 2026', es: '23 Feb, 2026' },
    audience: 'business',
    thumbnail: '🎵'
  },
];

export const AboutPage: React.FC = () => {
  const [language, setLanguage] = useState<'en' | 'es'>('en');

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <a href="/">
              <img src={candosaLogo} alt="Candosa" className="h-8 sm:h-10" />
            </a>
            
            {/* Language Toggle - Minimal */}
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
          </div>
        </div>
      </header>

      {/* Hub Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {language === 'en' ? 'flows' : 'flujos'}
          </h1>
        </div>

        {/* Table View */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            <div className="col-span-4">
              {language === 'en' ? 'Name' : 'Nombre'}
            </div>
            <div className="col-span-2">
              {language === 'en' ? 'Audience' : 'Audiencia'}
            </div>
            <div className="col-span-3">
              {language === 'en' ? 'Last modified' : 'Última modificación'}
            </div>
            <div className="col-span-2">
              {language === 'en' ? 'Created' : 'Creado'}
            </div>
            <div className="col-span-1">
              {language === 'en' ? 'Owner' : 'Propietario'}
            </div>
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {pages.map((page) => (
              <a
                key={page.path}
                href={page.path}
                className="grid grid-cols-12 gap-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors group"
              >
                {/* Name with Thumbnail */}
                <div className="col-span-4 flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-2xl flex-shrink-0">
                    {page.thumbnail}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white group-hover:text-candosa-orange dark:group-hover:text-candosa-orange/80 transition-colors truncate">
                      {page.name[language]}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {page.description[language]}
                    </div>
                  </div>
                </div>

                {/* Audience */}
                <div className="col-span-2 flex items-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    page.audience === 'customer' ? 'bg-candosa-orange/10 dark:bg-candosa-orange/20/40 text-candosa-orange dark:text-candosa-orange/70' :
                    page.audience === 'business' ? 'bg-candosa-orange/10 text-candosa-orange' :
                    'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {page.audience}
                  </span>
                </div>

                {/* Last Modified */}
                <div className="col-span-3 flex items-center text-sm text-gray-600 dark:text-gray-400">
                  {page.lastModified[language]}
                </div>

                {/* Created */}
                <div className="col-span-2 flex items-center text-sm text-gray-600 dark:text-gray-400">
                  {page.created[language]}
                </div>

                {/* Owner */}
                <div className="col-span-1 flex items-center">
                  <div className="w-6 h-6 bg-candosa-orange rounded-full flex items-center justify-center text-white text-xs font-medium">
                    DC
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
