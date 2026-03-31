import React, { useState, useRef, useEffect } from 'react';
import {
  CheckCircle, Menu, X, ChevronDown, Upload, Users, Globe,
  FileText, CreditCard, Building2, Briefcase, Star, ArrowRight,
  Receipt, Shield, Phone,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeToggle } from '../components';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type Lang = 'en' | 'es';

// ─── FAQ Item ─────────────────────────────────────────────────────────────────

const FaqItem: React.FC<{ q: string; a: string }> = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
      >
        <span className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">{q}</span>
        <ChevronDown
          size={18}
          className={`flex-shrink-0 text-gray-400 mt-0.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-4 sm:px-6 sm:pb-5 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed pt-3">{a}</p>
        </div>
      )}
    </div>
  );
};

// ─── Animated Number ──────────────────────────────────────────────────────────

const AnimatedNumber: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}> = ({ value, prefix = '', suffix = '', decimals = 0 }) => {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect(); } },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const duration = 1500;
    let startTime: number | null = null;
    const animate = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(eased * value);
      if (progress < 1) requestAnimationFrame(animate);
      else setCount(value);
    };
    requestAnimationFrame(animate);
  }, [started, value]);

  const display = decimals > 0 ? count.toFixed(decimals) : Math.floor(count).toString();
  return <span ref={ref}>{prefix}{display}{suffix}</span>;
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const NAV_LINKS = {
  en: [
    { label: 'How it works', href: '#how' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],
  es: [
    { label: 'Cómo funciona', href: '#how' },
    { label: 'Precios', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],
};

const STEPS = {
  en: [
    {
      n: '01',
      title: 'Upload your documents online',
      body: 'Quick 100% online form. Our team guides you at every step.',
      items: ['100% online form', 'Personalised support', 'Expert verification'],
    },
    {
      n: '02',
      title: 'Our experts prepare your file the same day',
      body: 'We handle all administrative procedures so you can focus on your business.',
      items: ['Administrative procedures', 'Pro account creation', 'Compliance checks'],
    },
    {
      n: '03',
      title: 'Company registered — NIF arrives by email',
      body: "Your company is live. Your documents and virtual card are ready to use.",
      items: ['Receive your business ID', 'Instant virtual card', 'Ready to do business'],
    },
  ],
  es: [
    {
      n: '01',
      title: 'Sube tus documentos online',
      body: 'Formulario rápido, 100% online. Nuestro equipo te guía en cada paso.',
      items: ['Formulario 100% online', 'Soporte personalizado', 'Verificación por expertos'],
    },
    {
      n: '02',
      title: 'Nuestros expertos preparan tu expediente el mismo día',
      body: 'Gestionamos todos los trámites administrativos para que te centres en tu negocio.',
      items: ['Trámites administrativos', 'Creación de cuenta profesional', 'Controles de cumplimiento'],
    },
    {
      n: '03',
      title: 'Empresa registrada — NIF llega por email',
      body: 'Tu empresa está activa. Tus documentos y tarjeta virtual están listos para usar.',
      items: ['Recibe tu NIF empresarial', 'Tarjeta virtual instantánea', 'Listo para hacer negocios'],
    },
  ],
};

const BUSINESS_TYPES = {
  en: [
    {
      icon: Users,
      title: 'Solopreneurs',
      desc: 'Perfect for: online businesses, service providers, local shops.',
    },
    {
      icon: Briefcase,
      title: 'Merchants & Artisans',
      desc: 'Perfect for: local businesses, family companies, small teams.',
    },
    {
      icon: Building2,
      title: 'Freelancers & Independents',
      desc: 'Perfect for: creatives, digital consultants, tech entrepreneurs.',
    },
    {
      icon: Globe,
      title: 'Small Business Leaders',
      desc: 'Perfect for: construction professionals, service providers, local artisans.',
    },
  ],
  es: [
    {
      icon: Users,
      title: 'Solopreneurs',
      desc: 'Perfecto para: negocios online, proveedores de servicios, comercios locales.',
    },
    {
      icon: Briefcase,
      title: 'Comerciantes y artesanos',
      desc: 'Perfecto para: empresas locales, negocios familiares, pequeños equipos.',
    },
    {
      icon: Building2,
      title: 'Freelances e independientes',
      desc: 'Perfecto para: creativos, consultores digitales, emprendedores tecnológicos.',
    },
    {
      icon: Globe,
      title: 'Directores de pequeñas empresas',
      desc: 'Perfecto para: profesionales de la construcción, artesanos locales.',
    },
  ],
};

const STATS = {
  en: [
    { value: 500, suffix: 'K+', label: 'Companies launched' },
    { value: 24, suffix: 'h', label: 'File validation' },
    { value: 0, prefix: '€', suffix: '', label: 'Hidden fees' },
    { value: 4.8, suffix: '★', label: 'Trustpilot score', decimals: 1 },
  ],
  es: [
    { value: 500, suffix: 'K+', label: 'Empresas lanzadas' },
    { value: 24, suffix: 'h', label: 'Validación del expediente' },
    { value: 0, prefix: '€', suffix: '', label: 'Gastos ocultos' },
    { value: 4.8, suffix: '★', label: 'Puntuación Trustpilot', decimals: 1 },
  ],
};

// Testimonials are language-neutral for name/company/avatar; only text differs
const TESTIMONIALS_BASE = [
  {
    en: '"Creating a company with Candosa was great. As a freelancer, their comprehensive solutions and dedicated team made things so much simpler. I recommend them to anyone."',
    es: '"Crear una empresa con Candosa fue genial. Sus soluciones completas y equipo dedicado hicieron las cosas mucho más sencillas. Los recomiendo a cualquiera."',
    name: 'Tarek Mansour', company: 'Essor Digital',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"Candosa is simply amazing. For my first entrepreneurial project their team was the best I\'ve encountered — responsive, competent, and they truly understand new entrepreneurs."',
    es: '"Candosa es simplemente increíble. Para mi primer proyecto empresarial su equipo fue el mejor. Son receptivos, competentes y entienden las necesidades de los nuevos emprendedores."',
    name: 'Marc Dubois', company: 'MDB Consulting',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"The service was exceptional. Pedro detailed my options and benefits, letting me make informed choices. He\'s an invaluable asset to Candosa."',
    es: '"El servicio fue excepcional. Pedro detalló mis opciones y beneficios, permitiéndome tomar decisiones informadas. Un activo invaluable para Candosa."',
    name: 'Julie Lefèvre', company: 'Studio 37 Design',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"I set up my SASU in under 48 hours. The platform is clean, the team replies instantly, and there were zero surprises on costs. Absolutely recommend."',
    es: '"Constitué mi SASU en menos de 48 horas. La plataforma es clara, el equipo responde al instante y sin sorpresas en los costes. Lo recomiendo totalmente."',
    name: 'Sophie Martin', company: 'SM Creative',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"As someone starting their first company, I was nervous about the admin side. Candosa handled everything. My registration arrived two days after I submitted my documents."',
    es: '"Al crear mi primera empresa, me preocupaba el papeleo. Candosa lo gestionó todo. Mi alta llegó dos días después de entregar los documentos."',
    name: 'Alexandre Petit', company: 'Petit & Co.',
    avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"The process was smoother than I imagined. I had my company registered while still working my day job. Candosa made it completely stress-free."',
    es: '"El proceso fue más sencillo de lo que imaginaba. Registré mi empresa mientras seguía trabajando a jornada completa. Candosa lo hizo sin estrés."',
    name: 'Emma Bernard', company: 'EB Photography',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"Fast, professional, and no hidden fees. I was sceptical of online company creation services but Candosa proved me wrong. My EURL is up and running."',
    es: '"Rápido, profesional y sin gastos ocultos. Era escéptico con los servicios online de creación de empresas, pero Candosa me demostró que me equivocaba."',
    name: 'Thomas Leroy', company: 'Leroy Tech',
    avatar: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"What surprised me most was the support. Any question I had was answered within the hour. The team really cares about getting your company off the ground."',
    es: '"Lo que más me sorprendió fue el soporte. Cada pregunta la respondieron en menos de una hora. El equipo realmente se preocupa por poner en marcha tu empresa."',
    name: 'Camille Rousseau', company: 'CR Formation',
    avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"I shopped around before choosing Candosa. The pricing is transparent, the interface is clean, and everything just works. Already recommended to three colleagues."',
    es: '"Comparé varias opciones antes de elegir Candosa. Los precios son transparentes, la interfaz es clara y todo funciona. Ya lo he recomendado a tres colegas."',
    name: 'Nicolas Lambert', company: 'NL Media',
    avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"From the online form to my company confirmation, the whole thing took less than three days. I genuinely didn\'t expect it to be this easy."',
    es: '"Desde el formulario online hasta la confirmación de mi empresa, todo tardó menos de tres días. Realmente no esperaba que fuera tan fácil."',
    name: 'Isabelle Moreau', company: 'IM Conseil',
    avatar: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"I\'m a builder, not an admin person. Candosa handled all the paperwork while I focused on landing my first clients. That\'s exactly what I needed."',
    es: '"Soy albañil, no un administrativo. Candosa gestionó todo el papeleo mientras yo me centraba en mis primeros clientes. Eso es justo lo que necesitaba."',
    name: 'Pierre Garnier', company: 'PG Bâtiment',
    avatar: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
  {
    en: '"My company was live before my business cards arrived. The dashboard is great for keeping track of everything post-registration."',
    es: '"Mi empresa estaba activa antes de que llegaran mis tarjetas de visita. El panel es genial para hacer seguimiento de todo tras el registro."',
    name: 'Claire Fontaine', company: 'CF Santé',
    avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2',
  },
];

const FAQS = {
  en: [
    {
      q: 'What is a sole trader and is it right for me?',
      a: 'A sole trader (or auto-entrepreneur) is the simplest way to launch a business. Ideal for small projects or side hustles: no capital required, you pay a fixed percentage on your turnover, and administrative procedures are minimal. Candosa helps you set up in minutes.',
    },
    {
      q: 'Why is it important to use Candosa to create a company?',
      a: 'Candosa is much more than a simple company creation service. We offer an all-in-one solution: simplified share capital deposit, administrative formalities 100% handled, pro account activated from day one, and total transparency on costs — no hidden fees.',
    },
    {
      q: 'What types of companies can open a professional account with Candosa?',
      a: 'Candosa supports the following legal structures: SASU, SAS, EURL, SARL, and SCI. Make sure your legal structure suits your activity before starting the process. Our team can advise you on the best option.',
    },
    {
      q: 'What documents are required to create my company?',
      a: "You'll need: a valid identity document, proof of address (less than 3 months old), details of shareholders and directors, and the share capital amount and distribution. Keep your documents digitised to upload them directly through our platform.",
    },
  ],
  es: [
    {
      q: '¿Qué es un autónomo y es adecuado para mí?',
      a: 'El autónomo es la forma más sencilla de lanzar un negocio. Ideal para pequeños proyectos o actividades secundarias: sin capital inicial, pagas un porcentaje fijo sobre tu facturación y los trámites administrativos son mínimos. Candosa te ayuda a configurarlo en minutos.',
    },
    {
      q: '¿Por qué es importante usar Candosa para crear una empresa?',
      a: 'Candosa es mucho más que un simple servicio de creación de empresa. Ofrecemos una solución todo en uno: depósito de capital simplificado, trámites administrativos 100% gestionados, cuenta profesional activa desde el primer día y transparencia total en los costes — sin gastos ocultos.',
    },
    {
      q: '¿Qué tipos de empresas pueden abrir una cuenta profesional con Candosa?',
      a: 'Candosa admite las siguientes formas jurídicas: SASU, SAS, EURL, SARL y SCI. Asegúrate de que tu estructura jurídica se adapta a tu actividad antes de comenzar el proceso. Nuestro equipo puede asesorarte sobre la mejor opción.',
    },
    {
      q: '¿Qué documentos son necesarios para crear mi empresa?',
      a: 'Necesitarás: un documento de identidad válido, justificante de domicilio (menos de 3 meses), datos de socios y administradores, e importe del capital social y su distribución. Digitaliza tus documentos para subirlos directamente a través de nuestra plataforma.',
    },
  ],
};

// ─── Main Component ────────────────────────────────────────────────────────────

export const CandosaHomePage: React.FC = () => {
  const { theme } = useTheme();
  const [language, setLanguage] = useState<Lang>('en');
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = NAV_LINKS[language];
  const steps = STEPS[language];
  const businessTypes = BUSINESS_TYPES[language];
  const stats = STATS[language];
  const testimonials = TESTIMONIALS_BASE.map(({ en, es, name, company, avatar }) => ({
    text: language === 'en' ? en : es,
    name,
    company,
    avatar,
  }));
  const faqs = FAQS[language];

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">

            <div className="flex items-center gap-6">
              <a href="/" className="flex-shrink-0">
                <img
                  src={theme === 'dark' ? candosaLogoDark : candosaLogo}
                  alt="Candosa"
                  className="h-7 sm:h-8"
                />
              </a>
              <nav className="hidden md:flex items-center gap-1">
                {navLinks.map(({ label, href }) => (
                  <a
                    key={href}
                    href={href}
                    className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />

              {/* Language toggle */}
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-1 py-1 gap-0.5">
                {(['en', 'es'] as Lang[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full transition-colors ${
                      language === l
                        ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Phone CTA */}
              <a
                href="tel:+33159134746"
                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Phone size={14} />
                <span className="hidden lg:inline">+33 1 59 13 47 46</span>
              </a>

              {/* Primary CTA */}
              <a
                href="https://dashboard.candosa.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-candosa-orange text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-all active:scale-95"
              >
                {language === 'en' ? 'Get started' : 'Empezar'}
                <ArrowRight size={14} />
              </a>

              {/* Hamburger */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-4 space-y-1">
            {navLinks.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                {label}
              </a>
            ))}
            <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
              <a
                href="https://dashboard.candosa.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-3 bg-candosa-orange text-white font-semibold rounded-xl hover:opacity-90 transition-all"
              >
                {language === 'en' ? 'Get started' : 'Empezar'}
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="bg-gray-950 pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">

          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-candosa-orange/10 border border-candosa-orange/30 rounded-full text-xs font-semibold text-candosa-orange mb-6 sm:mb-8">
            <CheckCircle size={11} />
            {language === 'en'
              ? '500,000+ companies launched · Validated in 24h'
              : '500.000+ empresas lanzadas · Validado en 24h'}
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-white mb-5 sm:mb-6 leading-tight tracking-tight">
            {language === 'en' ? (
              <>Create your company<br /><span className="text-candosa-orange">in 5 minutes.</span></>
            ) : (
              <>Crea tu empresa<br /><span className="text-candosa-orange">en 5 minutos.</span></>
            )}
          </h1>

          <p className="text-base sm:text-xl text-gray-400 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            {language === 'en'
              ? '100% online form. File validated in 24h. One-time payment — no subscription.'
              : 'Formulario 100% online. Expediente validado en 24h. Pago único — sin suscripción.'}
          </p>

          {/* Primary CTA */}
          <a
            href="https://dashboard.candosa.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-candosa-orange text-white font-semibold rounded-xl hover:opacity-90 transition-all active:scale-95 text-base mb-6 sm:mb-8"
          >
            {language === 'en' ? 'Start my company' : 'Crear mi empresa'}
            <ArrowRight size={18} />
          </a>

          {/* Entity-type quick-select */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8 sm:mb-10">
            {(language === 'en'
              ? [
                  { label: 'Create my SASU', href: 'https://dashboard.candosa.com/create-order?legal_form=SASU' },
                  { label: 'Create my EURL', href: 'https://dashboard.candosa.com/create-order?legal_form=EURL' },
                  { label: 'Create my micro-enterprise', href: 'https://dashboard.candosa.com/create-order?legal_form=MICROENTERPRISE' },
                ]
              : [
                  { label: 'Crear mi SASU', href: 'https://dashboard.candosa.com/create-order?legal_form=SASU' },
                  { label: 'Crear mi EURL', href: 'https://dashboard.candosa.com/create-order?legal_form=EURL' },
                  { label: 'Crear mi microempresa', href: 'https://dashboard.candosa.com/create-order?legal_form=MICROENTERPRISE' },
                ]
            ).map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-500 text-sm font-medium text-gray-300 hover:text-white rounded-full transition-all"
              >
                <Building2 size={13} className="text-candosa-orange" />
                {label}
              </a>
            ))}
          </div>

          {/* Trust pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-500">
            {(language === 'en'
              ? ['100% online', 'Validated in 24h', 'One-time payment', 'Expert support']
              : ['100% online', 'Validado en 24h', 'Pago único', 'Soporte experto']
            ).map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <CheckCircle size={12} className="text-candosa-orange" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────────── */}
      <section id="how" className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">
              {language === 'en' ? 'How it works' : 'Cómo funciona'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              {language === 'en'
                ? 'How do I create my company with Candosa?'
                : '¿Cómo creo mi empresa con Candosa?'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              {language === 'en'
                ? 'We simplify every step so you can focus on what matters. No hidden fees, human support at every stage.'
                : 'Simplificamos cada paso para que te concentres en lo que importa. Sin gastos ocultos, soporte humano en cada etapa.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {steps.map(({ n, title, body, items }, i) => (
              <div
                key={i}
                className="relative flex flex-col p-6 sm:p-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:shadow-lg hover:border-candosa-orange/30 dark:hover:border-candosa-orange/30 transition-all"
              >
                <div className="absolute top-5 right-5 sm:top-6 sm:right-6 text-4xl sm:text-5xl font-black text-gray-100 dark:text-gray-800 select-none">
                  {n}
                </div>
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-candosa-orange/10 mb-5">
                  <Upload size={18} className="text-candosa-orange" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">{body}</p>
                <ul className="space-y-2.5 flex-1 mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle size={14} className="text-candosa-orange flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 sm:mt-12 text-center">
            <a
              href="https://dashboard.candosa.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-candosa-orange text-white font-semibold rounded-xl hover:opacity-90 transition-all active:scale-95"
            >
              {language === 'en' ? 'Create my company' : 'Crear mi empresa'}
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* ── Business Types ──────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-candosa-cream-light dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">
              {language === 'en' ? 'For every entrepreneur' : 'Para cada emprendedor'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              {language === 'en'
                ? 'Solutions for every type of solo entrepreneur.'
                : 'Soluciones para cada tipo de emprendedor.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              {language === 'en'
                ? 'Whatever your business type, Candosa has you covered from registration to invoicing.'
                : 'Cualquiera que sea tu tipo de negocio, Candosa te cubre desde el registro hasta la facturación.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {businessTypes.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={i}
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-candosa-orange/30 dark:hover:border-candosa-orange/30 transition-all group"
              >
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-candosa-orange/10 mb-4 group-hover:bg-candosa-orange/20 transition-colors">
                  <Icon size={18} className="text-candosa-orange" />
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 sm:mt-12 text-center">
            <a
              href="https://dashboard.candosa.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-candosa-orange text-white font-semibold rounded-xl hover:opacity-90 transition-all active:scale-95"
            >
              {language === 'en' ? 'Start your journey' : 'Comienza tu camino'}
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* ── Stats ───────────────────────────────────────────────────────────── */}
      <div className="bg-gray-950 py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 sm:gap-16">
            <div className="text-center lg:text-left max-w-md">
              <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
                {language === 'en' ? 'Global impact' : 'Impacto global'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
                {language === 'en'
                  ? 'We helped launch more than 500,000 companies internationally.'
                  : 'Hemos ayudado a lanzar más de 500.000 empresas a nivel internacional.'}
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-8 flex-shrink-0">
              {stats.map(({ value, prefix = '', suffix = '', decimals = 0, label }) => (
                <div key={label} className="text-center">
                  <div className="text-3xl sm:text-4xl font-black text-candosa-orange mb-1">
                    <AnimatedNumber value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
                  </div>
                  <div className="text-xs text-gray-500 leading-snug max-w-[80px] mx-auto">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Testimonials ────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-white dark:bg-gray-950 overflow-hidden">
        <style>{`
          @keyframes marquee-slide {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
          .marquee-track {
            animation: marquee-slide 48s linear infinite;
          }
          .marquee-track:hover {
            animation-play-state: paused;
          }
        `}</style>

        <div className="text-center mb-10 sm:mb-14 px-4 sm:px-6">
          <p className="text-xs sm:text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">
            {language === 'en' ? 'Testimonials' : 'Testimonios'}
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
            {language === 'en' ? 'Our customers love us.' : 'Nuestros clientes nos adoran.'}
          </h2>
          <p className="text-sm sm:text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            {language === 'en'
              ? 'Our customers love how Candosa simplifies their procedures and makes running their company effortless.'
              : 'Nuestros clientes adoran cómo Candosa simplifica sus trámites y facilita la gestión de su empresa.'}
          </p>
        </div>

        {/* Marquee */}
        <div className="relative">
          {/* Fade edges */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-white dark:from-gray-950 to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-l from-white dark:from-gray-950 to-transparent z-10" />

          <div className="marquee-track flex gap-4" style={{ width: 'max-content' }}>
            {[...testimonials, ...testimonials].map(({ text, name, company, avatar }, i) => (
              <div
                key={i}
                className="flex-shrink-0 w-72 sm:w-80 flex flex-col p-5 sm:p-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} size={13} className="text-candosa-orange fill-candosa-orange" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-1 mb-5 italic">{text}</p>
                <div className="flex items-center gap-3">
                  <img
                    src={avatar}
                    alt={name}
                    className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-gray-100 dark:border-gray-700"
                  />
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tools CTA ───────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-gray-950">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-16 items-center">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-candosa-orange/10 border border-candosa-orange/30 rounded-full text-xs font-semibold text-candosa-orange mb-5 sm:mb-6">
                <Receipt size={12} />
                {language === 'en' ? 'Invoicing tools' : 'Herramientas de facturación'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4 sm:mb-5 leading-tight">
                {language === 'en'
                  ? 'Start creating quotes and invoices.'
                  : 'Empieza a crear presupuestos y facturas.'}
              </h2>
              <p className="text-sm sm:text-base text-gray-400 leading-relaxed mb-6 sm:mb-8">
                {language === 'en'
                  ? 'Ready to share your quote or invoice with your client. If you created your company with us, you can track and edit these documents at any time.'
                  : 'Listo para compartir tu presupuesto o factura con tu cliente. Si creaste tu empresa con nosotros, podrás hacer seguimiento y modificar estos documentos en cualquier momento.'}
              </p>
              <a
                href="/services/einvoicing"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition-all active:scale-95"
              >
                {language === 'en' ? 'Create a document' : 'Crear un documento'}
                <ArrowRight size={16} />
              </a>
            </div>

            {/* Mock UI preview */}
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between mb-5">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {language === 'en' ? 'Recent documents' : 'Documentos recientes'}
                </div>
                <div className="w-2 h-2 rounded-full bg-candosa-orange animate-pulse" />
              </div>

              {[
                {
                  icon: FileText,
                  label: language === 'en' ? 'Invoice #2025-001' : 'Factura #2025-001',
                  sub: 'Acme Corp · €1,210.00',
                  status: language === 'en' ? 'Paid' : 'Pagado',
                  statusColor: 'bg-emerald-500/20 text-emerald-400',
                },
                {
                  icon: FileText,
                  label: language === 'en' ? 'Quote #2025-034' : 'Presupuesto #2025-034',
                  sub: 'Tech Solutions · €850.00',
                  status: language === 'en' ? 'Pending' : 'Pendiente',
                  statusColor: 'bg-amber-500/20 text-amber-400',
                },
                {
                  icon: CreditCard,
                  label: language === 'en' ? 'Virtual card' : 'Tarjeta virtual',
                  sub: '**** **** **** 4242',
                  status: language === 'en' ? 'Active' : 'Activa',
                  statusColor: 'bg-emerald-500/20 text-emerald-400',
                },
              ].map(({ icon: Icon, label, sub, status, statusColor }, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-800 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-candosa-orange/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon size={14} className="text-candosa-orange" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">{label}</div>
                      <div className="text-xs text-gray-500">{sub}</div>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor}`}>
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-xs sm:text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">
              FAQ
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              {language === 'en' ? 'Frequently asked questions.' : 'Preguntas frecuentes.'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === 'en'
                ? <>More questions? Read all our FAQs on our <a href="https://help.candosa.com" className="text-primary-600 dark:text-primary-400 hover:underline">Help Centre</a>.</>
                : <>¿Más preguntas? Lee todas nuestras FAQs en nuestro <a href="https://help.candosa.com" className="text-primary-600 dark:text-primary-400 hover:underline">Centro de Ayuda</a>.</>
              }
            </p>
          </div>
          <div className="space-y-3">
            {faqs.map(({ q, a }) => <FaqItem key={q} q={q} a={a} />)}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-950">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-candosa-orange/10 border border-candosa-orange/30 rounded-full text-xs font-semibold text-candosa-orange mb-6 sm:mb-8">
            <Shield size={12} />
            {language === 'en'
              ? '100% online · Expert support · No hidden fees'
              : '100% online · Soporte experto · Sin gastos ocultos'}
          </div>

          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-4 sm:mb-5 leading-tight">
            {language === 'en'
              ? <><>Launch your company<br />today.</></>
              : <><>Lanza tu empresa<br />hoy.</></>
            }
          </h2>

          <p className="text-sm sm:text-lg text-gray-400 mb-8 sm:mb-10 max-w-xl mx-auto leading-relaxed">
            {language === 'en'
              ? 'Fast form, 100% online. File validated in 24h. One-time payment, no subscription.'
              : 'Formulario rápido, 100% online. Expediente validado en 24h. Pago único, sin suscripción.'}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
            <a
              href="https://dashboard.candosa.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-candosa-orange text-white font-semibold rounded-xl hover:opacity-90 transition-all active:scale-95 text-base"
            >
              {language === 'en' ? 'Create my company' : 'Crear mi empresa'}
              <ArrowRight size={18} />
            </a>
            <a
              href="#faq"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 border border-gray-700 text-gray-300 hover:border-gray-500 hover:text-white rounded-xl transition-all text-base font-semibold"
            >
              {language === 'en' ? 'Read the FAQ' : 'Leer las FAQ'}
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="bg-gray-950 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-8 sm:mb-10">
            <div className="col-span-2 sm:col-span-1">
              <img src={candosaLogoDark} alt="Candosa" className="h-7 sm:h-8 mb-4" />
              <p className="text-sm text-gray-500 leading-relaxed">
                {language === 'en'
                  ? 'Create your company, simply and at the best price.'
                  : 'Crea tu empresa, fácilmente y al mejor precio.'}
              </p>
            </div>

            {(language === 'en'
              ? [
                  { heading: 'Candosa', links: ['Create my company', 'Pricing', 'About', 'FAQ'] },
                  { heading: 'Legal', links: ['Privacy Policy', 'Terms of Service'] },
                  { heading: 'Tools', links: ['Quotes & Invoices', 'Dashboard'] },
                ]
              : [
                  { heading: 'Candosa', links: ['Crear mi empresa', 'Precios', 'Acerca de', 'FAQ'] },
                  { heading: 'Legal', links: ['Política de privacidad', 'Términos de uso'] },
                  { heading: 'Herramientas', links: ['Presupuestos y facturas', 'Panel'] },
                ]
            ).map(({ heading, links }) => (
              <div key={heading}>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">{heading}</h4>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-xs sm:text-sm text-gray-500 hover:text-gray-300 transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-6 sm:pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <p className="text-xs text-gray-600">
              © 2025 Candosa SAS · 74, rue de Rome — 75008 Paris
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-600">
              <a
                href="https://www.linkedin.com/company/candosa"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-400 transition-colors"
              >
                LinkedIn
              </a>
              <a
                href="https://www.instagram.com/candosaglobal"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-400 transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};
