import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Palette, Globe, Megaphone, Users, Briefcase, ShoppingBag,
  Mail, CreditCard, FileCheck, Receipt, Shield, TrendingUp,
  Building2, ChevronRight, Menu, X, ExternalLink, Star, MapPin,
  Search, Cloud, Phone, Video, FolderKanban, UserCog, Scale,
  Camera, Printer, Smartphone, HeadphonesIcon, BarChart3, Facebook, UserCircle, MessageCircle, Send, Settings,
  MoreVertical, Sun, Moon
} from 'lucide-react';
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
    icon: <FileCheck className="text-gray-600 dark:text-gray-500 group-hover:text-candosa-orange dark:group-hover:text-blue-400 transition-colors" size={20} />,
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
    icon: <Shield className="text-gray-600 dark:text-gray-500 group-hover:text-candosa-orange dark:group-hover:text-purple-400 transition-colors" size={20} />,
    path: '/services/insurance',
    available: true
  },
  {
    id: 'affiliates',
    title: { en: 'Business Services', es: 'Servicios Empresariales' },
    icon: <Briefcase className="text-gray-600 dark:text-gray-500 group-hover:text-candosa-orange dark:group-hover:text-indigo-400 transition-colors" size={20} />,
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

interface AffiliateService {
  id: string;
  title: { en: string; es: string };
  description: { en: string; es: string };
  icon: React.ReactNode;
  category: string;
  features: { en: string[]; es: string[] };
  badge?: { en: string; es: string };
  color: string;
}

const affiliateServices: AffiliateService[] = [
  {
    id: 'logo-design',
    title: { en: 'Logo & Brand Design', es: 'Diseño de Logo y Marca' },
    description: { en: 'Professional logo and brand identity design for your business', es: 'Diseño profesional de logotipo e identidad de marca para su negocio' },
    icon: <Palette className="text-pink-600" size={28} />,
    category: 'Branding',
    color: 'pink',
    features: {
      en: ['Custom logo design', 'Brand guidelines', 'Business card design', 'Social media assets'],
      es: ['Diseño de logo personalizado', 'Guía de marca', 'Diseño de tarjetas de presentación', 'Activos de redes sociales']
    }
  },
  {
    id: 'website-builder',
    title: { en: 'Website Development', es: 'Desarrollo Web' },
    description: { en: 'Build a professional website to showcase your business online', es: 'Cree un sitio web profesional para mostrar su negocio en línea' },
    icon: <Globe className="text-candosa-orange" size={28} />,
    category: 'Digital Presence',
    color: 'orange',
    features: {
      en: ['Custom website design', 'Mobile responsive', 'SEO optimization', 'Content management'],
      es: ['Diseño web personalizado', 'Adaptable a móviles', 'Optimización SEO', 'Gestión de contenido']
    }
  },
  {
    id: 'social-media-ads',
    title: { en: 'Social Media Advertising', es: 'Publicidad en Redes Sociales' },
    description: { en: 'Reach your target audience with targeted social media campaigns', es: 'Llegue a su público objetivo con campañas dirigidas en redes sociales' },
    icon: <Megaphone className="text-orange-600" size={28} />,
    category: 'Marketing',
    color: 'orange',
    features: {
      en: ['Facebook & Instagram ads', 'LinkedIn campaigns', 'Audience targeting', 'Performance analytics'],
      es: ['Anuncios de Facebook e Instagram', 'Campañas de LinkedIn', 'Segmentación de audiencia', 'Análisis de rendimiento']
    },
    badge: { en: 'Popular', es: 'Popular' }
  },
  {
    id: 'hiring-help',
    title: { en: 'Talent Recruitment', es: 'Reclutamiento de Talento' },
    description: { en: 'Find and hire qualified professionals for your team', es: 'Encuentre y contrate profesionales calificados para su equipo' },
    icon: <Users className="text-green-600" size={28} />,
    category: 'HR Services',
    color: 'green',
    features: {
      en: ['Job posting assistance', 'Candidate screening', 'Interview coordination', 'Onboarding support'],
      es: ['Asistencia de publicación de empleo', 'Evaluación de candidatos', 'Coordinación de entrevistas', 'Soporte de incorporación']
    }
  },
  {
    id: 'job-listings',
    title: { en: 'Job Board Access', es: 'Acceso a Bolsa de Trabajo' },
    description: { en: 'Post job openings and connect with qualified candidates', es: 'Publique ofertas de trabajo y conéctese con candidatos calificados' },
    icon: <Briefcase className="text-candosa-orange" size={28} />,
    category: 'HR Services',
    color: 'orange',
    features: {
      en: ['Multi-platform posting', 'Applicant tracking', 'Resume database', 'Email alerts'],
      es: ['Publicación multiplataforma', 'Seguimiento de solicitantes', 'Base de datos de CV', 'Alertas por correo']
    }
  },
  {
    id: 'ecommerce',
    title: { en: 'E-commerce Solutions', es: 'Soluciones de Comercio Electrónico' },
    description: { en: 'Set up an online store to sell your products globally', es: 'Configure una tienda en línea para vender sus productos globalmente' },
    icon: <ShoppingBag className="text-candosa-orange" size={28} />,
    category: 'Sales',
    color: 'orange',
    features: {
      en: ['Online store setup', 'Payment processing', 'Inventory management', 'Shipping integration'],
      es: ['Configuración de tienda', 'Procesamiento de pagos', 'Gestión de inventario', 'Integración de envíos']
    }
  },
  {
    id: 'email-marketing',
    title: { en: 'Email Marketing', es: 'Marketing por Correo' },
    description: { en: 'Build and engage your customer base with email campaigns', es: 'Construya y atraiga a su base de clientes con campañas de correo' },
    icon: <Mail className="text-red-600" size={28} />,
    category: 'Marketing',
    color: 'red',
    features: {
      en: ['Campaign design', 'Automated workflows', 'List management', 'Analytics dashboard'],
      es: ['Diseño de campañas', 'Flujos automáticos', 'Gestión de listas', 'Panel de análisis']
    }
  },
  {
    id: 'payment-processing',
    title: { en: 'Payment Processing', es: 'Procesamiento de Pagos' },
    description: { en: 'Accept payments online and in-person from customers worldwide', es: 'Acepte pagos en línea y en persona de clientes de todo el mundo' },
    icon: <CreditCard className="text-cyan-600" size={28} />,
    category: 'Financial',
    color: 'cyan',
    features: {
      en: ['Multiple payment methods', 'Secure transactions', 'Global currency support', 'Real-time reporting'],
      es: ['Múltiples métodos de pago', 'Transacciones seguras', 'Soporte de moneda global', 'Informes en tiempo real']
    }
  },
  {
    id: 'domain-registration',
    title: { en: 'Domain Registration', es: 'Registro de Dominio' },
    description: { en: 'Secure your perfect domain name for your business', es: 'Asegure el nombre de dominio perfecto para su negocio' },
    icon: <Globe className="text-teal-600" size={28} />,
    category: 'Digital Presence',
    color: 'teal',
    features: {
      en: ['Domain search & availability', 'Privacy protection', 'DNS management', 'Email forwarding'],
      es: ['Búsqueda y disponibilidad', 'Protección de privacidad', 'Gestión DNS', 'Reenvío de correo']
    },
    badge: { en: 'Essential', es: 'Esencial' }
  },
  {
    id: 'google-business',
    title: { en: 'Google Business Profile', es: 'Perfil de Negocio de Google' },
    description: { en: 'Get found on Google Search and Maps with a business profile', es: 'Sea encontrado en Google Search y Maps con un perfil de negocio' },
    icon: <MapPin className="text-red-600" size={28} />,
    category: 'Digital Presence',
    color: 'red',
    features: {
      en: ['Profile setup & optimization', 'Review management', 'Post scheduling', 'Insights & analytics'],
      es: ['Configuración y optimización', 'Gestión de reseñas', 'Programación de publicaciones', 'Análisis e información']
    },
    badge: { en: 'Popular', es: 'Popular' }
  },
  {
    id: 'social-media-setup',
    title: { en: 'Social Media Profiles', es: 'Perfiles de Redes Sociales' },
    description: { en: 'Create and optimize profiles on Facebook, Instagram, LinkedIn and more', es: 'Cree y optimice perfiles en Facebook, Instagram, LinkedIn y más' },
    icon: <Facebook className="text-candosa-orange" size={28} />,
    category: 'Digital Presence',
    color: 'orange',
    features: {
      en: ['Profile creation', 'Brand consistency', 'Content templates', 'Bio optimization'],
      es: ['Creación de perfiles', 'Consistencia de marca', 'Plantillas de contenido', 'Optimización de biografía']
    }
  },
  {
    id: 'seo-services',
    title: { en: 'SEO Services', es: 'Servicios SEO' },
    description: { en: 'Improve your search engine rankings and drive organic traffic', es: 'Mejore sus clasificaciones en motores de búsqueda y atraiga tráfico orgánico' },
    icon: <Search className="text-green-600" size={28} />,
    category: 'Marketing',
    color: 'green',
    features: {
      en: ['Keyword research', 'On-page optimization', 'Link building', 'Performance tracking'],
      es: ['Investigación de palabras clave', 'Optimización en página', 'Construcción de enlaces', 'Seguimiento de rendimiento']
    }
  },
  {
    id: 'cloud-storage',
    title: { en: 'Cloud Storage & Backup', es: 'Almacenamiento en la Nube' },
    description: { en: 'Secure cloud storage and automatic backup for your business files', es: 'Almacenamiento seguro en la nube y respaldo automático para sus archivos' },
    icon: <Cloud className="text-sky-600" size={28} />,
    category: 'Technology',
    color: 'sky',
    features: {
      en: ['Unlimited storage', 'Automatic backup', 'File sharing', 'Version control'],
      es: ['Almacenamiento ilimitado', 'Respaldo automático', 'Compartir archivos', 'Control de versiones']
    }
  },
  {
    id: 'business-phone',
    title: { en: 'Business Phone System', es: 'Sistema Telefónico Empresarial' },
    description: { en: 'Professional VoIP phone system for your business communications', es: 'Sistema telefónico VoIP profesional para sus comunicaciones empresariales' },
    icon: <Phone className="text-candosa-orange" size={28} />,
    category: 'Technology',
    color: 'orange',
    features: {
      en: ['Virtual numbers', 'Call forwarding', 'Voicemail to email', 'Call analytics'],
      es: ['Números virtuales', 'Desvío de llamadas', 'Buzón de voz a correo', 'Análisis de llamadas']
    }
  },
  {
    id: 'video-conferencing',
    title: { en: 'Video Conferencing', es: 'Videoconferencias' },
    description: { en: 'Professional video conferencing for remote meetings and collaboration', es: 'Videoconferencias profesionales para reuniones remotas y colaboración' },
    icon: <Video className="text-candosa-orange" size={28} />,
    category: 'Technology',
    color: 'orange',
    features: {
      en: ['HD video quality', 'Screen sharing', 'Recording', 'Virtual backgrounds'],
      es: ['Calidad de video HD', 'Compartir pantalla', 'Grabación', 'Fondos virtuales']
    }
  },
  {
    id: 'project-management',
    title: { en: 'Project Management Tools', es: 'Herramientas de Gestión de Proyectos' },
    description: { en: 'Organize tasks, track progress, and collaborate with your team', es: 'Organice tareas, rastree el progreso y colabore con su equipo' },
    icon: <FolderKanban className="text-amber-600" size={28} />,
    category: 'Technology',
    color: 'amber',
    features: {
      en: ['Task management', 'Team collaboration', 'Time tracking', 'Progress reports'],
      es: ['Gestión de tareas', 'Colaboración en equipo', 'Seguimiento de tiempo', 'Informes de progreso']
    }
  },
  {
    id: 'crm-system',
    title: { en: 'CRM System', es: 'Sistema CRM' },
    description: { en: 'Manage customer relationships and grow your sales pipeline', es: 'Gestione relaciones con clientes y haga crecer su embudo de ventas' },
    icon: <UserCog className="text-emerald-600" size={28} />,
    category: 'Sales',
    color: 'emerald',
    features: {
      en: ['Contact management', 'Sales pipeline', 'Email integration', 'Reporting dashboard'],
      es: ['Gestión de contactos', 'Embudo de ventas', 'Integración de correo', 'Panel de informes']
    }
  },
  {
    id: 'legal-services',
    title: { en: 'Legal Document Services', es: 'Servicios de Documentos Legales' },
    description: { en: 'Access legal templates and attorney consultations for your business', es: 'Acceda a plantillas legales y consultas de abogados para su negocio' },
    icon: <Scale className="text-slate-600" size={28} />,
    category: 'Professional Services',
    color: 'slate',
    features: {
      en: ['Legal templates', 'Contract review', 'Attorney consultation', 'Compliance guidance'],
      es: ['Plantillas legales', 'Revisión de contratos', 'Consulta de abogados', 'Orientación de cumplimiento']
    }
  },
  {
    id: 'virtual-assistant',
    title: { en: 'Virtual Assistant', es: 'Asistente Virtual' },
    description: { en: 'Professional virtual assistant services for administrative tasks', es: 'Servicios profesionales de asistente virtual para tareas administrativas' },
    icon: <HeadphonesIcon className="text-pink-600" size={28} />,
    category: 'Professional Services',
    color: 'pink',
    features: {
      en: ['Administrative support', 'Email management', 'Scheduling', 'Data entry'],
      es: ['Soporte administrativo', 'Gestión de correo', 'Programación', 'Entrada de datos']
    }
  },
  {
    id: 'bookkeeping-services',
    title: { en: 'Bookkeeping & Tax Prep', es: 'Contabilidad y Preparación Fiscal' },
    description: { en: 'Professional bookkeeping and tax preparation services', es: 'Servicios profesionales de contabilidad y preparación fiscal' },
    icon: <BarChart3 className="text-candosa-orange" size={28} />,
    category: 'Financial',
    color: 'orange',
    features: {
      en: ['Monthly bookkeeping', 'Tax preparation', 'Financial reports', 'Expense tracking'],
      es: ['Contabilidad mensual', 'Preparación fiscal', 'Informes financieros', 'Seguimiento de gastos']
    }
  },
  {
    id: 'photography',
    title: { en: 'Professional Photography', es: 'Fotografía Profesional' },
    description: { en: 'High-quality product and business photography services', es: 'Servicios de fotografía de productos y empresarial de alta calidad' },
    icon: <Camera className="text-candosa-orange" size={28} />,
    category: 'Branding',
    color: 'orange',
    features: {
      en: ['Product photography', 'Headshots', 'Location shoots', 'Photo editing'],
      es: ['Fotografía de productos', 'Retratos profesionales', 'Sesiones en ubicación', 'Edición de fotos']
    }
  },
  {
    id: 'print-materials',
    title: { en: 'Print & Marketing Materials', es: 'Materiales Impresos y de Marketing' },
    description: { en: 'Design and print business cards, flyers, and promotional materials', es: 'Diseñe e imprima tarjetas de presentación, folletos y materiales promocionales' },
    icon: <Printer className="text-gray-600" size={28} />,
    category: 'Branding',
    color: 'gray',
    features: {
      en: ['Business cards', 'Brochures & flyers', 'Banners & signage', 'Promotional items'],
      es: ['Tarjetas de presentación', 'Folletos', 'Pancartas y señalización', 'Artículos promocionales']
    }
  },
  {
    id: 'pos-system',
    title: { en: 'Point of Sale System', es: 'Sistema de Punto de Venta' },
    description: { en: 'Modern POS system for retail and restaurant businesses', es: 'Sistema POS moderno para negocios minoristas y restaurantes' },
    icon: <Smartphone className="text-lime-600" size={28} />,
    category: 'Sales',
    color: 'lime',
    features: {
      en: ['Payment processing', 'Inventory tracking', 'Sales reporting', 'Customer loyalty'],
      es: ['Procesamiento de pagos', 'Seguimiento de inventario', 'Informes de ventas', 'Lealtad del cliente']
    }
  }
];

export const AffiliatesService: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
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

  const categories = ['all', 'Branding', 'Digital Presence', 'Marketing', 'HR Services', 'Sales', 'Financial', 'Technology', 'Professional Services'];
  const categoryLabels = {
    en: {
      all: 'All Services',
      Branding: 'Branding',
      'Digital Presence': 'Digital Presence',
      Marketing: 'Marketing',
      'HR Services': 'HR Services',
      Sales: 'Sales',
      Financial: 'Financial',
      Technology: 'Technology',
      'Professional Services': 'Professional Services'
    },
    es: {
      all: 'Todos los Servicios',
      Branding: 'Marca',
      'Digital Presence': 'Presencia Digital',
      Marketing: 'Marketing',
      'HR Services': 'Servicios de RR.HH.',
      Sales: 'Ventas',
      Financial: 'Financiero',
      Technology: 'Tecnología',
      'Professional Services': 'Servicios Profesionales'
    }
  };

  const filteredServices = selectedCategory === 'all'
    ? affiliateServices
    : affiliateServices.filter(service => service.category === selectedCategory);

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
                    item.id === 'affiliates'
                      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-200'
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
                        item.id === 'compliance' ? 'text-candosa-orange dark:text-blue-400' :
                        item.id === 'bookkeeping-spain' ? 'text-candosa-orange' :
                        item.id === 'einvoicing' ? 'text-orange-600 dark:text-orange-400' :
                        'text-gray-500'
                      }`}>
                        {item.badge[language]}
                      </div>
                    )}
                  </div>
                  {item.available && item.id !== 'affiliates' && (
                    <ChevronRight size={16} className="flex-shrink-0 text-gray-400" />
                  )}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className={`flex-1 overflow-y-auto w-full transition-all duration-300 ${isNavOpen ? 'lg:ml-64' : 'lg:ml-64'}`}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex-shrink-0">
                  <Briefcase className="text-candosa-orange dark:text-indigo-400" size={32} />
                </div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                  {language === 'es' ? 'Servicios Empresariales' : 'Business Services'}
                </h1>
              </div>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                {language === 'es'
                  ? 'Todo lo que necesita para hacer crecer su negocio, desde diseño hasta marketing y contratación. Nos asociamos con proveedores de servicios cuidadosamente seleccionados para ahorrarle tiempo y esfuerzo. Cada socio ha sido evaluado por calidad, confiabilidad y valor, para que pueda concentrarse en hacer crecer su negocio con confianza.'
                  : 'Everything you need to grow your business, from design to marketing and hiring. We partner with carefully vetted service providers to save you time and effort. Each partner has been evaluated for quality, reliability, and value, so you can focus on growing your business with confidence.'
                }
              </p>
            </div>

            {/* Category Filter */}
            <div className="mb-8 flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-candosa-orange text-white'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {categoryLabels[language][category as keyof typeof categoryLabels.en]}
                </button>
              ))}
            </div>

            {/* Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 bg-${service.color}-100 dark:bg-${service.color}-900/30 rounded-lg flex items-center justify-center`}>
                      {service.icon}
                    </div>
                    {service.badge && (
                      <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-medium rounded">
                        <Star className="inline w-3 h-3 mr-1" />
                        {service.badge[language]}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {service.title[language]}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {service.description[language]}
                  </p>
                  <ul className="space-y-2 mb-4">
                    {service.features[language].map((feature, index) => (
                      <li key={index} className="text-sm text-gray-700 dark:text-gray-300 flex items-start">
                        <ChevronRight size={16} className="text-candosa-orange mr-1 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button className="w-full px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2">
                    {language === 'es' ? 'Más Información' : 'Learn More'}
                    <ExternalLink size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="bg-candosa-orange/5 dark:bg-candosa-orange/10 border border-candosa-orange/20 dark:border-candosa-orange/30 rounded-lg p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {language === 'es' ? '¿Necesita ayuda eligiendo servicios?' : 'Need help choosing services?'}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {language === 'es'
                  ? 'Nuestro equipo puede recomendar los mejores servicios para su negocio'
                  : 'Our team can recommend the best services for your business'
                }
              </p>
              <button className="px-6 py-3 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg font-medium transition-colors">
                {language === 'es' ? 'Contactar Soporte' : 'Contact Support'}
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Chat Popup */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col z-50 animate-in slide-in-from-bottom-4 duration-200">
          <div className="bg-gradient-to-r from-candosa-orange to-candosa-orange/90 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <MessageCircle size={20} />
              </div>
              <div>
                <h3 className="font-semibold">{language === 'es' ? 'Soporte Candosa' : 'Candosa Support'}</h3>
                <p className="text-xs text-white/80">{language === 'es' ? 'En línea ahora' : 'Online now'}</p>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="p-1 hover:bg-white/20 rounded transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
            <div className="flex gap-2">
              <div className="w-8 h-8 bg-candosa-orange rounded-full flex items-center justify-center flex-shrink-0">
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
              <button onClick={() => chatMessage.trim() && setChatMessage('')} className="px-4 py-2 bg-candosa-orange hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Support Button */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-candosa-orange hover:bg-blue-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center group z-50"
        aria-label={language === 'es' ? 'Soporte' : 'Support'}
      >
        {isChatOpen ? <X size={24} className="group-hover:scale-110 transition-transform" /> : <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />}
      </button>

      {/* AI Chat Modal */}

    </div>
  );
};
