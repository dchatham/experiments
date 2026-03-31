import React, { useState } from 'react';
import { ThemeToggle } from '../components';
import foxHoldingDoc from '../images/FoxHoldingDoc.svg';
import oneFox from '../images/one-fox.svg';
import foxReadingDoc from '../images/FoxReadingDoc.svg';
import foxGroupReading from '../images/foxGroupReading.svg';
import accountingFox from '../images/accountingFox.svg';
import oopsFox from '../images/OopsFox.svg';
import oopsFox2 from '../images/OopsFox2.svg';
import foxOnLaptop from '../images/FoxOnLaptop.svg';
import {
  Mail, Search, Check, X, AlertCircle, Info, Star, Heart, Download, Upload,
  Settings, User, Calendar, Clock, MapPin, Phone, Zap, Shield,
  TrendingUp, Package, CreditCard, ShoppingCart, Eye, Edit,
  Trash2, Plus, Minus, ArrowRight, ArrowLeft, ExternalLink, Copy, FileText,
  MoreHorizontal, FileSearch, ChevronRight
} from 'lucide-react';
import {
  Button,
  Input,
  Badge,
  Avatar,
  Checkbox,
  Toggle,
  Alert,
  Modal,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
  TableSkeletonRow,
  Tabs,
  TabsList,
  TabItem,
  TabContent,
  Pagination,
  Typography,
} from '../components';

const tenets = [
  {
    title: { en: 'Client Context over Navigation', es: 'Contexto del Cliente sobre Navegación' },
    description: {
      en: 'Surface client details where agents work instead of forcing navigation to separate pages.',
      es: 'Muestra detalles del cliente donde trabajan los agentes en lugar de forzar la navegación a páginas separadas.'
    }
  },
  {
    title: { en: 'Progressive Disclosure', es: 'Divulgación Progresiva' },
    description: {
      en: 'Show essential status at a glance, reveal detailed information on demand.',
      es: 'Muestra el estado esencial de un vistazo, revela información detallada bajo demanda.'
    }
  },
  {
    title: { en: 'Workflow Transparency', es: 'Transparencia del Flujo de Trabajo' },
    description: {
      en: 'Display real filing status and blockers like exceptions and stagnant time prominently.',
      es: 'Muestra el estado real de presentación y bloqueos como excepciones y tiempo estancado de manera prominente.'
    }
  },
  {
    title: { en: 'Proactive Guidance', es: 'Orientación Proactiva' },
    description: {
      en: 'Surface what agents need to do next based on client status and pending exceptions.',
      es: 'Presenta lo que los agentes necesitan hacer a continuación según el estado del cliente y las excepciones pendientes.'
    }
  },
  {
    title: { en: 'Intentional Pauses', es: 'Pausas Intencionales' },
    description: {
      en: 'Add confirmation steps for critical filing actions to prevent costly mistakes.',
      es: 'Agrega pasos de confirmación para acciones críticas de presentación para evitar errores costosos.'
    }
  },
  {
    title: { en: 'Agent Empowerment', es: 'Empoderamiento del Agente' },
    description: {
      en: 'Let agents customize workflows, communication methods, and dashboard views for their practice.',
      es: 'Permite que los agentes personalicen flujos de trabajo, métodos de comunicación y vistas del panel para su práctica.'
    }
  },
  {
    title: { en: 'Accuracy over Speed', es: 'Precisión sobre Velocidad' },
    description: {
      en: 'Prioritize getting tax filings right over rushing incomplete submissions to deadlines.',
      es: 'Prioriza hacer las presentaciones de impuestos correctamente sobre apresurar envíos incompletos a los plazos.'
    }
  }
];

