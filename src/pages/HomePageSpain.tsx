import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle, Menu, X, ChevronDown, Zap, Star,
  ShoppingCart, Building2, Users, Briefcase,
  ReceiptText, FileText, Lock, Bell, Upload, Phone,
  ArrowRight, AlertTriangle, Play, Calendar,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeToggle } from '../components';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type Lang = 'en' | 'es';

// ─── Calendar Data ─────────────────────────────────────────────────────────────

const DAY_NAMES = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
};

const TIME_SLOTS = [
  '9:00', '9:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

function getUpcomingWeekdays(): Date[] {
  const days: Date[] = [];
  const d = new Date();
  while (days.length < 5) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d));
  }
  return days;
}

const UPCOMING_DAYS = getUpcomingWeekdays();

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

// ─── FAQ Item ────────────────────────────────────────────────────────────────

const FaqItem: React.FC<{ q: string; a: string }> = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors"
      >
        <span className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">{q}</span>
        <ChevronDown size={18} className={`flex-shrink-0 text-gray-500 dark:text-gray-400 mt-0.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-4 sm:px-6 sm:pb-5 bg-gray-50 dark:bg-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const NAV_LINKS = {
  en: [
    { label: 'Who it\'s for', href: '#who' },
    { label: 'How it works', href: '#how' },
    { label: 'Testimonials', href: '#testimonials' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],
  es: [
    { label: '¿Para quién?', href: '#who' },
    { label: 'Cómo funciona', href: '#how' },
    { label: 'Opiniones', href: '#testimonials' },
    { label: 'Precios', href: '#pricing' },
    { label: 'Preguntas', href: '#faq' },
  ],
};

const PAIN_POINTS = {
  en: [
    'Hours lost gathering invoices every quarter',
    'Anxiety before every tax deadline',
    'Unexpected gestoría bills at the end of the year',
    'Fear of AEAT inspections and non-compliance fines',
    'Confusion over Veri*factu and B2B e-invoicing rules',
  ],
  es: [
    'Horas perdidas recopilando facturas cada trimestre',
    'Ansiedad antes de cada plazo fiscal',
    'Facturas inesperadas de tu gestoría a fin de año',
    'Miedo a inspecciones de la AEAT y multas por incumplimiento',
    'Confusión con Veri*factu y las nuevas normas de facturación electrónica B2B',
  ],
};

const SEGMENTS = {
  en: [
    {
      icon: Briefcase,
      title: 'Autónomos & Freelancers',
      desc: 'Designers, consultants, coaches, therapists. You bill clients and do great work — we handle the IVA, IRPF, and Veri*factu so you never miss a deadline.',
      tags: ['Modelo 303', 'IRPF', 'Veri*factu'],
    },
    {
      icon: ShoppingCart,
      title: 'Digital Businesses',
      desc: 'E-commerce, SaaS, infoproducers, content creators. Cross-border sales, platform commissions, digital goods VAT — we understand the complexity of online business.',
      tags: ['Cross-border VAT', 'E-commerce', 'Digital goods'],
    },
    {
      icon: Users,
      title: 'Small Companies (PYMEs)',
      desc: 'From 2 employees to 50, we manage payroll withholding, corporate tax, quarterly IVA, and full Veri*factu compliance — so your team stays focused on growth.',
      tags: ['Modelo 200', 'Nóminas', 'SII'],
    },
    {
      icon: Building2,
      title: 'Real Estate & Investors',
      desc: 'Property companies, landlords, flippers, and rental specialists. We handle rental income declarations, property transfers, and IVA on commercial leases.',
      tags: ['Rental income', 'ITP/AJD', 'Commercial leases'],
    },
  ],
  es: [
    {
      icon: Briefcase,
      title: 'Autónomos y Freelancers',
      desc: 'Diseñadores, consultores, coaches, terapeutas. Tú facturas y haces un trabajo excelente — nosotros nos encargamos del IVA, IRPF y Veri*factu para que nunca pierdas un plazo.',
      tags: ['Modelo 303', 'IRPF', 'Veri*factu'],
    },
    {
      icon: ShoppingCart,
      title: 'Negocios Digitales',
      desc: 'E-commerce, SaaS, infoproductores, creadores de contenido. Ventas transfronterizas, comisiones de plataformas, IVA en bienes digitales — entendemos la complejidad del negocio online.',
      tags: ['IVA transfronterizo', 'E-commerce', 'Bienes digitales'],
    },
    {
      icon: Users,
      title: 'Pequeñas Empresas (PYMEs)',
      desc: 'De 2 a 50 empleados: gestionamos retenciones en nóminas, impuesto de sociedades, IVA trimestral y cumplimiento completo de Veri*factu — para que tu equipo se centre en crecer.',
      tags: ['Modelo 200', 'Nóminas', 'SII'],
    },
    {
      icon: Building2,
      title: 'Inmobiliarias e Inversores',
      desc: 'Empresas inmobiliarias, propietarios, flippers y especialistas en alquiler. Gestionamos declaraciones de rentas, transmisiones de propiedades e IVA en arrendamientos comerciales.',
      tags: ['Rentas de alquiler', 'ITP/AJD', 'Arrendamientos'],
    },
  ],
};

const STEPS = {
  en: [
    {
      n: '01',
      title: 'Message us on WhatsApp',
      body: 'Drop your number and a Candosa advisor contacts you within minutes. We set up your account, collect your CIF/NIF, and connect your existing data — all over WhatsApp.',
    },
    {
      n: '02',
      title: 'Upload your documents',
      body: 'Send photos or files of your invoices, receipts, and bank statements. Our AI reads and categorises everything instantly. Your dedicated gestor reviews and approves.',
    },
    {
      n: '03',
      title: 'We handle everything else',
      body: 'Tax filings, Veri*factu reporting, compliance calendar, secure archive. You get notifications when anything is filed or needs attention — nothing else.',
    },
  ],
  es: [
    {
      n: '01',
      title: 'Escríbenos por WhatsApp',
      body: 'Deja tu número y un asesor de Candosa te contacta en minutos. Configuramos tu cuenta, recogemos tu CIF/NIF y conectamos tus datos existentes — todo por WhatsApp.',
    },
    {
      n: '02',
      title: 'Sube tus documentos',
      body: 'Envía fotos o archivos de tus facturas, recibos y extractos bancarios. Nuestra IA lo lee y categoriza todo al instante. Tu gestor dedicado revisa y aprueba.',
    },
    {
      n: '03',
      title: 'Nosotros nos encargamos del resto',
      body: 'Declaraciones fiscales, informes Veri*factu, calendario de cumplimiento, archivo seguro. Recibes notificaciones cuando se presenta algo o necesita atención — nada más.',
    },
  ],
};

const TESTIMONIALS = {
  en: [
    {
      name: 'Mathias K.',
      role: 'SaaS founder · Digital nomad, Barcelona',
      text: 'As a German running a SaaS in Spain, the tax complexity was overwhelming. Candosa sorted our cross-border VAT, Veri*factu compliance, and quarterly filings in days. I finally sleep at night.',
      stars: 5,
      photo: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
    },
    {
      name: 'Javier R.',
      role: 'E-commerce founder · Madrid',
      text: "Switched from a traditional gestoría after 4 years. The difference is night and day — Candosa knows online business taxation inside out. I haven't worried about a deadline in 9 months.",
      stars: 5,
      photo: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
    },
    {
      name: 'Gabriel S.',
      role: 'Property investor · Valencia',
      text: 'I manage 12 rentals and was drowning in paperwork. Candosa automated everything. My tax returns are filed on time, my documents are always accessible, and I sleep well again.',
      stars: 5,
      photo: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
    },
  ],
  es: [
    {
      name: 'Mathias K.',
      role: 'Fundador SaaS · Nómada digital, Barcelona',
      text: 'Como alemán con un SaaS en España, la complejidad fiscal era abrumadora. Candosa resolvió nuestro IVA transfronterizo, el cumplimiento de Veri*factu y las declaraciones trimestrales en días. Por fin duermo bien.',
      stars: 5,
      photo: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
    },
    {
      name: 'Javier R.',
      role: 'Fundador de e-commerce · Madrid',
      text: 'Cambié de una gestoría tradicional después de 4 años. La diferencia es brutal — Candosa conoce la fiscalidad del negocio online a fondo. Llevo 9 meses sin preocuparme de ningún plazo.',
      stars: 5,
      photo: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
    },
    {
      name: 'Gabriel S.',
      role: 'Inversor inmobiliario · Valencia',
      text: 'Gestiono 12 alquileres y estaba ahogado en papeleo. Candosa lo automatizó todo. Mis declaraciones se presentan a tiempo, mis documentos están siempre accesibles, y por fin duermo tranquilo.',
      stars: 5,
      photo: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
    },
  ],
};

const PLANS = {
  en: [
    {
      name: 'Autónomo', price: '€29', period: '/month',
      desc: 'For self-employed professionals and freelancers.',
      features: ['Veri*factu-certified invoicing', 'Quarterly IVA (Modelo 303)', 'Annual IRPF support', '4-year document archive', 'Compliance calendar', 'WhatsApp support'],
      highlighted: false,
    },
    {
      name: 'PYME', price: '€79', period: '/month',
      desc: 'For small companies and growing businesses.',
      features: ['Everything in Autónomo', 'Corporate tax (Modelo 200)', 'Payroll & nóminas (Modelo 111)', 'AI document processing', 'Gestor dashboard', 'Priority WhatsApp support'],
      highlighted: true,
    },
    {
      name: 'Empresa', price: 'Custom', period: '',
      desc: 'For companies above €6M turnover requiring SII.',
      features: ['Everything in PYME', 'SII real-time VAT reporting', 'Multi-entity management', 'API integrations', 'Dedicated gestor', '24/7 support'],
      highlighted: false,
    },
  ],
  es: [
    {
      name: 'Autónomo', price: '29€', period: '/mes',
      desc: 'Para profesionales autónomos y freelancers.',
      features: ['Facturación certificada Veri*factu', 'IVA trimestral (Modelo 303)', 'Soporte IRPF anual', 'Archivo de documentos 4 años', 'Calendario de cumplimiento', 'Soporte por WhatsApp'],
      highlighted: false,
    },
    {
      name: 'PYME', price: '79€', period: '/mes',
      desc: 'Para pequeñas empresas y negocios en crecimiento.',
      features: ['Todo en Autónomo', 'Impuesto de sociedades (Modelo 200)', 'Nóminas y retenciones (Modelo 111)', 'Procesamiento de documentos con IA', 'Panel de gestor', 'Soporte prioritario por WhatsApp'],
      highlighted: true,
    },
    {
      name: 'Empresa', price: 'Personalizado', period: '',
      desc: 'Para empresas con más de 6M€ con SII.',
      features: ['Todo en PYME', 'Reporte de IVA en tiempo real (SII)', 'Gestión multi-entidad', 'Integraciones API', 'Gestor dedicado', 'Soporte 24/7'],
      highlighted: false,
    },
  ],
};

const FAQS = {
  en: [
    { q: 'What is Veri*factu and do I need to comply?', a: 'Veri*factu is the Spanish government\'s anti-fraud invoicing system. From July 2025 (large companies) and January 2026 (SMEs and autónomos), all businesses must use certified invoicing software that sends a copy of every invoice to the Agencia Tributaria in real time. Candosa is certified and handles this automatically.' },
    { q: 'How quickly can I get started?', a: 'Most clients are fully onboarded within 24–48 hours. After your first WhatsApp conversation, we set up your account, import your existing data, and your gestor is ready. No long contracts or complicated setup.' },
    { q: 'Will I still have a real human gestor?', a: 'Yes — always. Technology handles the repetitive tasks (document processing, Veri*factu reporting, deadline tracking) so your gestor can focus on advising you. You can reach your gestor directly on WhatsApp at any time.' },
    { q: 'What happens if my invoices don\'t meet the new B2B e-invoicing requirements?', a: 'Under the Ley Crea y Crece, non-compliant invoices can be rejected by clients and may not be deductible for VAT or corporate tax purposes. Non-compliance with Veri*factu can result in fines from €1,000 to €10,000 per infraction. Candosa eliminates this risk.' },
    { q: 'Can Candosa handle cross-border sales and EU VAT?', a: 'Yes. We specialise in digital businesses and e-commerce with cross-border EU transactions. This includes OSS registration, digital goods VAT, marketplace commissions, and intra-community operations.' },
    { q: 'What if I already have a gestoría?', a: 'We make switching easy. We request your historical documents and import everything. Many clients are surprised at how much faster and cheaper Candosa is compared to their previous gestoría.' },
  ],
  es: [
    { q: '¿Qué es Veri*factu y tengo que cumplir?', a: 'Veri*factu es el sistema anti-fraude de facturación del gobierno español. Desde julio de 2025 (grandes empresas) y enero de 2026 (PYMEs y autónomos), todas las empresas deben usar software certificado que envíe cada factura a la Agencia Tributaria en tiempo real. Candosa está certificado y lo gestiona automáticamente.' },
    { q: '¿Cuánto tarda el proceso de alta?', a: 'La mayoría de los clientes están completamente dados de alta en 24-48 horas. Tras tu primera conversación por WhatsApp, configuramos tu cuenta, importamos tus datos existentes y tu gestor ya está listo. Sin contratos largos ni configuraciones complicadas.' },
    { q: '¿Seguiré teniendo un gestor humano?', a: 'Sí, siempre. La tecnología se encarga de las tareas repetitivas (procesamiento de documentos, informes Veri*factu, seguimiento de plazos) para que tu gestor pueda centrarse en asesorarte. Puedes contactar a tu gestor directamente por WhatsApp en cualquier momento.' },
    { q: '¿Qué pasa si mis facturas no cumplen los nuevos requisitos B2B?', a: 'Según la Ley Crea y Crece, las facturas no conformes pueden ser rechazadas y pueden no ser deducibles a efectos de IVA o impuesto de sociedades. El incumplimiento de Veri*factu puede resultar en multas de 1.000 € a 10.000 € por infracción. Candosa elimina este riesgo.' },
    { q: '¿Puede Candosa gestionar ventas transfronterizas e IVA en la UE?', a: 'Sí. Estamos especializados en negocios digitales y e-commerce con operaciones transfronterizas en la UE. Esto incluye el registro OSS, IVA en bienes digitales, comisiones de marketplaces y operaciones intracomunitarias.' },
    { q: '¿Qué pasa si ya tengo una gestoría?', a: 'Hacemos el cambio fácil. Solicitamos tus documentos históricos e importamos todo. Muchos clientes se sorprenden de lo mucho más rápido y económico que es Candosa en comparación con su gestoría anterior.' },
  ],
};

const FEATURES_TECH = {
  en: [
    { icon: ReceiptText, title: 'Veri*factu-Certified Invoicing', desc: 'Every invoice automatically fingerprinted, chained, and reported to the AEAT in real time.' },
    { icon: Upload, title: 'AI Document Processing', desc: 'Photo or file — our AI reads, extracts, and categorises invoices and receipts instantly.' },
    { icon: FileText, title: 'Automated Tax Filings', desc: 'Modelo 303, 390, 111, 200 — prepared and submitted on time, every time.' },
    { icon: Lock, title: '4-Year Secure Archive', desc: 'Every document encrypted and retained for the legally required period, one click away.' },
    { icon: Bell, title: 'Compliance Calendar', desc: 'Automated alerts before every Spanish tax deadline. Never miss a filing window again.' },
    { icon: Zap, title: 'Real-Time Reporting', desc: 'SII VAT ledger submission for large companies — within the mandatory 4-day window.' },
  ],
  es: [
    { icon: ReceiptText, title: 'Facturación Certificada Veri*factu', desc: 'Cada factura con huella única, encadenada y reportada a la AEAT en tiempo real automáticamente.' },
    { icon: Upload, title: 'Procesamiento de Documentos con IA', desc: 'Foto o archivo — nuestra IA lee, extrae y categoriza facturas y recibos al instante.' },
    { icon: FileText, title: 'Declaraciones Fiscales Automáticas', desc: 'Modelo 303, 390, 111, 200 — preparados y presentados a tiempo, siempre.' },
    { icon: Lock, title: 'Archivo Seguro de 4 Años', desc: 'Cada documento cifrado y conservado el período legal, accesible con un clic.' },
    { icon: Bell, title: 'Calendario de Cumplimiento', desc: 'Alertas automáticas antes de cada plazo fiscal español. Nunca más pierdas un trámite.' },
    { icon: Zap, title: 'Reporte en Tiempo Real', desc: 'Presentación de libros de IVA SII para grandes empresas — dentro de la ventana obligatoria de 4 días.' },
  ],
};

// ─── Flow Diagram ─────────────────────────────────────────────────────────────

const STEP_TOOLTIPS = {
  en: [
    {
      title: 'Sign up',
      body: 'Create your account in minutes over WhatsApp. We collect your CIF/NIF, business type, and import any existing data — no forms, no waiting.',
    },
    {
      title: 'Meet your advisor',
      body: 'A certified gestor is assigned personally to your account. Message them directly on WhatsApp at any time — they know your business.',
    },
    {
      title: 'Upload your invoices',
      body: 'Send photos or files — invoices, receipts, bank statements. Any format accepted. Our AI reads and categorises everything instantly.',
    },
    {
      title: 'Complete the information',
      body: 'Our AI validates and cross-checks every document. Your gestor reviews for accuracy before anything is ever submitted.',
    },
    {
      title: 'Candosa handles it all',
      body: 'Tax filings (Modelo 303, 200, 111), Veri*factu real-time reporting, compliance calendar, and 4-year encrypted archive — all automated.',
    },
    {
      title: 'See your results',
      body: 'Track every filing, deadline, and document in your dashboard. You get notified when anything is filed or needs your attention — nothing else.',
    },
  ],
  es: [
    {
      title: 'Inscríbete',
      body: 'Crea tu cuenta en minutos por WhatsApp. Recogemos tu CIF/NIF, tipo de negocio e importamos tus datos existentes — sin formularios, sin esperas.',
    },
    {
      title: 'Conoce a tu gestor',
      body: 'Un gestor certificado se asigna personalmente a tu cuenta. Escríbele directamente por WhatsApp en cualquier momento — conoce tu negocio.',
    },
    {
      title: 'Sube tus facturas',
      body: 'Envía fotos o archivos — facturas, recibos, extractos bancarios. Cualquier formato. Nuestra IA los lee y categoriza todo al instante.',
    },
    {
      title: 'Completa la información',
      body: 'Nuestra IA valida y cruza cada documento. Tu gestor revisa la precisión antes de que se presente cualquier cosa.',
    },
    {
      title: 'Candosa se encarga de todo',
      body: 'Declaraciones fiscales (Modelo 303, 200, 111), informes Veri*factu en tiempo real, calendario de cumplimiento y archivo cifrado de 4 años — todo automatizado.',
    },
    {
      title: 'Mira tus resultados',
      body: 'Sigue cada declaración, plazo y documento en tu panel. Recibes notificaciones cuando se presenta algo o necesita tu atención — nada más.',
    },
  ],
};

const FlowDiagram: React.FC<{ language: Lang; isDark: boolean }> = ({ language, isDark }) => {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const teal = '#14B8A6';
  const pillFill = isDark ? '#1F2937' : '#FFFFFF';
  const textFill = isDark ? '#F3F4F6' : '#1F2937';
  const stepY = 145;
  const pillH = 56;
  const pillTop = stepY - pillH / 2;

  const steps = language === 'en' ? [
    { cx: 65,  w: 110, lines: ['Sign up'] },
    { cx: 204, w: 128, lines: ['Meet your', 'advisor'] },
    { cx: 360, w: 144, lines: ['Upload your', 'invoices'] },
    { cx: 518, w: 132, lines: ['Complete the', 'information'] },
    { cx: 676, w: 144, lines: ['Candosa', 'handles it all'] },
    { cx: 828, w: 120, lines: ['See your', 'results'] },
  ] : [
    { cx: 65,  w: 110, lines: ['Inscríbite'] },
    { cx: 204, w: 128, lines: ['Conoce a tu', 'gestor'] },
    { cx: 360, w: 144, lines: ['Sube tus facturas', 'a la App'] },
    { cx: 518, w: 132, lines: ['Completa la', 'información'] },
    { cx: 676, w: 144, lines: ['Candosa se', 'encarga de todo'] },
    { cx: 828, w: 120, lines: ['Mira tus', 'resultados'] },
  ];

  const arrows: [number, number][] = [
    [120, 140], [268, 288], [432, 452], [584, 604], [748, 768],
  ];

  const tooltips = STEP_TOOLTIPS[language];
  const active = hoveredStep !== null ? tooltips[hoveredStep] : null;

  return (
    <div>
      <svg viewBox="0 0 920 295" width="100%" style={{ display: 'block' }}>
        {/* Outer dashed ellipse */}
        <ellipse cx="447" cy="149" rx="437" ry="112"
          fill="none" stroke={teal} strokeWidth="1.8" strokeDasharray="9 5" />
        {/* Inner dashed ellipse */}
        <ellipse cx="447" cy="149" rx="185" ry="112"
          fill="none" stroke={teal} strokeWidth="1.8" strokeDasharray="9 5" />

        {/* Step pills */}
        {steps.map((step, i) => {
          const isHovered = hoveredStep === i;
          return (
            <g
              key={i}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredStep(i)}
              onMouseLeave={() => setHoveredStep(null)}
            >
              {/* Larger transparent hit area */}
              <rect
                x={step.cx - step.w / 2 - 8} y={pillTop - 8}
                width={step.w + 16} height={pillH + 16} rx={32}
                fill="transparent"
              />
              <rect
                x={step.cx - step.w / 2} y={pillTop}
                width={step.w} height={pillH} rx={28}
                fill={isHovered ? teal : pillFill}
                stroke={teal} strokeWidth={isHovered ? '2.5' : '1.8'}
                style={{ transition: 'fill 0.15s' }}
              />
              {step.lines.length === 1 ? (
                <text x={step.cx} y={stepY + 5} textAnchor="middle" fontSize="12.5"
                  fill={isHovered ? '#FFFFFF' : textFill}
                  fontFamily="Inter, system-ui, sans-serif" fontWeight={isHovered ? '600' : '500'}
                  style={{ pointerEvents: 'none' }}>
                  {step.lines[0]}
                </text>
              ) : (
                <>
                  <text x={step.cx} y={stepY - 4} textAnchor="middle" fontSize="11.5"
                    fill={isHovered ? '#FFFFFF' : textFill}
                    fontFamily="Inter, system-ui, sans-serif" fontWeight={isHovered ? '600' : '500'}
                    style={{ pointerEvents: 'none' }}>
                    {step.lines[0]}
                  </text>
                  <text x={step.cx} y={stepY + 11} textAnchor="middle" fontSize="11.5"
                    fill={isHovered ? '#FFFFFF' : textFill}
                    fontFamily="Inter, system-ui, sans-serif" fontWeight={isHovered ? '600' : '500'}
                    style={{ pointerEvents: 'none' }}>
                    {step.lines[1]}
                  </text>
                </>
              )}
              {/* Step number indicator */}
              <text x={step.cx} y={pillTop - 4} textAnchor="middle" fontSize="9"
                fill={isHovered ? teal : (isDark ? '#6B7280' : '#9CA3AF')}
                fontFamily="Inter, system-ui, sans-serif" fontWeight="700"
                style={{ pointerEvents: 'none' }}>
                {String(i + 1).padStart(2, '0')}
              </text>
            </g>
          );
        })}

        {/* Arrows between steps */}
        {arrows.map(([x1, x2], i) => (
          <g key={i}>
            <line x1={x1} y1={stepY} x2={x2 - 5} y2={stepY} stroke={teal} strokeWidth="1.8" />
            <polygon points={`${x2},${stepY} ${x2 - 7},${stepY - 4} ${x2 - 7},${stepY + 4}`} fill={teal} />
          </g>
        ))}

        {/* Candosa circle */}
        <circle cx="447" cy="37" r="35" fill="#FF4D06" />
        <text x="447" y="41" textAnchor="middle" fontSize="13" fill="white"
          fontFamily="Inter, system-ui, sans-serif" fontWeight="700">
          Candosa
        </text>

        {/* CLIENTES / CLIENTS pill */}
        <rect x="387" y="246" width="120" height="34" rx="6" fill={teal} />
        <text x="447" y="268" textAnchor="middle" fontSize="11.5" fill="white"
          fontFamily="Inter, system-ui, sans-serif" fontWeight="700" letterSpacing="1.5">
          {language === 'en' ? 'CLIENTS' : 'CLIENTES'}
        </text>
      </svg>

      {/* Tooltip card */}
      <div className="mt-4 h-24 flex items-center">
        {active ? (
          <div className="w-full px-5 py-4 bg-white dark:bg-gray-800 border border-teal-200 dark:border-teal-800 rounded-xl flex items-start gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center">
              <span className="text-white text-xs font-bold">{String(hoveredStep! + 1).padStart(2, '0')}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">{active.title}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{active.body}</p>
            </div>
          </div>
        ) : (
          <p className="w-full text-center text-xs text-gray-400 dark:text-gray-600">
            {language === 'en' ? 'Hover a step to learn more' : 'Pasa el cursor sobre un paso para más información'}
          </p>
        )}
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

export const HomePageSpain: React.FC = () => {
  const { theme } = useTheme();
  const [language, setLanguage] = useState<Lang>('en');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [callBooked, setCallBooked] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0, rootMargin: '-56px 0px 0px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStatsVisible(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const navLinks = NAV_LINKS[language];
  const painPoints = PAIN_POINTS[language];
  const segments = SEGMENTS[language];
  const steps = STEPS[language];
  const testimonials = TESTIMONIALS[language];
  const plans = PLANS[language];
  const faqs = FAQS[language];
  const featuresTech = FEATURES_TECH[language];

  const scrollToCta = () => {
    setMenuOpen(false);
    document.getElementById('get-started')?.scrollIntoView({ behavior: 'smooth' });
  };


  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">

            <div className="flex items-center gap-6">
              <a href="/home" className="flex-shrink-0">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-7 sm:h-8" />
              </a>
              <nav className="hidden md:flex items-center gap-1">
                {navLinks.map(({ label, href }) => (
                  <a key={href} href={href} className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-1 py-1 gap-0.5">
                {(['en', 'es'] as Lang[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full transition-colors ${language === l ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
              {!heroVisible && !callBooked && (
                <button
                  onClick={scrollToCta}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 bg-candosa-orange text-white text-sm font-bold rounded-xl hover:bg-candosa-orange/90 active:scale-95 transition-all whitespace-nowrap"
                >
                  <Calendar size={14} />
                  {language === 'en' ? 'Schedule a call' : 'Agenda una llamada'}
                </button>
              )}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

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
          </div>
        )}
      </header>


      {/* ── Urgency Banner ──────────────────────────────────────────────────── */}
      <div className="bg-candosa-orange/5 dark:bg-candosa-orange/10 border-b border-candosa-orange/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-start sm:items-center justify-center gap-2.5">
          <AlertTriangle size={14} className="text-candosa-orange flex-shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs sm:text-sm text-gray-800 dark:text-gray-200 font-medium">
            {language === 'en'
              ? 'Veri*factu mandatory for all Spanish businesses — large companies from July 2025, SMEs & autónomos from January 2026.'
              : 'Veri*factu obligatorio para todas las empresas españolas — grandes empresas desde julio 2025, PYMEs y autónomos desde enero 2026.'}
          </p>
        </div>
      </div>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section id="get-started" ref={heroRef} className="bg-gray-950 pt-20 pb-24 sm:pt-28 sm:pb-32 px-4 sm:px-6">

        <div className="max-w-4xl mx-auto text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-full text-xs font-semibold text-gray-300 mb-6 sm:mb-8">
            <Zap size={11} className="text-candosa-orange" />
            {language === 'en' ? 'Veri*factu certified · Spain\'s #1 tax automation platform' : 'Certificado Veri*factu · La plataforma de automatización fiscal líder en España'}
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight mb-5 sm:mb-6">
            {language === 'en' ? (
              <>Can you imagine being <span className="text-candosa-orange">free</span> from fiscal, accounting & payroll stress?</>
            ) : (
              <>¿Te imaginas <span className="text-candosa-orange">liberarte</span> de la gestión fiscal, laboral y contable?</>
            )}
          </h1>

          {/* Subtext */}
          <p className="text-base sm:text-xl text-white/65 max-w-2xl mx-auto leading-relaxed mb-8 sm:mb-10">
            {language === 'en'
              ? 'Candosa combines expert human gestores with powerful AI automation — so you can focus on your business while we handle every tax obligation in Spain.'
              : 'Candosa combina gestores humanos expertos con automatización inteligente — para que te centres en tu negocio mientras nosotros gestionamos cada obligación fiscal en España.'}
          </p>

          {/* Play button */}
          <div className="flex justify-center mb-10 sm:mb-12">
            <button className="group flex flex-col items-center gap-3">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/15 border-2 border-white/40 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/25 group-hover:scale-110 transition-all duration-200 shadow-2xl">
                <Play size={26} className="text-white ml-1" fill="currentColor" />
              </div>
              <span className="text-white/50 text-xs font-medium">
                {language === 'en' ? 'Watch how it works' : 'Mira cómo funciona'}
              </span>
            </button>
          </div>

          {/* CTA */}
          {!callBooked ? (
            <div className="max-w-sm mx-auto">
              {!showCalendar ? (
                <button
                  onClick={() => setShowCalendar(true)}
                  className="w-full flex items-center justify-center gap-3 py-4 sm:py-5 bg-candosa-orange text-white text-base sm:text-lg font-bold rounded-2xl hover:bg-candosa-orange/90 active:scale-[0.98] transition-all shadow-lg shadow-candosa-orange/30"
                >
                  <Calendar size={20} />
                  {language === 'en' ? 'Schedule a free call' : 'Agenda una llamada gratuita'}
                  <ArrowRight size={16} />
                </button>
              ) : (
                <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl p-5 text-left">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white">
                      {language === 'en' ? 'Pick a day' : 'Elige un día'}
                    </h3>
                    <button
                      onClick={() => { setShowCalendar(false); setSelectedDay(null); setSelectedTime(null); }}
                      className="text-white/40 hover:text-white/70 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="flex gap-1.5 mb-4">
                    {UPCOMING_DAYS.map((day, i) => (
                      <button
                        key={i}
                        onClick={() => { setSelectedDay(i); setSelectedTime(null); }}
                        className={`flex-1 flex flex-col items-center py-2.5 rounded-xl border text-xs font-semibold transition-all ${selectedDay === i ? 'border-candosa-orange bg-candosa-orange text-white' : 'border-white/20 text-white/70 hover:border-white/50'}`}
                      >
                        <span className="text-[10px] opacity-70">{DAY_NAMES[language][day.getDay()]}</span>
                        <span className="text-base font-black">{day.getDate()}</span>
                      </button>
                    ))}
                  </div>
                  {selectedDay !== null && (
                    <div className="mb-4">
                      <p className="text-xs text-white/50 mb-2">{language === 'en' ? 'Pick a time (CET)' : 'Elige una hora (CET)'}</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {TIME_SLOTS.map(time => (
                          <button
                            key={time}
                            onClick={() => setSelectedTime(time)}
                            className={`py-1.5 rounded-lg border text-xs font-semibold transition-all ${selectedTime === time ? 'border-candosa-orange bg-candosa-orange text-white' : 'border-white/20 text-white/70 hover:border-white/50'}`}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedDay !== null && selectedTime !== null && (
                    <button
                      onClick={() => setCallBooked(true)}
                      className="w-full py-3 bg-candosa-orange text-white font-bold rounded-xl hover:bg-candosa-orange/90 transition-all text-sm flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={15} />
                      {language === 'en'
                        ? `Confirm ${DAY_NAMES.en[UPCOMING_DAYS[selectedDay].getDay()]} at ${selectedTime}`
                        : `Confirmar ${DAY_NAMES.es[UPCOMING_DAYS[selectedDay].getDay()]} a las ${selectedTime}`}
                    </button>
                  )}
                </div>
              )}
              <p className="text-xs text-center text-white/40 mt-4">
                {language === 'en' ? 'Free 30-min call · No commitment required.' : 'Llamada gratuita de 30 min · Sin compromiso.'}
              </p>
              <div className="flex items-center justify-center gap-4 mt-4 text-xs text-white/40">
                <span className="flex items-center gap-1.5"><CheckCircle size={12} className="text-emerald-400" />{language === 'en' ? 'AEAT certified' : 'Certificado AEAT'}</span>
                <span className="flex items-center gap-1.5"><CheckCircle size={12} className="text-emerald-400" />{language === 'en' ? '14-day free trial' : 'Prueba 14 días'}</span>
                <span className="flex items-center gap-1.5"><CheckCircle size={12} className="text-emerald-400" />{language === 'en' ? 'Cancel anytime' : 'Cancela cuando quieras'}</span>
              </div>
            </div>
          ) : (
            <div className="max-w-sm mx-auto bg-white/10 border border-white/20 backdrop-blur-sm rounded-2xl p-8 text-center">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400/40 mx-auto mb-4">
                <CheckCircle size={28} className="text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">
                {language === 'en' ? 'Your call is booked!' : '¡Tu llamada está reservada!'}
              </h2>
              <p className="text-sm text-white/60">
                {language === 'en'
                  ? `We'll call you ${selectedDay !== null ? DAY_NAMES.en[UPCOMING_DAYS[selectedDay].getDay()] : ''} at ${selectedTime}.`
                  : `Te llamaremos el ${selectedDay !== null ? DAY_NAMES.es[UPCOMING_DAYS[selectedDay!].getDay()] : ''} a las ${selectedTime}.`}
              </p>
            </div>
          )}
        </div>

        {/* Scroll hint */}
        <div className="relative mt-12 sm:mt-16 text-center">
          <button
            onClick={() => document.getElementById('who')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-xs text-white/30 hover:text-white/50 transition-colors flex items-center gap-1.5 mx-auto"
          >
            {language === 'en' ? 'See if Candosa is right for you ↓' : 'Descubre si Candosa es para ti ↓'}
          </button>
        </div>
      </section>

      {/* ── Pain Points ─────────────────────────────────────────────────────── */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
                {language === 'en' ? 'Sound familiar?' : '¿Te suena familiar?'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-5 leading-snug">
                {language === 'en'
                  ? 'You didn\'t start your business to spend it on tax admin.'
                  : 'No montaste tu negocio para pasarte la vida con el papeleo fiscal.'}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                {language === 'en'
                  ? 'Traditional gestorías are slow, opaque, and expensive. And with Spain\'s new Veri*factu and B2B e-invoicing requirements, the stakes just got higher.'
                  : 'Las gestorías tradicionales son lentas, opacas y caras. Y con las nuevas obligaciones de Veri*factu y facturación electrónica B2B en España, el riesgo es mayor que nunca.'}
              </p>
              <ul className="space-y-3">
                {painPoints.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center justify-center mt-0.5">
                      <X size={10} className="text-red-500" />
                    </div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl border border-candosa-orange/20 p-7 sm:p-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-candosa-orange/10 border border-candosa-orange/20 rounded-full text-xs font-semibold text-candosa-orange mb-5">
                <Zap size={11} />
                {language === 'en' ? 'With Candosa' : 'Con Candosa'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-5">
                {language === 'en'
                  ? 'Your fiscal life, on autopilot.'
                  : 'Tu vida fiscal, en piloto automático.'}
              </h3>
              <ul className="space-y-3.5">
                {(language === 'en' ? [
                  'Documents processed in seconds, not weeks',
                  'Tax returns filed on time — automatically',
                  'Veri*factu compliance handled for you',
                  'Your gestor available on WhatsApp anytime',
                  'All documents archived and inspection-ready',
                ] : [
                  'Documentos procesados en segundos, no semanas',
                  'Declaraciones presentadas a tiempo — automáticamente',
                  'Cumplimiento de Veri*factu gestionado por nosotros',
                  'Tu gestor disponible en WhatsApp en cualquier momento',
                  'Todos los documentos archivados y listos para inspección',
                ]).map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle size={15} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={scrollToCta}
                className="mt-6 w-full flex items-center justify-center gap-2 py-3 bg-candosa-orange text-white rounded-xl font-semibold text-sm hover:bg-candosa-orange/90 transition-colors"
              >
                <Calendar size={15} />
                {language === 'en' ? 'Schedule a call' : 'Agenda una llamada'}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>


      {/* ── La 3ª Revolución Contable ──────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Image */}
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] lg:aspect-auto lg:h-[480px] order-2 lg:order-1">
              <img
                src="https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=900&h=600&fit=crop"
                alt={language === 'en' ? 'Candosa team at work' : 'El equipo Candosa trabajando'}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/60 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <div className="inline-flex items-center gap-2 bg-candosa-orange text-white text-xs font-bold px-3 py-1.5 rounded-full">
                  <Zap size={11} />
                  {language === 'en' ? 'Software + gestoría in one' : 'Software + gestoría en uno'}
                </div>
              </div>
            </div>

            {/* Text */}
            <div className="order-1 lg:order-2">
              <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
                {language === 'en' ? 'A new era' : 'Una nueva era'}
              </p>
              <h2 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white mb-5 leading-tight">
                {language === 'en' ? (
                  <>The <span className="text-candosa-orange">3rd Accounting</span> Revolution.</>
                ) : (
                  <>La <span className="text-candosa-orange">3ª Revolución</span> Contable.</>
                )}
              </h2>

              <div className="space-y-5 mb-8">
                {[
                  {
                    num: '01',
                    title: language === 'en' ? 'The Internet' : 'El Internet',
                    desc: language === 'en'
                      ? 'Accounting software replaced paper ledgers. Data entry moved to computers — but someone still had to type every number.'
                      : 'El software contable reemplazó los libros en papel. La entrada de datos pasó a los ordenadores — pero alguien seguía tecleando cada número.',
                  },
                  {
                    num: '02',
                    title: language === 'en' ? 'Cloud Gestorías' : 'Las Gestorías Cloud',
                    desc: language === 'en'
                      ? 'Online gestorías made accounting cheaper and faster. But the model was still the same: you send documents, they process manually, you wait.'
                      : 'Las gestorías online hicieron la contabilidad más barata y rápida. Pero el modelo seguía siendo el mismo: tú envías documentos, ellos procesan a mano, tú esperas.',
                  },
                  {
                    num: '03',
                    title: language === 'en' ? 'AI + Human Expertise' : 'IA + Expertise Humano',
                    desc: language === 'en'
                      ? 'Candosa fuses certified human gestores with AI automation. Documents processed instantly. Tax filings automated. Your gestor focuses on strategy — not data entry.'
                      : 'Candosa fusiona gestores humanos certificados con automatización de IA. Documentos procesados al instante. Declaraciones automáticas. Tu gestor se centra en la estrategia — no en teclear datos.',
                    highlight: true,
                  },
                ].map(({ num, title, desc, highlight }) => (
                  <div key={num} className={`flex gap-4 p-4 rounded-xl border ${highlight ? 'bg-candosa-orange/10 border-candosa-orange/30' : 'bg-gray-100 border-gray-200 dark:bg-gray-900 dark:border-gray-800'}`}>
                    <span className={`text-xs font-black mt-0.5 flex-shrink-0 ${highlight ? 'text-candosa-orange' : 'text-gray-400 dark:text-gray-600'}`}>{num}</span>
                    <div>
                      <div className={`text-sm font-bold mb-1 ${highlight ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>{title}</div>
                      <div className={`text-xs leading-relaxed ${highlight ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-500'}`}>{desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={scrollToCta}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-candosa-orange text-white font-semibold rounded-xl hover:bg-candosa-orange/90 active:scale-95 transition-all text-sm"
              >
                <Calendar size={16} />
                {language === 'en' ? 'Schedule a call' : 'Agenda una llamada'}
                <ArrowRight size={14} />
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* ── Who Is It For ───────────────────────────────────────────────────── */}
      <section id="who" className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-14">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'Who it\'s for' : '¿Para quién es Candosa?'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              {language === 'en' ? 'Built for every kind of Spanish business.' : 'Diseñado para todo tipo de negocio en España.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              {language === 'en'
                ? 'Whether you\'re a solo freelancer or managing a portfolio of properties, Candosa adapts to your specific tax situation.'
                : 'Ya seas autónomo en solitario o gestiones una cartera de propiedades, Candosa se adapta a tu situación fiscal específica.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {segments.map(({ icon: Icon, title, desc, tags }, i) => (
              <div
                key={i}
                className="group p-6 rounded-2xl bg-gray-50 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 hover:border-candosa-orange/40 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-700 group-hover:bg-candosa-orange/10 transition-colors mb-4">
                  <Icon size={20} className="text-gray-500 dark:text-gray-400 group-hover:text-candosa-orange transition-colors" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-4">{desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400 text-xs rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Efficiency Comparison ───────────────────────────────────────────── */}
      <div className="bg-gray-50 dark:bg-gray-950 py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 sm:mb-14">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'The Candosa difference' : 'La diferencia Candosa'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white mb-3 leading-tight">
              {language === 'en' ? '200 invoices. Same task. Different world.' : '200 facturas. La misma tarea. Un mundo diferente.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              {language === 'en'
                ? 'Traditional gestorías spend 90% of their time on data entry. Candosa\'s AI handles that instantly — so your gestor advises, not types.'
                : 'Las gestorías tradicionales dedican el 90% de su tiempo a teclear datos. La IA de Candosa lo hace al instante — para que tu gestor asesore, no teclee.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* Left: Traditional */}
            <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <ReceiptText size={15} className="text-gray-500" />
                  </div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                    {language === 'en' ? 'Traditional gestoría' : 'Gestoría normal'}
                  </span>
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <div className="text-6xl sm:text-7xl font-black text-gray-600 mb-1 leading-none">5h</div>
                <p className="text-gray-600 text-sm mb-6">
                  {language === 'en' ? '200 invoices' : '200 facturas'}
                </p>
                <ul className="space-y-3">
                  {(language === 'en'
                    ? ['Manual data entry, line by line', 'Documents chased by phone & email', 'Days of waiting for review']
                    : ['Entrada manual de datos, línea a línea', 'Documentos pedidos por teléfono y email', 'Días esperando la revisión']
                  ).map(item => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-gray-600">
                      <X size={14} className="text-gray-700 flex-shrink-0 mt-0.5" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right: Candosa */}
            <div className="rounded-2xl border border-candosa-orange/25 bg-gray-900 overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-candosa-orange/20 bg-candosa-orange/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-candosa-orange/15 flex items-center justify-center">
                    <Zap size={15} className="text-candosa-orange" />
                  </div>
                  <span className="text-xs font-semibold text-candosa-orange uppercase tracking-widest">Candosa AI</span>
                </div>
                <span className="px-2.5 py-1 bg-candosa-orange text-white text-xs font-bold rounded-full">
                  {language === 'en' ? 'With Candosa' : 'Con Candosa'}
                </span>
              </div>
              <div className="p-6 sm:p-8">
                <div className="text-6xl sm:text-7xl font-black mb-1 leading-none">
                  <span className="text-candosa-orange">15</span><span className="text-3xl sm:text-4xl font-bold text-gray-500 ml-1">min</span>
                </div>
                <p className="text-gray-400 text-sm mb-6">
                  {language === 'en' ? '200 invoices' : '200 facturas'}
                </p>
                <ul className="space-y-3">
                  {(language === 'en'
                    ? ['AI reads & categorises instantly', 'Photo or file — any format accepted', 'Gestor reviews, you get notified']
                    : ['La IA lee y categoriza al instante', 'Foto o archivo — cualquier formato', 'El gestor revisa, tú recibes notificación']
                  ).map(item => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-gray-300">
                      <CheckCircle size={14} className="text-candosa-orange flex-shrink-0 mt-0.5" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 bg-gray-100 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 rounded-2xl px-6 py-3 text-sm text-gray-700 dark:text-gray-300">
              <Phone size={14} className="text-candosa-orange" />
              {language === 'en' ? '90% of advisor time freed for real advice' : '90% del tiempo del asesor liberado para asesoramiento real'}
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats ───────────────────────────────────────────────────────────── */}
      <div ref={statsRef} className="bg-gray-100 dark:bg-gray-900 py-10 sm:py-14 px-4 sm:px-6 border-y border-gray-200 dark:border-gray-800">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 3.5, prefix: '', suffix: 'M+', decimals: 1, label: language === 'en' ? 'Spanish businesses affected by Veri*factu' : 'Empresas afectadas por Veri*factu' },
              { value: 10, prefix: '€', suffix: 'K', decimals: 0, label: language === 'en' ? 'Max fine per invoicing infraction' : 'Multa máxima por infracción' },
              { value: 4, prefix: '', suffix: language === 'en' ? ' years' : ' años', decimals: 0, label: language === 'en' ? 'Mandatory record retention' : 'Retención de registros obligatoria' },
              { value: 14, prefix: '', suffix: language === 'en' ? ' days' : ' días', decimals: 0, label: language === 'en' ? 'Free trial — no commitment' : 'Prueba gratis — sin compromiso' },
            ].map(({ value, prefix, suffix, decimals, label }, i) => (
              <div
                key={label}
                className="transition-all duration-700 ease-out"
                style={{
                  transitionDelay: `${i * 120}ms`,
                  opacity: statsVisible ? 1 : 0,
                  transform: statsVisible ? 'translateY(0)' : 'translateY(20px)',
                }}
              >
                <div className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-1">
                  <AnimatedNumber value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
                </div>
                <div className="text-xs text-gray-500 leading-snug">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── How It Works ────────────────────────────────────────────────────── */}
      <section id="how" className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'How it works' : 'Cómo funciona'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              {language === 'en' ? 'Up and running in 24 hours.' : 'En marcha en 24 horas.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              {language === 'en'
                ? 'No complicated setup. No long contracts. Just WhatsApp us and we handle everything else.'
                : 'Sin configuraciones complicadas. Sin contratos largos. Solo escríbenos por WhatsApp y nos encargamos del resto.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
            {steps.map(({ n, title, body }, i) => (
              <div key={i} className="flex md:block gap-5 md:gap-0">
                <div className="text-5xl sm:text-6xl font-black text-gray-800 select-none leading-none flex-shrink-0 md:mb-4">{n}</div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 sm:mt-12 text-center">
            <button
              onClick={scrollToCta}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-candosa-orange text-white font-semibold rounded-xl hover:bg-candosa-orange/90 active:scale-95 transition-all text-sm"
            >
              <Calendar size={16} />
              {language === 'en' ? 'Schedule a call' : 'Agenda una llamada'}
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Flow diagram */}
          <div className="mt-14 sm:mt-16 overflow-x-auto">
            <div className="min-w-[620px]">
              <FlowDiagram language={language} isDark={theme === 'dark'} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Technology ──────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-14">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'The platform' : 'La plataforma'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              {language === 'en' ? 'Everything Spanish compliance requires.' : 'Todo lo que el cumplimiento español requiere.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              {language === 'en'
                ? 'From Veri*factu to VAT filings — one subscription covers every obligation.'
                : 'Desde Veri*factu hasta las declaraciones de IVA — una suscripción cubre cada obligación.'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {featuresTech.map(({ icon: Icon, title, desc }, i) => (
              <div key={i} className="p-5 sm:p-6 rounded-2xl bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-700 hover:border-candosa-orange/40 transition-all">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 mb-4">
                  <Icon size={18} className="text-candosa-orange" />
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────────────────────────── */}
      <section id="testimonials" className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-14">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'Testimonials' : 'Opiniones'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              {language === 'en' ? 'Trusted by Spanish business owners.' : 'La confianza de empresarios españoles.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              {language === 'en'
                ? 'Real clients. Real results. No more tax stress.'
                : 'Clientes reales. Resultados reales. Sin más estrés fiscal.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {testimonials.map(({ name, role, text, stars, photo }, i) => (
              <div key={i} className="flex flex-col p-6 sm:p-7 rounded-2xl bg-gray-50 border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-0.5 mb-4">
                  {Array.from({ length: stars }).map((_, s) => (
                    <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed flex-1 mb-6 italic">
                  "{text}"
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={photo}
                    alt={name}
                    className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                  />
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{name}</div>
                    <div className="text-xs text-gray-500">{role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'Pricing' : 'Precios'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              {language === 'en' ? 'Simple, transparent pricing.' : 'Precios simples y transparentes.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400">
              {language === 'en' ? '14-day free trial. Chat with us on WhatsApp to get started.' : 'Prueba de 14 días. Habla con nosotros por WhatsApp para empezar.'}
            </p>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 snap-x snap-mandatory">
            {plans.map(({ name, price, period, desc, features, highlighted }) => (
              <div
                key={name}
                className={`relative flex flex-col p-6 sm:p-8 rounded-2xl border flex-shrink-0 w-72 sm:w-80 md:w-auto snap-start ${highlighted ? 'border-candosa-orange/40 bg-candosa-orange/5 dark:bg-gray-950' : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'}`}
              >
                {highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 bg-candosa-orange text-white text-xs font-bold rounded-full whitespace-nowrap">
                      {language === 'en' ? 'Most popular' : 'Más popular'}
                    </span>
                  </div>
                )}
                <div className="mb-5 sm:mb-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{name}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4">{desc}</p>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-3xl sm:text-4xl font-black ${highlighted ? 'text-candosa-orange' : 'text-gray-900 dark:text-white'}`}>{price}</span>
                    <span className="text-sm text-gray-500">{period}</span>
                  </div>
                </div>
                <ul className="space-y-2.5 sm:space-y-3 flex-1 mb-6 sm:mb-8">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 sm:gap-3">
                      <CheckCircle size={14} className="flex-shrink-0 mt-0.5 text-green-400" />
                      <span className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={scrollToCta}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95 bg-candosa-orange text-white hover:bg-candosa-orange/90"
                >
                  <Calendar size={14} />
                  {language === 'en' ? 'Schedule a call' : 'Agenda una llamada'}
                </button>
              </div>
            ))}
          </div>
          <p className="md:hidden text-center text-xs text-gray-400 dark:text-gray-600 mt-3">
            {language === 'en' ? 'Swipe to see all plans →' : 'Desliza para ver todos los planes →'}
          </p>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">FAQ</p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              {language === 'en' ? 'Questions? We have answers.' : '¿Tienes preguntas? Tenemos respuestas.'}
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map(({ q, a }) => <FaqItem key={q} q={q} a={a} />)}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white mb-4 leading-tight">
            {language === 'en' ? (
              <>Ready to stop worrying about <span className="text-candosa-orange">Spanish taxes?</span></>
            ) : (
              <>¿Listo para dejar de preocuparte por <span className="text-candosa-orange">los impuestos en España?</span></>
            )}
          </h2>
          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-xl mx-auto">
            {language === 'en'
              ? 'Focus on growing your business numbers — we handle what you hate most: tax, accounting, and payroll. 14 days free, no credit card required.'
              : 'Dedícate a crecer los números de tu negocio y nosotros nos encargamos de lo que más odias: la fiscalidad, la contabilidad y las nóminas. 14 días gratis, sin tarjeta.'}
          </p>
          <button
            onClick={scrollToCta}
            className="inline-flex items-center gap-3 px-8 py-4 bg-candosa-orange text-white font-bold text-base sm:text-lg rounded-2xl hover:bg-candosa-orange/90 active:scale-[0.98] transition-all shadow-lg shadow-candosa-orange/20"
          >
            <Calendar size={20} />
            {language === 'en' ? 'Schedule a free call' : 'Agenda una llamada gratuita'}
          </button>
          <p className="text-xs text-gray-600 mt-4">
            {language === 'en' ? 'No commitment · Cancel anytime · AEAT certified' : 'Sin compromiso · Cancela cuando quieras · Certificado AEAT'}
          </p>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="bg-gray-950 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-8 sm:mb-10">
            <div className="col-span-2 sm:col-span-1">
              <img src={candosaLogoDark} alt="Candosa" className="h-7 sm:h-8 mb-4" />
              <p className="text-sm text-gray-500 leading-relaxed">
                {language === 'en' ? 'Spanish tax compliance, automated.' : 'Cumplimiento fiscal español, automatizado.'}
              </p>
              <button
                onClick={scrollToCta}
                className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-candosa-orange/10 border border-candosa-orange/30 text-candosa-orange text-xs font-semibold rounded-lg hover:bg-candosa-orange/20 transition-colors"
              >
                <Calendar size={13} />
                {language === 'en' ? 'Schedule a call' : 'Agenda una llamada'}
              </button>
            </div>
            {(language === 'en'
              ? [
                  { heading: 'Product', links: ['Features', 'Pricing', 'Tax Filing', 'E-Invoicing'] },
                  { heading: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'GDPR', 'Security'] },
                  { heading: 'Resources', links: ['Veri*factu Guide', 'IVA Deadlines', 'Help Centre', 'Blog'] },
                ]
              : [
                  { heading: 'Producto', links: ['Funcionalidades', 'Precios', 'Declaraciones', 'E-Facturación'] },
                  { heading: 'Legal', links: ['Política de Privacidad', 'Términos de Servicio', 'RGPD', 'Seguridad'] },
                  { heading: 'Recursos', links: ['Guía Veri*factu', 'Plazos IVA', 'Centro de Ayuda', 'Blog'] },
                ]
            ).map(({ heading, links }) => (
              <div key={heading}>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">{heading}</h4>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link}><a href="#" className="text-xs sm:text-sm text-gray-500 hover:text-gray-300 transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-6 sm:pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <p className="text-xs text-gray-600">
              © 2025 Candosa. {language === 'en' ? 'Built for Spanish businesses.' : 'Diseñado para empresas españolas.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1.5"><Building2 size={11} />{language === 'en' ? 'Registered in Spain' : 'Registrado en España'}</span>
              <span className="flex items-center gap-1.5"><Lock size={11} />{language === 'en' ? 'AEAT Certified' : 'Certificado AEAT'}</span>
              <span className="flex items-center gap-1.5"><CheckCircle size={11} />{language === 'en' ? 'Veri*factu Compliant' : 'Cumplimiento Veri*factu'}</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};