export const DesignSystem: React.FC = () => {
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  // Wizard step demos
  const [navExpanded, setNavExpanded] = useState<Set<string>>(new Set(['brand-colors', 'components']));
  const [wizardStep, setWizardStep] = useState(3);
  const toggleNav = (key: string) => setNavExpanded(prev => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });

  const [tableSortKey, setTableSortKey] = useState<string>('date');
  const [tableSortDir, setTableSortDir] = useState<'asc' | 'desc'>('desc');
  const [tableSelectedRows, setTableSelectedRows] = useState<Set<number>>(new Set());
  const [tableShowSkeleton, setTableShowSkeleton] = useState(false);


  const copyToClipboard = (color: string) => {
    navigator.clipboard.writeText(color);
    setCopiedColor(color);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  const downloadFoxImage = (imageUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-lg font-semibold text-gray-900 dark:text-white">
            {language === 'en' ? 'Design System' : 'Sistema de Diseño'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${language === 'en' ? 'bg-candosa-orange text-white' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >EN</button>
            <button
              onClick={() => setLanguage('es')}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${language === 'es' ? 'bg-candosa-orange text-white' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >ES</button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-12">
        {/* Sidebar */}
        <nav className="w-52 flex-shrink-0">
          <div className="sticky top-24 overflow-y-auto max-h-[calc(100vh-7rem)]">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">
              {language === 'en' ? 'Contents' : 'Contenido'}
            </p>
            <ul className="space-y-0.5">
              {/* Flat links */}
              {[
                { href: '#overview', label: language === 'en' ? 'Overview' : 'Resumen' },
                { href: '#philosophy', label: language === 'en' ? 'Philosophy' : 'Filosofía' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors block py-1">{label}</a>
                </li>
              ))}

              {/* Brand Colors */}
              <li>
                <button
                  onClick={() => toggleNav('brand-colors')}
                  className="w-full flex items-center justify-between py-1 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <a href="#brand-colors" onClick={e => e.stopPropagation()} className="hover:underline">
                    {language === 'en' ? 'Brand Colors' : 'Colores de Marca'}
                  </a>
                  <ChevronRight size={13} className={`flex-shrink-0 transition-transform ${navExpanded.has('brand-colors') ? 'rotate-90' : ''}`} />
                </button>
                {navExpanded.has('brand-colors') && (
                  <ul className="ml-3 mb-1 space-y-0.5 border-l border-gray-200 dark:border-gray-700 pl-3">
                    {[
                      { href: '#gradients', label: language === 'en' ? 'Gradients' : 'Gradientes' },
                      { href: '#tokens', label: language === 'en' ? 'Color Tokens' : 'Tokens de Color' },
                    ].map(({ href, label }) => (
                      <li key={href}><a href={href} className="text-xs text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors block py-1">{label}</a></li>
                    ))}
                  </ul>
                )}
              </li>

              {/* Flat links */}
              {[
                { href: '#typography', label: language === 'en' ? 'Typography' : 'Tipografía' },
                { href: '#icons', label: language === 'en' ? 'Icons' : 'Iconos' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors block py-1">{label}</a>
                </li>
              ))}

              {/* Components */}
              <li>
                <button
                  onClick={() => toggleNav('components')}
                  className="w-full flex items-center justify-between py-1 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <a href="#components" onClick={e => e.stopPropagation()} className="hover:underline">
                    {language === 'en' ? 'Components' : 'Componentes'}
                  </a>
                  <ChevronRight size={13} className={`flex-shrink-0 transition-transform ${navExpanded.has('components') ? 'rotate-90' : ''}`} />
                </button>
                {navExpanded.has('components') && (
                  <ul className="ml-3 mb-1 space-y-0.5 border-l border-gray-200 dark:border-gray-700 pl-3">
                    {[
                      { href: '#buttons', label: language === 'en' ? 'Buttons' : 'Botones' },
                      { href: '#inputs', label: language === 'en' ? 'Inputs' : 'Entradas' },
                      { href: '#badges', label: language === 'en' ? 'Badges' : 'Insignias' },
                      { href: '#avatars', label: language === 'en' ? 'Avatars' : 'Avatares' },
                      { href: '#checkboxes', label: language === 'en' ? 'Checkboxes & Toggles' : 'Casillas y Toggles' },
                      { href: '#alerts', label: language === 'en' ? 'Alerts' : 'Alertas' },
                      { href: '#modal', label: 'Modal' },
                      { href: '#tabs', label: language === 'en' ? 'Tabs' : 'Pestañas' },
                      { href: '#table', label: language === 'en' ? 'Table' : 'Tabla' },
                      { href: '#pagination', label: language === 'en' ? 'Pagination' : 'Paginación' },
                      { href: '#radio', label: language === 'en' ? 'Radio Buttons' : 'Botones de Radio' },
                      { href: '#select', label: 'Select' },
                      { href: '#textarea', label: 'Textarea' },
                      { href: '#progress', label: language === 'en' ? 'Progress' : 'Progreso' },
                      { href: '#spinners', label: language === 'en' ? 'Spinners' : 'Cargadores' },
                      { href: '#cards', label: language === 'en' ? 'Cards' : 'Tarjetas' },
                      { href: '#empty-states', label: language === 'en' ? 'Empty States' : 'Estados Vacíos' },
                      { href: '#dividers', label: language === 'en' ? 'Dividers' : 'Divisores' },
                    ].map(({ href, label }) => (
                      <li key={href}><a href={href} className="text-xs text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors block py-1">{label}</a></li>
                    ))}
                  </ul>
                )}
              </li>

              {/* Fox Illustrations */}
              <li>
                <a href="#fox-illustrations" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors block py-1">
                  {language === 'en' ? 'Fox Illustrations' : 'Ilustraciones'}
                </a>
              </li>

              {/* Wizard Steps */}
              <li>
                <a href="#wizard-steps" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors block py-1">
                  {language === 'en' ? 'Wizard Steps' : 'Pasos del Wizard'}
                </a>
              </li>
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
            <div id="overview" className="mb-12 scroll-mt-24">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                {language === 'en' ? 'Design System' : 'Sistema de Diseño'}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
                {language === 'en'
                  ? 'Component library, design tokens, and philosophy'
                  : 'Biblioteca de componentes, tokens de diseño y filosofía'
                }
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === 'en' ? 'Built with ' : 'Construido con '}
                <a
                  href="https://www.untitledui.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-candosa-orange hover:text-candosa-orange dark:text-candosa-orange/80 dark:hover:text-candosa-orange/70 underline"
                >
                  Untitled UI
                </a>
                {language === 'en' ? ' design system foundations' : ' fundamentos del sistema de diseño'}
              </p>
            </div>

            {/* Philosophy Section */}
            <div id="philosophy" className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-8 scroll-mt-24">
          {/* Hero Section with Fox */}
          <div className="relative bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-12">
            <div className="flex items-center justify-between gap-8">
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  {language === 'en' ? 'The Core Approach' : 'El Enfoque Central'}
                </h2>
                <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                  <span className="font-semibold">
                    {language === 'en' ? 'Tenets > Principles:' : 'Principios > Conceptos:'}
                  </span>{' '}
                  {language === 'en'
                    ? 'Unlike generic principles, tenets are specific, defensible, and used to settle debates.'
                    : 'A diferencia de los conceptos genéricos, los principios son específicos, defendibles y se utilizan para resolver debates.'
                  }
                </p>
                <p className="text-lg text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">
                    {language === 'en' ? 'Philosophy:' : 'Filosofía:'}
                  </span>{' '}
                  {language === 'en'
                    ? 'The goal is to move from broad principles to a functional philosophy.'
                    : 'El objetivo es pasar de principios amplios a una filosofía funcional.'
                  }
                </p>
              </div>
              <div className="flex-shrink-0">
                <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-orange-200 dark:border-gray-600 shadow-lg">
                  <img src={foxHoldingDoc} alt="Fox mascot" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>

          {/* Tenets Grid */}
          <div className="p-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              {language === 'en' ? 'The 7 Tie-Breakers' : 'Los 7 Desempates'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {language === 'en'
                ? 'When faced with two paths, our design philosophy chooses:'
                : 'Cuando nos enfrentamos a dos caminos, nuestra filosofía de diseño elige:'
              }
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tenets.map((tenet, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-300 font-bold text-lg">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {tenet.title[language]}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {tenet.description[language]}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 border-t border-gray-200 dark:border-gray-700 p-6">
            <p className="text-center text-sm text-gray-700 dark:text-gray-300">
              {language === 'en'
                ? 'Use these tie-breakers in meetings to settle design debates and maintain consistency.'
                : 'Usa estos desempates en las reuniones para resolver debates de diseño y mantener la coherencia.'
              }
            </p>
          </div>
            </div>

            {/* Brand Colors Section */}
            <section id="brand-colors" className="mb-12 scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {language === 'en' ? 'Candosa Brand Colors' : 'Colores de Marca Candosa'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {language === 'en'
                  ? 'Our core color palette that defines the Candosa brand identity.'
                  : 'Nuestra paleta de colores central que define la identidad de marca Candosa.'
                }
              </p>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {/* Candosa Cream Light */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-gray-300 dark:border-gray-600 shadow-lg cursor-pointer" style={{ backgroundColor: '#F5F3F0' }} onClick={() => copyToClipboard('#F5F3F0')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#F5F3F0' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Cream Light' : 'Crema Claro'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#F5F3F0</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Background base' : 'Base de fondo'}
                    </p>
                  </div>
                </div>

                {/* Candosa Cream */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-gray-300 dark:border-gray-600 shadow-lg cursor-pointer" style={{ backgroundColor: '#E8E4DF' }} onClick={() => copyToClipboard('#E8E4DF')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#E8E4DF' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Cream' : 'Crema'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#E8E4DF</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Warm background' : 'Fondo cálido'}
                    </p>
                  </div>
                </div>

                {/* Primary Blue */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-candosa-orange shadow-lg bg-candosa-orange cursor-pointer" onClick={() => copyToClipboard('#1570EF')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#1570EF' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Primary Blue' : 'Azul Primario'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#1570EF</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Primary actions' : 'Acciones primarias'}
                    </p>
                  </div>
                </div>

                {/* Fox Orange */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 shadow-lg cursor-pointer" style={{ backgroundColor: '#FF4D06', borderColor: '#FF4D06' }} onClick={() => copyToClipboard('#FF4D06')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#FF4D06' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Fox Orange' : 'Naranja Zorro'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#FF4D06</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Brand accent' : 'Acento de marca'}
                    </p>
                  </div>
                </div>

                {/* Amber Warm */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-amber-500 shadow-lg cursor-pointer" style={{ backgroundColor: '#F59E0B' }} onClick={() => copyToClipboard('#F59E0B')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#F59E0B' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Amber Warm' : 'Ámbar Cálido'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#F59E0B</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Highlights' : 'Destacados'}
                    </p>
                  </div>
                </div>

                {/* Success Green */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-success-600 shadow-lg bg-success-600 cursor-pointer" onClick={() => copyToClipboard('#039855')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#039855' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Success Green' : 'Verde Éxito'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#039855</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Success states' : 'Estados exitosos'}
                    </p>
                  </div>
                </div>

                {/* Warning Orange */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-warning-600 shadow-lg bg-warning-600 cursor-pointer" onClick={() => copyToClipboard('#DC6803')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#DC6803' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Warning Orange' : 'Naranja Advertencia'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#DC6803</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Caution states' : 'Estados de precaución'}
                    </p>
                  </div>
                </div>

                {/* Error Red */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-error-600 shadow-lg bg-error-600 cursor-pointer" onClick={() => copyToClipboard('#D92D20')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#D92D20' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Error Red' : 'Rojo Error'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#D92D20</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Error states' : 'Estados de error'}
                    </p>
                  </div>
                </div>

                {/* Gray 700 */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-gray-700 shadow-lg bg-gray-700 cursor-pointer" onClick={() => copyToClipboard('#344054')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#344054' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Slate Gray' : 'Gris Pizarra'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#344054</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Text & borders' : 'Texto y bordes'}
                    </p>
                  </div>
                </div>

                {/* Dark Mode Background */}
                <div className="flex flex-col group">
                  <div className="relative h-32 rounded-lg border-2 border-gray-800 shadow-lg bg-gray-900 cursor-pointer" onClick={() => copyToClipboard('#111827')}>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === '#111827' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {language === 'en' ? 'Dark Surface' : 'Superficie Oscura'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">#111827</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {language === 'en' ? 'Dark mode base' : 'Base modo oscuro'}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Gradients Section */}
            <section id="gradients" className="mb-12 scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {language === 'en' ? 'Gradients' : 'Gradientes'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {language === 'en'
                  ? 'Our gradient color combinations for backgrounds and visual accents.'
                  : 'Nuestras combinaciones de colores degradados para fondos y acentos visuales.'
                }
              </p>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Primary Gradient */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-primary-400 to-candosa-orange shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #53B1FD, #1570EF)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #53B1FD, #1570EF)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Primary</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#53B1FD'}}></div>
                    <span>#53B1FD</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#1570EF'}}></div>
                    <span>#1570EF</span>
                  </div>
                </div>

                {/* Success Gradient */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-success-400 to-success-600 shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #32D583, #039855)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #32D583, #039855)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Success</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#32D583'}}></div>
                    <span>#32D583</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#039855'}}></div>
                    <span>#039855</span>
                  </div>
                </div>

                {/* Warning Gradient */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-warning-400 to-warning-600 shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #FDB022, #DC6803)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #FDB022, #DC6803)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Warning</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#FDB022'}}></div>
                    <span>#FDB022</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#DC6803'}}></div>
                    <span>#DC6803</span>
                  </div>
                </div>

                {/* Error Gradient */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-error-400 to-error-600 shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #F97066, #D92D20)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #F97066, #D92D20)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Error</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#F97066'}}></div>
                    <span>#F97066</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D92D20'}}></div>
                    <span>#D92D20</span>
                  </div>
                </div>

                {/* Gray Gradient */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-gray-300 to-gray-500 shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #D0D5DD, #667085)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #D0D5DD, #667085)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Gray</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D0D5DD'}}></div>
                    <span>#D0D5DD</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#667085'}}></div>
                    <span>#667085</span>
                  </div>
                </div>

                {/* Subtle Primary */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-candosa-orange/10 to-primary-200 shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #D1E9FF, #B2DDFF)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #D1E9FF, #B2DDFF)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Subtle Primary</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D1E9FF'}}></div>
                    <span>#D1E9FF</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#B2DDFF'}}></div>
                    <span>#B2DDFF</span>
                  </div>
                </div>

                {/* Subtle Success */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-success-100 to-success-200 shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #D1FADF, #A6F4C5)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #D1FADF, #A6F4C5)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Subtle Success</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D1FADF'}}></div>
                    <span>#D1FADF</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#A6F4C5'}}></div>
                    <span>#A6F4C5</span>
                  </div>
                </div>

                {/* Warm Background */}
                <div className="group">
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-candosa-cream-light to-candosa-cream shadow-sm relative overflow-hidden cursor-pointer" onClick={() => copyToClipboard('linear-gradient(to bottom right, #F5F3F0, #E8E4DF)')}>
                    <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100">
                      <path d="M50 20 L60 45 L85 50 L60 55 L50 80 L40 55 L15 50 L40 45 Z" fill="white"/>
                    </svg>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedColor === 'linear-gradient(to bottom right, #F5F3F0, #E8E4DF)' ? (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Check size={16} className="text-success-600 dark:text-success-400" />
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-gray-800 rounded p-1.5 shadow-md">
                          <Copy size={16} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Background</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#F5F3F0'}}></div>
                    <span>#F5F3F0</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#E8E4DF'}}></div>
                    <span>#E8E4DF</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Tokens Section */}
            <section id="tokens" className="mb-12 scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {language === 'en' ? 'Design Tokens' : 'Tokens de Diseño'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {language === 'en'
                  ? 'Complete color palettes with all shade variations for consistent design implementation.'
                  : 'Paletas de colores completas con todas las variaciones de tonos para una implementación de diseño consistente.'
                }
              </p>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Color Palettes</h4>

                {/* Primary Colors */}
                <div className="mb-8">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Primary</h5>
                  <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange/5 border border-gray-200 dark:border-gray-700 relative cursor-pointer" onClick={() => copyToClipboard('#F9F5FF')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#F9F5FF' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">50</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange/10 relative cursor-pointer" onClick={() => copyToClipboard('#F4EBFF')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#F4EBFF' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">100</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange/20 relative cursor-pointer" onClick={() => copyToClipboard('#E9D7FE')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#E9D7FE' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">200</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-primary-300 relative cursor-pointer" onClick={() => copyToClipboard('#D6BBFB')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#D6BBFB' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">300</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-primary-400 relative cursor-pointer" onClick={() => copyToClipboard('#B692F6')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#B692F6' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">400</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange/50 relative cursor-pointer" onClick={() => copyToClipboard('#9E77ED')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#9E77ED' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">500</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange relative cursor-pointer" onClick={() => copyToClipboard('#7F56D9')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#7F56D9' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">600</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange relative cursor-pointer" onClick={() => copyToClipboard('#6941C6')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#6941C6' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">700</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange relative cursor-pointer" onClick={() => copyToClipboard('#53389E')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#53389E' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">800</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-candosa-orange/20 relative cursor-pointer" onClick={() => copyToClipboard('#42307D')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#42307D' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">900</span>
                    </div>
                  </div>
                </div>

                {/* Gray Colors */}
                <div className="mb-8">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Gray</h5>
                  <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-50 border border-gray-200 dark:border-gray-700 relative cursor-pointer" onClick={() => copyToClipboard('#F9FAFB')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#F9FAFB' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">50</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-100 relative cursor-pointer" onClick={() => copyToClipboard('#F2F4F7')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#F2F4F7' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">100</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-200 relative cursor-pointer" onClick={() => copyToClipboard('#EAECF0')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#EAECF0' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">200</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-300 relative cursor-pointer" onClick={() => copyToClipboard('#D0D5DD')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#D0D5DD' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">300</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-400 relative cursor-pointer" onClick={() => copyToClipboard('#98A2B3')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#98A2B3' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">400</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-500 relative cursor-pointer" onClick={() => copyToClipboard('#667085')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#667085' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">500</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-600 relative cursor-pointer" onClick={() => copyToClipboard('#475467')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#475467' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">600</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-700 relative cursor-pointer" onClick={() => copyToClipboard('#344054')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#344054' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">700</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-800 relative cursor-pointer" onClick={() => copyToClipboard('#1D2939')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#1D2939' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">800</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-gray-900 relative cursor-pointer" onClick={() => copyToClipboard('#101828')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#101828' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">900</span>
                    </div>
                  </div>
                </div>

                {/* Error Colors */}
                <div className="mb-8">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Error</h5>
                  <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-50 border border-gray-200 dark:border-gray-700 relative cursor-pointer" onClick={() => copyToClipboard('#FEF3F2')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FEF3F2' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">50</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-100 relative cursor-pointer" onClick={() => copyToClipboard('#FEE4E2')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FEE4E2' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">100</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-200 relative cursor-pointer" onClick={() => copyToClipboard('#FECDCA')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FECDCA' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">200</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-300 relative cursor-pointer" onClick={() => copyToClipboard('#FDA29B')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FDA29B' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">300</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-400 relative cursor-pointer" onClick={() => copyToClipboard('#F97066')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#F97066' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">400</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-500 relative cursor-pointer" onClick={() => copyToClipboard('#F04438')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#F04438' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">500</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-600 relative cursor-pointer" onClick={() => copyToClipboard('#D92D20')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#D92D20' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">600</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-700 relative cursor-pointer" onClick={() => copyToClipboard('#B42318')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#B42318' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">700</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-800 relative cursor-pointer" onClick={() => copyToClipboard('#912018')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#912018' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">800</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-error-900 relative cursor-pointer" onClick={() => copyToClipboard('#7A271A')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#7A271A' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">900</span>
                    </div>
                  </div>
                </div>

                {/* Warning Colors */}
                <div className="mb-8">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Warning</h5>
                  <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-50 border border-gray-200 dark:border-gray-700 relative cursor-pointer" onClick={() => copyToClipboard('#FFFAEB')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FFFAEB' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">50</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-100 relative cursor-pointer" onClick={() => copyToClipboard('#FEF0C7')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FEF0C7' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">100</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-200 relative cursor-pointer" onClick={() => copyToClipboard('#FEDF89')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FEDF89' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">200</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-300 relative cursor-pointer" onClick={() => copyToClipboard('#FEC84B')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FEC84B' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">300</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-400 relative cursor-pointer" onClick={() => copyToClipboard('#FDB022')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#FDB022' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">400</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-500 relative cursor-pointer" onClick={() => copyToClipboard('#F79009')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#F79009' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">500</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-600 relative cursor-pointer" onClick={() => copyToClipboard('#DC6803')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#DC6803' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">600</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-700 relative cursor-pointer" onClick={() => copyToClipboard('#B54708')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#B54708' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">700</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-800 relative cursor-pointer" onClick={() => copyToClipboard('#93370D')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#93370D' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">800</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-warning-900 relative cursor-pointer" onClick={() => copyToClipboard('#7A2E0E')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#7A2E0E' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">900</span>
                    </div>
                  </div>
                </div>

                {/* Success Colors */}
                <div>
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Success</h5>
                  <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-50 border border-gray-200 dark:border-gray-700 relative cursor-pointer" onClick={() => copyToClipboard('#ECFDF3')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#ECFDF3' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">50</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-100 relative cursor-pointer" onClick={() => copyToClipboard('#D1FADF')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#D1FADF' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">100</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-200 relative cursor-pointer" onClick={() => copyToClipboard('#A6F4C5')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#A6F4C5' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">200</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-300 relative cursor-pointer" onClick={() => copyToClipboard('#6CE9A6')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#6CE9A6' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">300</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-400 relative cursor-pointer" onClick={() => copyToClipboard('#32D583')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#32D583' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">400</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-500 relative cursor-pointer" onClick={() => copyToClipboard('#12B76A')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#12B76A' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">500</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-600 relative cursor-pointer" onClick={() => copyToClipboard('#039855')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#039855' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">600</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-700 relative cursor-pointer" onClick={() => copyToClipboard('#027A48')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#027A48' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">700</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-800 relative cursor-pointer" onClick={() => copyToClipboard('#05603A')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#05603A' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">800</span>
                    </div>
                    <div className="flex flex-col items-center group">
                      <div className="w-full h-16 rounded-lg bg-success-900 relative cursor-pointer" onClick={() => copyToClipboard('#054F31')}>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {copiedColor === '#054F31' ? (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Check size={12} className="text-success-600 dark:text-success-400" /></div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 rounded p-1 shadow-md"><Copy size={12} className="text-gray-600 dark:text-gray-400" /></div>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">900</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Typography Section */}
            <section id="typography" className="mb-12 scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Typography</h3>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Headings & Display</h4>
                <div className="space-y-4">
                  <div>
                    <Typography variant="display" className="text-gray-900 dark:text-white">
                      Display Text
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">60px / 72pt - Display</p>
                  </div>
                  <div>
                    <Typography variant="h1" className="text-gray-900 dark:text-white">
                      Heading 1
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">48px / 56pt - H1</p>
                  </div>
                  <div>
                    <Typography variant="h2" className="text-gray-900 dark:text-white">
                      Heading 2
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">36px / 44pt - H2</p>
                  </div>
                  <div>
                    <Typography variant="h3" className="text-gray-900 dark:text-white">
                      Heading 3
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">30px / 38pt - H3</p>
                  </div>
                  <div>
                    <Typography variant="h4" className="text-gray-900 dark:text-white">
                      Heading 4
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">24px / 32pt - H4</p>
                  </div>
                  <div>
                    <Typography variant="h5" className="text-gray-900 dark:text-white">
                      Heading 5
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">20px / 30pt - H5</p>
                  </div>
                  <div>
                    <Typography variant="h6" className="text-gray-900 dark:text-white">
                      Heading 6
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">18px / 28pt - H6</p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Body Text</h4>
                <div className="space-y-4">
                  <div>
                    <Typography variant="body" className="text-gray-900 dark:text-white">
                      Regular body text - The quick brown fox jumps over the lazy dog.
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">16px / 24pt - Body</p>
                  </div>
                  <div>
                    <Typography variant="body-sm" className="text-gray-900 dark:text-white">
                      Small body text - The quick brown fox jumps over the lazy dog.
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">14px / 20pt - Body Small</p>
                  </div>
                  <div>
                    <Typography variant="caption" className="text-gray-600 dark:text-gray-400">
                      Caption text - The quick brown fox jumps over the lazy dog.
                    </Typography>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">12px / 16pt - Caption</p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Font Weights</h4>
                <div className="space-y-3">
                  <Typography variant="body" weight="light" className="text-gray-900 dark:text-white">
                    Light (300) - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <Typography variant="body" weight="regular" className="text-gray-900 dark:text-white">
                    Regular (400) - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <Typography variant="body" weight="medium" className="text-gray-900 dark:text-white">
                    Medium (500) - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <Typography variant="body" weight="semibold" className="text-gray-900 dark:text-white">
                    Semibold (600) - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <Typography variant="body" weight="bold" className="text-gray-900 dark:text-white">
                    Bold (700) - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <Typography variant="body" weight="extrabold" className="text-gray-900 dark:text-white">
                    Extra Bold (800) - The quick brown fox jumps over the lazy dog.
                  </Typography>
                </div>
              </div>
            </section>

            {/* Icons Section */}
            <section id="icons" className="mb-12 scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Icons</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                We use <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer" className="text-candosa-orange hover:text-candosa-orange underline">Lucide React</a> -
                a beautiful, consistent icon library with 1000+ icons. All icons are customizable with size, color, and stroke width.
              </p>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Icon Sizes</h4>
                <div className="flex items-center gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <Star size={16} className="text-gray-700 dark:text-gray-300" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">16px</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Star size={20} className="text-gray-700 dark:text-gray-300" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">20px</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Star size={24} className="text-gray-700 dark:text-gray-300" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">24px</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Star size={32} className="text-gray-700 dark:text-gray-300" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">32px</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Star size={48} className="text-gray-700 dark:text-gray-300" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">48px</span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Common Icons</h4>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Check size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Check</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <X size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">X</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <AlertCircle size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Alert</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Info size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Info</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Star size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Star</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Heart size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Heart</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Download size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Download</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Upload size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Upload</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Settings size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Settings</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <User size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">User</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Calendar size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Calendar</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Clock size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Clock</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <MapPin size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">MapPin</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Phone size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Phone</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Mail size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Mail</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Search size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Search</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Zap size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Zap</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Shield size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Shield</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <TrendingUp size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Trending</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Package size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Package</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <CreditCard size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Card</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <ShoppingCart size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Cart</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Eye size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Eye</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Edit size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Edit</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Trash2 size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Trash</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Plus size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Plus</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Minus size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Minus</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <ArrowRight size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Right</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <ArrowLeft size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Left</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <ExternalLink size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">External</span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Icon Colors</h4>
                <div className="flex items-center gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <Heart size={32} className="text-gray-700 dark:text-gray-300" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">Default</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Heart size={32} className="text-candosa-orange" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">Primary</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Heart size={32} className="text-success-600" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">Success</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Heart size={32} className="text-warning-600" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">Warning</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Heart size={32} className="text-error-600" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">Error</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Components Section */}
            <section id="components" className="scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Base Components</h3>

              <div id="buttons" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Buttons</h4>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary">Primary Button</Button>
                  <Button variant="secondary">Secondary Button</Button>
                  <Button variant="tertiary">Tertiary Button</Button>
                  <Button variant="link">Link Button</Button>
                  <Button variant="destructive">Destructive Button</Button>
                </div>
                <div className="flex flex-wrap gap-3 mt-4">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                  <Button size="xl">Extra Large</Button>
                </div>
              </div>

              <div id="inputs" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Inputs</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Email"
                    placeholder="Enter your email"
                    type="email"
                    leftIcon={<Mail size={16} />}
                  />
                  <Input
                    label="Search"
                    placeholder="Search..."
                    leftIcon={<Search size={16} />}
                  />
                  <Input
                    label="With Error"
                    placeholder="Enter value"
                    error="This field is required"
                  />
                  <Input
                    label="With Helper Text"
                    placeholder="Enter value"
                    helperText="This is a helper text"
                  />
                </div>
              </div>

              <div id="badges" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Badges</h4>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="primary">Primary</Badge>
                  <Badge variant="gray">Gray</Badge>
                  <Badge variant="error">Error</Badge>
                  <Badge variant="warning">Warning</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="primary" dot>With Dot</Badge>
                  <Badge variant="success" outline>Outline</Badge>
                </div>
              </div>

              <div id="avatars" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Avatars</h4>
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar size="xs" initials="XS" />
                  <Avatar size="sm" initials="SM" />
                  <Avatar size="md" initials="MD" status="online" />
                  <Avatar size="lg" initials="LG" status="away" />
                  <Avatar size="xl" initials="XL" status="busy" />
                  <Avatar size="2xl" initials="2XL" />
                </div>
              </div>

              <div id="checkboxes" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Checkboxes & Toggles</h4>
                <div className="space-y-4">
                  <Checkbox label="Accept terms and conditions" />
                  <Checkbox label="Subscribe to newsletter" description="Get updates about new features" />
                  <Toggle label="Enable notifications" />
                  <Toggle label="Dark mode" description="Switch to dark theme" />
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Application UI Components</h3>

              <div id="alerts" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Alerts</h4>
                <div className="space-y-4">
                  <Alert variant="info" title="Information">
                    This is an informational alert message.
                  </Alert>
                  <Alert variant="success" title="Success" onClose={() => {}}>
                    Your changes have been saved successfully.
                  </Alert>
                  <Alert variant="warning" title="Warning">
                    Please review your information before submitting.
                  </Alert>
                  <Alert variant="error" title="Error" onClose={() => {}}>
                    An error occurred while processing your request.
                  </Alert>
                </div>
              </div>

              <div id="modal" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Modal</h4>
                <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
                <Modal
                  isOpen={isModalOpen}
                  onOpenChange={setIsModalOpen}
                  title="Example Modal"
                  description="This is a modal dialog example"
                  size="md"
                >
                  <div className="space-y-4">
                    <p className="text-gray-600 dark:text-gray-400">
                      This is the modal content. You can put any content here including forms, images, or other components.
                    </p>
                    <div className="flex justify-end gap-3">
                      <Button variant="secondary" onPress={() => setIsModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button variant="primary" onPress={() => setIsModalOpen(false)}>
                        Confirm
                      </Button>
                    </div>
                  </div>
                </Modal>
              </div>

              <div id="tabs" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tabs</h4>
                <Tabs defaultSelectedKey="overview">
                  <TabsList variant="line">
                    <TabItem id="overview" variant="line">Overview</TabItem>
                    <TabItem id="analytics" variant="line">Analytics</TabItem>
                    <TabItem id="settings" variant="line">Settings</TabItem>
                  </TabsList>
                  <TabContent id="overview">
                    <p className="text-gray-600 dark:text-gray-400">Overview content goes here.</p>
                  </TabContent>
                  <TabContent id="analytics">
                    <p className="text-gray-600 dark:text-gray-400">Analytics content goes here.</p>
                  </TabContent>
                  <TabContent id="settings">
                    <p className="text-gray-600 dark:text-gray-400">Settings content goes here.</p>
                  </TabContent>
                </Tabs>
              </div>

              <div id="table" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 mb-6 scroll-mt-24 overflow-hidden">
                <div className="px-6 pt-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Table</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">All table variants: sortable columns, row selection, inline actions, empty state, and loading skeleton.</p>
                </div>

                {/* Sortable + selection + actions */}
                {(() => {
                  const rawRows = [
                    { id: 1, doc: 'Modelo 130 T1', client: 'Juan García', date: '2026-03-15', status: 'pending', amount: 1240 },
                    { id: 2, doc: 'Declaración IVA', client: 'Ana Martínez', date: '2026-03-10', status: 'filed', amount: 890 },
                    { id: 3, doc: 'Nómina Marzo', client: 'Carlos López', date: '2026-03-08', status: 'review', amount: 2100 },
                    { id: 4, doc: 'IRPF Trimestral', client: 'María Sánchez', date: '2026-02-28', status: 'filed', amount: 3450 },
                    { id: 5, doc: 'Retenciones T1', client: 'Pedro Ruiz', date: '2026-02-14', status: 'pending', amount: 560 },
                  ];
                  const rows = [...rawRows].sort((a, b) => {
                    const dir = tableSortDir === 'asc' ? 1 : -1;
                    if (tableSortKey === 'doc') return dir * a.doc.localeCompare(b.doc);
                    if (tableSortKey === 'client') return dir * a.client.localeCompare(b.client);
                    if (tableSortKey === 'date') return dir * a.date.localeCompare(b.date);
                    if (tableSortKey === 'amount') return dir * (a.amount - b.amount);
                    return 0;
                  });
                  const allSelected = tableSelectedRows.size === rows.length;
                  const someSelected = tableSelectedRows.size > 0 && !allSelected;
                  const toggleSort = (key: string) => {
                    if (tableSortKey === key) setTableSortDir(d => d === 'asc' ? 'desc' : 'asc');
                    else { setTableSortKey(key); setTableSortDir('asc'); }
                  };
                  const toggleRow = (id: number) => setTableSelectedRows(prev => {
                    const next = new Set(prev);
                    next.has(id) ? next.delete(id) : next.add(id);
                    return next;
                  });
                  const toggleAll = () => setTableSelectedRows(
                    allSelected ? new Set() : new Set(rows.map(r => r.id))
                  );
                  const statusBadge = (s: string) => {
                    if (s === 'filed') return <Badge variant="success">{language === 'en' ? 'Filed' : 'Presentado'}</Badge>;
                    if (s === 'review') return <Badge variant="warning">{language === 'en' ? 'In review' : 'En revisión'}</Badge>;
                    return <Badge variant="gray">{language === 'en' ? 'Pending' : 'Pendiente'}</Badge>;
                  };
                  return (
                    <div>
                      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/50">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sortable + Selection + Actions</span>
                          {tableSelectedRows.size > 0 && (
                            <span className="text-xs bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-medium">
                              {tableSelectedRows.size} selected
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => setTableShowSkeleton(s => !s)}
                          className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors px-2 py-1 rounded border border-gray-200 dark:border-gray-600"
                        >
                          {tableShowSkeleton ? 'Show data' : 'Show skeleton'}
                        </button>
                      </div>
                      <Table hoverable>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-10 pr-0">
                              <input
                                type="checkbox"
                                checked={allSelected}
                                ref={el => { if (el) el.indeterminate = someSelected; }}
                                onChange={toggleAll}
                                className="size-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500 cursor-pointer"
                              />
                            </TableHead>
                            <TableHead sortable sortDirection={tableSortKey === 'doc' ? tableSortDir : null} onSort={() => toggleSort('doc')}>
                              {language === 'en' ? 'Document' : 'Documento'}
                            </TableHead>
                            <TableHead sortable sortDirection={tableSortKey === 'client' ? tableSortDir : null} onSort={() => toggleSort('client')}>
                              {language === 'en' ? 'Client' : 'Cliente'}
                            </TableHead>
                            <TableHead sortable sortDirection={tableSortKey === 'date' ? tableSortDir : null} onSort={() => toggleSort('date')}>
                              {language === 'en' ? 'Date' : 'Fecha'}
                            </TableHead>
                            <TableHead sortable sortDirection={tableSortKey === 'amount' ? tableSortDir : null} onSort={() => toggleSort('amount')}>
                              {language === 'en' ? 'Amount' : 'Importe'}
                            </TableHead>
                            <TableHead>{language === 'en' ? 'Status' : 'Estado'}</TableHead>
                            <TableHead className="w-12 text-right">{language === 'en' ? 'Actions' : 'Acciones'}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {tableShowSkeleton
                            ? Array.from({ length: 4 }).map((_, i) => (
                                <TableSkeletonRow key={i} cols={6} hasCheckbox />
                              ))
                            : rows.map(row => (
                                <TableRow key={row.id} selected={tableSelectedRows.has(row.id)}>
                                  <TableCell className="pr-0">
                                    <input
                                      type="checkbox"
                                      checked={tableSelectedRows.has(row.id)}
                                      onChange={() => toggleRow(row.id)}
                                      className="size-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500 cursor-pointer"
                                    />
                                  </TableCell>
                                  <TableCell className="font-medium text-gray-900 dark:text-white">{row.doc}</TableCell>
                                  <TableCell className="text-gray-600 dark:text-gray-300">{row.client}</TableCell>
                                  <TableCell className="text-gray-500 dark:text-gray-400 tabular-nums">{row.date}</TableCell>
                                  <TableCell className="tabular-nums font-medium">€{row.amount.toLocaleString('es-ES')}</TableCell>
                                  <TableCell>{statusBadge(row.status)}</TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                      <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors" title="Edit">
                                        <Edit size={14} />
                                      </button>
                                      <button className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-colors" title="Delete">
                                        <Trash2 size={14} />
                                      </button>
                                      <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors" title="More">
                                        <MoreHorizontal size={14} />
                                      </button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))
                          }
                        </TableBody>
                      </Table>
                    </div>
                  );
                })()}

                {/* Empty state */}
                <div className="border-t border-gray-100 dark:border-gray-700/60">
                  <div className="px-6 py-3 bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700/60">
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Empty State</span>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === 'en' ? 'Document' : 'Documento'}</TableHead>
                        <TableHead>{language === 'en' ? 'Client' : 'Cliente'}</TableHead>
                        <TableHead>{language === 'en' ? 'Status' : 'Estado'}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableEmptyState
                        colSpan={3}
                        icon={<FileSearch size={40} />}
                        title={language === 'en' ? 'No documents found' : 'No se encontraron documentos'}
                        description={language === 'en' ? 'Try adjusting your filters or create a new document.' : 'Prueba ajustando los filtros o crea un nuevo documento.'}
                      />
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div id="pagination" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pagination</h4>
                <Pagination
                  currentPage={currentPage}
                  totalPages={10}
                  onPageChange={setCurrentPage}
                />
              </div>

              {/* Radio Buttons */}
              <div id="radio" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Radio Buttons</h4>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="radio" name="example" className="w-4 h-4 text-candosa-orange border-gray-300 focus:ring-candosa-orange" defaultChecked />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Selected option</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="radio" name="example" className="w-4 h-4 text-candosa-orange border-gray-300 focus:ring-candosa-orange" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Unselected option</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group opacity-50">
                    <input type="radio" name="example2" disabled className="w-4 h-4 text-candosa-orange border-gray-300 focus:ring-candosa-orange" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Disabled option</span>
                  </label>
                </div>
              </div>

              {/* Select Dropdown */}
              <div id="select" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Select Dropdown</h4>
                <div className="space-y-4 max-w-sm">
                  <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-candosa-orange focus:border-transparent">
                    <option>Select an option</option>
                    <option>Option 1</option>
                    <option>Option 2</option>
                    <option>Option 3</option>
                  </select>
                  <select disabled className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    <option>Disabled select</option>
                  </select>
                </div>
              </div>

              {/* Textarea */}
              <div id="textarea" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Textarea</h4>
                <div className="space-y-4 max-w-lg">
                  <textarea
                    placeholder="Enter your message..."
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-candosa-orange focus:border-transparent resize-none"
                  />
                  <textarea
                    placeholder="Disabled textarea"
                    rows={3}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 resize-none"
                  />
                </div>
              </div>

              {/* Progress Bars */}
              <div id="progress" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Progress Indicators</h4>
                <div className="space-y-6 max-w-lg">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">25% Complete</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div className="bg-candosa-orange h-2 rounded-full" style={{ width: '25%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">50% Complete</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div className="bg-candosa-orange h-2 rounded-full" style={{ width: '50%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">75% Complete</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div className="bg-success-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Loading Spinners */}
              <div id="spinners" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Loading Spinners</h4>
                <div className="flex items-center gap-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-300 dark:border-gray-600 border-t-candosa-orange"></div>
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-300 dark:border-gray-600 border-t-candosa-orange"></div>
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-300 dark:border-gray-600 border-t-success-600"></div>
                </div>
              </div>

              {/* Cards */}
              <div id="cards" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Cards</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">Simple Card</h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Basic card with title and description.</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm">
                    <div className="h-32 bg-gradient-to-br from-primary-400 to-candosa-orange"></div>
                    <div className="p-4">
                      <h5 className="font-semibold text-gray-900 dark:text-white mb-2">Card with Image</h5>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Card with header image.</p>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">Interactive Card</h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Hover for effect.</p>
                    <Button variant="primary" size="sm" fullWidth>Action</Button>
                  </div>
                </div>
              </div>

              {/* Empty States */}
              <div id="empty-states" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Empty States</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                    <FileText size={48} className="text-gray-400 mx-auto mb-3" />
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">No documents yet</h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Get started by uploading your first document.</p>
                    <Button variant="primary" size="sm">Upload Document</Button>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                    <Search size={48} className="text-gray-400 mx-auto mb-3" />
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">No results found</h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Try adjusting your search terms.</p>
                  </div>
                </div>
              </div>

              {/* Dividers */}
              <div id="dividers" className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 scroll-mt-24">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Dividers</h4>
                <div className="space-y-6">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Simple horizontal divider</p>
                    <div className="border-t border-gray-200 dark:border-gray-700"></div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Divider with text</p>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">OR</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>


            {/* Fox Illustrations Section */}
            <section id="fox-illustrations" className="scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {language === 'en' ? 'Fox Illustrations' : 'Ilustraciones de Zorro'}
              </h3>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {language === 'en'
                    ? 'Our fox mascot illustrations used throughout the application. Hover to see them larger.'
                    : 'Nuestras ilustraciones de mascota de zorro utilizadas en toda la aplicación. Pasa el cursor para verlas más grandes.'
                  }
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {/* One Fox */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={oneFox} alt="Single fox" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(oneFox, 'one-fox.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Single Fox' : 'Zorro Individual'}
                    </span>
                  </div>

                  {/* Fox Holding Doc */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={foxHoldingDoc} alt="Fox holding document" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(foxHoldingDoc, 'FoxHoldingDoc.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Fox Holding Doc' : 'Zorro con Documento'}
                    </span>
                  </div>

                  {/* Fox Reading Doc */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={foxReadingDoc} alt="Fox reading document" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(foxReadingDoc, 'FoxReadingDoc.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Fox Reading Doc' : 'Zorro Leyendo'}
                    </span>
                  </div>

                  {/* Fox Group Reading */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={foxGroupReading} alt="Group of foxes reading" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(foxGroupReading, 'foxGroupReading.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Fox Group Reading' : 'Grupo de Zorros Leyendo'}
                    </span>
                  </div>

                  {/* Accounting Fox */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={accountingFox} alt="Fox doing accounting" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(accountingFox, 'accountingFox.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Accounting Fox' : 'Zorro Contador'}
                    </span>
                  </div>

                  {/* Oops Fox */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={oopsFox} alt="Oops fox" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(oopsFox, 'OopsFox.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Oops Fox' : 'Zorro Ups'}
                    </span>
                  </div>

                  {/* Oops Fox 2 */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={oopsFox2} alt="Oops fox 2" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(oopsFox2, 'OopsFox2.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Oops Fox 2' : 'Zorro Ups 2'}
                    </span>
                  </div>

                  {/* Fox On Laptop */}
                  <div className="flex flex-col items-center group">
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-800 p-4 flex items-center justify-center transition-transform duration-300 hover:scale-150 hover:z-10 hover:shadow-2xl border border-gray-200 dark:border-gray-700 relative">
                      <img src={foxOnLaptop} alt="Fox on laptop" className="w-full h-full object-contain" />
                      <button
                        onClick={() => downloadFoxImage(foxOnLaptop, 'FoxOnLaptop.svg')}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 rounded p-2 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        aria-label="Download fox illustration"
                      >
                        <Download size={16} className="text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {language === 'en' ? 'Fox On Laptop' : 'Zorro con Laptop'}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* ── Wizard Steps Section ───────────────────────────────────────────── */}
            <section id="wizard-steps" className="scroll-mt-24 mt-12">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {language === 'en' ? 'Wizard Steps' : 'Pasos del Wizard'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                {language === 'en' ? 'Step indicator used in the onboarding shell header.' : 'Indicador de pasos en la cabecera del wizard de onboarding.'}
              </p>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <div className="flex items-center justify-center gap-2">
                  {[1,2,3,4,5,6].map(n => (
                    <button
                      key={n}
                      onClick={() => setWizardStep(n)}
                      className={[
                        'size-8 rounded-full text-sm font-semibold transition-all',
                        n === wizardStep
                          ? 'bg-candosa-orange text-white shadow-sm scale-110'
                          : n < wizardStep
                          ? 'bg-candosa-orange/20 text-candosa-orange'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500',
                      ].join(' ')}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-4">
                  {language === 'en' ? `Step ${wizardStep} of 6 — click to preview states` : `Paso ${wizardStep} de 6 — haz clic para ver los estados`}
                </p>
              </div>

            </section>

        </div>
      </div>
    </div>
  );
};
