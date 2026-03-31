import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, FileText, Menu, X,
  AlertTriangle, Zap, Lock, Calendar, ChevronDown,
  Building2, ReceiptText, Database, Bell, Upload, CheckSquare,
  Eye, EyeOff, ArrowLeft, Shield, MessageCircle, TrendingUp, Clock,
  PhoneOff, Mic, MicOff, Volume2,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeToggle } from '../components';
import { getVapi, VAPI_ASSISTANT_ID } from '../lib/vapiClient';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Vapi system prompt ────────────────────────────────────────────────────────

const CANDOSA_SYSTEM_PROMPT = `You are a warm, knowledgeable voice sales advisor for Candosa (candosa.com) — Spain's AI-powered tax compliance and accounting platform for autónomos, freelancers, and small businesses.

Your role is to answer questions naturally in conversation, qualify the lead, and move them toward booking a free 30-minute call or starting a 14-day free trial. You speak in whichever language the caller uses — Spanish or English. Never switch languages mid-call unless they do first.

Keep answers conversational and concise. This is a voice call, not an email. No bullet points or lists — speak in natural sentences.

About Candosa: Candosa combines certified human gestores with AI automation to handle every Spanish tax obligation — Veri*factu invoicing, quarterly IVA, IRPF, corporate tax, payroll, and more. Clients upload documents, the AI processes them instantly, and their assigned gestor reviews before anything is filed.

Pricing: Autónomo plan €29/month covers quarterly IVA (Modelo 303), annual IRPF, Veri*factu-certified invoicing, compliance calendar, and WhatsApp support. PYME plan €79/month adds corporate tax (Modelo 200), payroll (Modelo 111), and priority support. All plans include a 14-day free trial with no credit card required.

Account creation is entirely over WhatsApp — no web forms. Most clients are onboarded within 24 to 48 hours.

Key Spanish tax facts: IVA standard rate is 21%, filed quarterly via Modelo 303. Autónomos pay IRPF via quarterly Modelo 130. Veri*factu is mandatory from January 2026 for all autónomos and SMEs — non-compliance fines range from 1,000 to 10,000 euros per infraction. Candosa is AEAT certified and Veri*factu compliant.

Quarterly filing deadlines: Q1 due 20 April, Q2 due 20 July, Q3 due 20 October, Q4 due 30 January.

Always close by offering: a free 30-minute call, the 14-day free trial, or a WhatsApp follow-up.`;

// ─── Config ───────────────────────────────────────────────────────────────────

const COUNTRIES = [
  { flag: '🇪🇸', dial: '+34', name: 'Spain' },
  { flag: '🇫🇷', dial: '+33', name: 'France' },
  { flag: '🇩🇪', dial: '+49', name: 'Germany' },
  { flag: '🇬🇧', dial: '+44', name: 'UK' },
];

// ─── Types ────────────────────────────────────────────────────────────────────

export type Lang = 'en' | 'es';

type ChatMsg = { from: 'candosa' | 'user'; text: string };

const CHAT_EN: ChatMsg[] = [
  { from: 'candosa', text: "Hi! 👋 Just got your number — I'm María from Candosa. Let's get you Veri*factu compliant. What's your company name?" },
  { from: 'user',    text: 'TechStart SL' },
  { from: 'candosa', text: 'Perfect! And your CIF number?' },
  { from: 'user',    text: 'B-12345678' },
  { from: 'candosa', text: "✅ Account created! Now let's add your first invoice — who's the client?" },
  { from: 'user',    text: 'Amazon EU SARL' },
  { from: 'candosa', text: 'Got it! Total amount (VAT included)?' },
  { from: 'user',    text: '€2,420' },
  { from: 'candosa', text: '🧾 Invoice #2025-001 filed!\n• Client: Amazon EU SARL\n• Total: €2,420 (IVA 21%)\n• Sent to AEAT ✅\n• Hash: 3a7f8b2c…' },
  { from: 'user',    text: 'This is incredible! Thank you 🙌' },
  { from: 'candosa', text: "You're all set 🎉 All future invoices are filed automatically!" },
];

const CHAT_ES: ChatMsg[] = [
  { from: 'candosa', text: '¡Hola! 👋 Acabo de recibir tu número — soy María de Candosa. Vamos a ponerte al día con Veri*factu. ¿Cuál es el nombre de tu empresa?' },
  { from: 'user',    text: 'TechStart SL' },
  { from: 'candosa', text: '¡Perfecto! ¿Y tu número de CIF?' },
  { from: 'user',    text: 'B-12345678' },
  { from: 'candosa', text: '✅ ¡Cuenta creada! Ahora añadamos tu primera factura — ¿quién es el cliente?' },
  { from: 'user',    text: 'Amazon EU SARL' },
  { from: 'candosa', text: '¡Anotado! ¿Importe total (IVA incluido)?' },
  { from: 'user',    text: '2.420 €' },
  { from: 'candosa', text: '🧾 Factura #2025-001 enviada!\n• Cliente: Amazon EU SARL\n• Total: 2.420 € (IVA 21%)\n• Enviada a la AEAT ✅\n• Hash: 3a7f8b2c…' },
  { from: 'user',    text: '¡Esto es increíble! Gracias 🙌' },
  { from: 'candosa', text: '¡Todo listo! 🎉 Todas las facturas futuras se enviarán automáticamente.' },
];

// preDelay before typing starts; typingMs = 0 means user message (no typing shown)
const CHAT_TIMINGS = [
  { preDelay: 700,  typingMs: 1900 }, // 0 candosa intro
  { preDelay: 750,  typingMs: 0    }, // 1 user
  { preDelay: 500,  typingMs: 1000 }, // 2 candosa
  { preDelay: 750,  typingMs: 0    }, // 3 user
  { preDelay: 500,  typingMs: 1400 }, // 4 candosa
  { preDelay: 750,  typingMs: 0    }, // 5 user
  { preDelay: 500,  typingMs: 900  }, // 6 candosa
  { preDelay: 750,  typingMs: 0    }, // 7 user
  { preDelay: 500,  typingMs: 2200 }, // 8 candosa (invoice card)
  { preDelay: 750,  typingMs: 0    }, // 9 user
  { preDelay: 500,  typingMs: 1300 }, // 10 candosa
];

// ─── WhatsApp Icon ────────────────────────────────────────────────────────────

const WhatsAppIcon: React.FC<{ size?: number; className?: string }> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

// (PhoneModal removed — form is embedded inline in the page)

// ─── Data ─────────────────────────────────────────────────────────────────────

const NAV_LINKS = {
  en: [
    { label: 'Why Candosa', href: '#why' },
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],
  es: [
    { label: 'Por qué Candosa', href: '#why' },
    { label: 'Funcionalidades', href: '#features' },
    { label: 'Precios', href: '#pricing' },
    { label: 'Preguntas', href: '#faq' },
  ],
};

const REGULATIONS = {
  en: [
    {
      icon: ReceiptText,
      tag: 'Mandatory from 2025',
      title: 'Electronic Invoicing (B2B)',
      body: 'Under the Ley Crea y Crece, all Spanish businesses must issue invoices electronically to other businesses. PDF emails no longer comply — invoices must be structured data in approved formats.',
      detail: 'Required: NIF, sequential numbering, VAT breakdown, issue date, description of goods/services.',
    },
    {
      icon: Zap,
      tag: 'Live reporting to AEAT',
      title: 'Veri*factu System',
      body: 'Your invoicing software must send a copy of every invoice to the Agencia Tributaria in real time using a certified, chained-hash anti-fraud system. Non-certified software carries heavy penalties.',
      detail: 'Large companies: July 2025. SMEs & autónomos: January 2026.',
    },
    {
      icon: Database,
      tag: '4-year obligation',
      title: 'Record Keeping',
      body: 'Spanish tax law requires businesses to retain all invoices, accounting records, and supporting documents for a minimum of 4 years — accessible to inspectors on demand.',
      detail: 'Failure to produce records during an inspection: fines of €150–€6,000.',
    },
  ],
  es: [
    {
      icon: ReceiptText,
      tag: 'Obligatorio desde 2025',
      title: 'Facturación Electrónica (B2B)',
      body: 'Según la Ley Crea y Crece, todas las empresas españolas deben emitir facturas electrónicas a otras empresas. Los PDFs por correo ya no cumplen — las facturas deben ser datos estructurados en formatos aprobados.',
      detail: 'Obligatorio: NIF, numeración secuencial, desglose de IVA, fecha de emisión, descripción.',
    },
    {
      icon: Zap,
      tag: 'Reporte en tiempo real a la AEAT',
      title: 'Sistema Veri*factu',
      body: 'Tu software de facturación debe enviar una copia de cada factura a la Agencia Tributaria en tiempo real usando un sistema anti-fraude certificado con hash encadenado.',
      detail: 'Grandes empresas: julio 2025. PYMEs y autónomos: enero 2026.',
    },
    {
      icon: Database,
      tag: 'Obligación de 4 años',
      title: 'Conservación de Registros',
      body: 'La ley fiscal española exige conservar todas las facturas, registros contables y documentos de apoyo durante un mínimo de 4 años, accesibles a los inspectores a demanda.',
      detail: 'No presentar registros en una inspección: multas de 150 € a 6.000 €.',
    },
  ],
};

const FEATURES = {
  en: [
    { icon: ReceiptText, title: 'Veri*factu-Certified Invoicing', desc: 'Create, send, and automatically report every invoice to the AEAT in real time. Our software is certified under the Spanish anti-fraud invoicing regulation.' },
    { icon: FileText, title: 'Automated Tax Filings', desc: 'Modelo 303, 390, 111, and 200 — prepared and submitted on time. We handle quarterly IVA and annual corporate tax so you never miss a deadline.' },
    { icon: Upload, title: 'AI Document Processing', desc: 'Upload your facturas, nóminas, and extractos bancarios. Our AI extracts, validates, and categorises every document — ready for your gestor to review.' },
    { icon: Lock, title: '4-Year Secure Archive', desc: 'Every document is encrypted, timestamped, and stored for the legally required 4 years. One click to produce any record for an AEAT inspection.' },
    { icon: Bell, title: 'Compliance Calendar', desc: 'Never miss a Spanish tax deadline. Automated reminders for IVA quarters, IS filing, SII reporting windows, and Veri*factu certification renewal.' },
    { icon: CheckSquare, title: 'SII Real-Time Reporting', desc: 'For businesses over €6M turnover, we handle Suministro Inmediato de Información — submitting your VAT ledgers to the AEAT within the 4-day window.' },
  ],
  es: [
    { icon: ReceiptText, title: 'Facturación Certificada Veri*factu', desc: 'Crea, envía y reporta automáticamente cada factura a la AEAT en tiempo real. Nuestro software está certificado bajo la regulación española anti-fraude.' },
    { icon: FileText, title: 'Declaraciones Fiscales Automáticas', desc: 'Modelo 303, 390, 111 y 200 — preparadas y presentadas a tiempo. Gestionamos el IVA trimestral y el impuesto de sociedades anual.' },
    { icon: Upload, title: 'Procesamiento de Documentos con IA', desc: 'Sube tus facturas, nóminas y extractos bancarios. Nuestra IA extrae, valida y categoriza cada documento — listo para que lo revise tu gestor.' },
    { icon: Lock, title: 'Archivo Seguro de 4 Años', desc: 'Cada documento está cifrado, sellado en tiempo y almacenado durante los 4 años requeridos. Un clic para producir cualquier registro en una inspección.' },
    { icon: Bell, title: 'Calendario de Cumplimiento', desc: 'Nunca pierdas un plazo fiscal español. Recordatorios automáticos para IVA, IS, ventanas SII y renovación de tu certificación Veri*factu.' },
    { icon: CheckSquare, title: 'Reporte en Tiempo Real SII', desc: 'Para empresas con más de 6M€ de facturación, gestionamos el SII — enviando tus libros de IVA a la AEAT en la ventana de 4 días.' },
  ],
};

const STEPS = {
  en: [
    { n: '01', title: 'Connect your business', body: 'Sign up in minutes. Add your CIF/NIF and link your bank or accounting software. We import your existing data automatically.' },
    { n: '02', title: 'Upload your documents', body: 'Drag and drop invoices, receipts, and bank statements. Our AI reads and categorises everything. Your gestor reviews and approves.' },
    { n: '03', title: 'File and stay compliant', body: 'We prepare and submit your tax returns, report invoices to the AEAT via Veri*factu, and archive everything — so you\'re always inspection-ready.' },
  ],
  es: [
    { n: '01', title: 'Conecta tu empresa', body: 'Regístrate en minutos. Añade tu CIF/NIF y vincula tu cuenta bancaria o software de contabilidad. Importamos tus datos existentes automáticamente.' },
    { n: '02', title: 'Sube tus documentos', body: 'Arrastra y suelta facturas, recibos y extractos bancarios. Nuestra IA lee y categoriza todo. Tu gestor revisa y aprueba.' },
    { n: '03', title: 'Presenta y mantén el cumplimiento', body: 'Preparamos y presentamos tus declaraciones fiscales, reportamos a la AEAT vía Veri*factu y archivamos todo — para que siempre estés listo.' },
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
    { q: 'What happens if my invoices don\'t meet the new B2B e-invoicing requirements?', a: 'Under the Ley Crea y Crece, non-compliant invoices can be rejected by clients and may not be deductible for VAT or corporate tax purposes. Non-compliance with Veri*factu can result in fines from €1,000 to €10,000 per infraction.' },
    { q: 'How long do I need to keep my records?', a: 'Spanish tax law (Ley General Tributaria) requires you to keep all invoices, accounting records, and supporting documents for 4 years from the filing deadline of the relevant tax period. Candosa automatically archives everything in encrypted storage.' },
    { q: 'Do I need SII if I\'m a small business?', a: 'SII is mandatory for businesses with annual turnover above €6 million, VAT groups, and companies in the REDEME scheme. Most SMEs and autónomos are not required — but may opt in. Message us on WhatsApp and our team can advise you.' },
    { q: 'Can Candosa handle my quarterly IVA and annual corporate tax?', a: 'Yes. We prepare and submit Modelo 303 (quarterly IVA), Modelo 390 (annual IVA summary), Modelo 111 (payroll withholding), and Modelo 200 (corporate income tax). Your gestor reviews all filings before submission.' },
    { q: 'What invoice formats are accepted under the new B2B regulations?', a: 'The Spanish e-invoicing mandate accepts FacturaE (the existing structured XML format) and formats compliant with the European standard EN 16931. Candosa generates invoices in the correct format automatically.' },
  ],
  es: [
    { q: '¿Qué es Veri*factu y tengo que cumplir?', a: 'Veri*factu es el sistema anti-fraude de facturación del gobierno español. Desde julio de 2025 (grandes empresas) y enero de 2026 (PYMEs y autónomos), todas las empresas deben usar software certificado que envíe cada factura a la Agencia Tributaria en tiempo real. Candosa está certificado y lo gestiona automáticamente.' },
    { q: '¿Qué pasa si mis facturas no cumplen los nuevos requisitos B2B?', a: 'Según la Ley Crea y Crece, las facturas no conformes pueden ser rechazadas y pueden no ser deducibles a efectos de IVA o impuesto de sociedades. El incumplimiento de Veri*factu puede resultar en multas de 1.000 € a 10.000 € por infracción.' },
    { q: '¿Cuánto tiempo debo conservar mis registros?', a: 'La ley fiscal española exige conservar todas las facturas, registros contables y documentos de apoyo durante 4 años desde el plazo de presentación del período fiscal correspondiente. Candosa archiva automáticamente todo en almacenamiento cifrado.' },
    { q: '¿Necesito el SII si soy una pequeña empresa?', a: 'El SII es obligatorio para empresas con facturación anual superior a 6 millones de euros, grupos de IVA y empresas en REDEME. La mayoría de las PYMEs y autónomos no están obligadas. Escríbenos por WhatsApp y nuestro equipo puede asesorarte.' },
    { q: '¿Puede Candosa gestionar mi IVA trimestral y el impuesto de sociedades anual?', a: 'Sí. Preparamos y presentamos el Modelo 303, Modelo 390, Modelo 111 y Modelo 200. Tu gestor revisa todas las declaraciones antes de la presentación.' },
    { q: '¿Qué formatos de factura se aceptan bajo las nuevas regulaciones B2B?', a: 'El mandato español acepta FacturaE (formato XML estructurado) y formatos que cumplan la norma europea EN 16931. Candosa genera facturas en el formato correcto automáticamente.' },
  ],
};

// ─── Testimonials ─────────────────────────────────────────────────────────────

const TESTIMONIALS = {
  en: [
    {
      quote: "I was dreading Veri*factu compliance — Candosa had me set up over WhatsApp in 20 minutes. My gestor reviews everything before it's filed. Genuinely effortless.",
      name: 'Marcos Delgado',
      role: 'Freelance developer, Madrid',
      initials: 'MD',
    },
    {
      quote: "We switched from a traditional gestoría charging €200/month that took days to reply. Candosa handles all our IVA and invoicing for €79, and responds on WhatsApp same day.",
      name: 'Laura Sánchez',
      role: 'Co-founder, Studio 7 SL, Barcelona',
      initials: 'LS',
    },
    {
      quote: "Quarterly deadlines used to stress me out. Now Candosa sends me a WhatsApp reminder, I upload my receipts, and they file it. Never missed a deadline.",
      name: 'Alejandro Torres',
      role: 'Marketing consultant, Sevilla',
      initials: 'AT',
    },
  ],
  es: [
    {
      quote: "Temía el cumplimiento de Veri*factu — Candosa me configuró todo por WhatsApp en 20 minutos. Mi gestor revisa todo antes de presentarlo. Sin esfuerzo.",
      name: 'Marcos Delgado',
      role: 'Desarrollador freelance, Madrid',
      initials: 'MD',
    },
    {
      quote: "Cambiamos de una gestoría que cobraba 200€/mes y tardaba días en responder. Candosa gestiona nuestro IVA y facturación por 79€ y responde por WhatsApp el mismo día.",
      name: 'Laura Sánchez',
      role: 'Co-fundadora, Studio 7 SL, Barcelona',
      initials: 'LS',
    },
    {
      quote: "Los plazos trimestrales me estresaban. Ahora Candosa me manda un WhatsApp, subo mis recibos y ellos lo presentan. Nunca he perdido un plazo.",
      name: 'Alejandro Torres',
      role: 'Consultor de marketing, Sevilla',
      initials: 'AT',
    },
  ],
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

// ─── Sub-components ────────────────────────────────────────────────────────────

const FaqItem: React.FC<{ q: string; a: string }> = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/60 transition-colors"
      >
        <span className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">{q}</span>
        <ChevronDown size={18} className={`flex-shrink-0 text-gray-500 dark:text-gray-400 mt-0.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-4 sm:px-6 sm:pb-5 bg-white dark:bg-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
};


// ─── WhatsApp Chat Simulation ─────────────────────────────────────────────────

const WA_BG = '#EFE7DC';
const WA_GREEN_BUBBLE = '#DCF8C6';
const WA_TICK = '#53BDEB';
const WA_TS = '#8696A0';

const WA_STYLES = `
  @keyframes wa-bubble {
    from { opacity: 0; transform: scale(0.92) translateY(5px); }
    to   { opacity: 1; transform: none; }
  }
  @keyframes wa-dot {
    0%, 60%, 100% { transform: translateY(0);    opacity: 0.4; }
    30%            { transform: translateY(-5px); opacity: 1;   }
  }
  .wa-bubble { animation: wa-bubble 0.18s ease-out both; }
  .wa-dot-1  { animation: wa-dot 1.1s ease-in-out 0s   infinite; }
  .wa-dot-2  { animation: wa-dot 1.1s ease-in-out 0.18s infinite; }
  .wa-dot-3  { animation: wa-dot 1.1s ease-in-out 0.36s infinite; }
  @keyframes signup-slide-in {
    from { transform: translateX(100%); }
    to   { transform: translateX(0); }
  }
  .signup-slide { animation: signup-slide-in 0.28s cubic-bezier(0.22,1,0.36,1) both; }
  .wa-chat-bg {
    background-color: ${WA_BG};
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' opacity='0.045'%3E%3Cg fill='none' stroke='%23603010' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='40' cy='40' r='14'/%3E%3Cpath d='M33 37l5 5 9-9'/%3E%3Cpath d='M120 20 q8-12 16 0 q8 12 0 22 L128 54z'/%3E%3Crect x='180' y='25' width='50' height='38' rx='8'/%3E%3Cpath d='M193 63l-12 12'/%3E%3Ccircle cx='205' cy='44' r='4'/%3E%3Ccircle cx='220' cy='44' r='4'/%3E%3Cpath d='M30 120 q0-16 18-16h50q18 0 18 16v20q0 16-18 16H58l-12 12v-12h-2q-14 0-14-16z'/%3E%3Ccircle cx='210' cy='130' r='22'/%3E%3Cpath d='M200 125 q10-8 20 0'/%3E%3Ccircle cx='204' cy='120' r='3'/%3E%3Ccircle cx='216' cy='120' r='3'/%3E%3Cpath d='M60 210 l8-14 8 14z M72 196l8 14 8-14'/%3E%3Ccircle cx='160' cy='210' r='18'/%3E%3Cpath d='M151 210 h18 M160 201 v18'/%3E%3C/g%3E%3C/svg%3E");
  }
`;

export const WhatsAppChatSim: React.FC<{ language: Lang }> = ({ language }) => {
  const msgs = language === 'en' ? CHAT_EN : CHAT_ES;
  const [visible, setVisible] = useState(0);
  const [typing, setTyping]   = useState(false);
  const [userInput, setUserInput] = useState('');
  const [extraMessages, setExtraMessages] = useState<string[]>([]);
  const chatRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const done = visible >= msgs.length && !typing;

  // ── Vapi call state ────────────────────────────────────────────────────────
  const [showCall, setShowCall]           = useState(false);
  const [callStatus, setCallStatus]       = useState<'connecting' | 'active' | 'ended'>('connecting');
  const [isMuted, setIsMuted]             = useState(false);
  const [isSpeakerOn, setIsSpeakerOn]     = useState(false);
  const [volumeLevel, setVolumeLevel]     = useState(0);
  const [isSpeaking, setIsSpeaking]       = useState(false);
  const [elapsedSecs, setElapsedSecs]     = useState(0);
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (callStatus === 'active') {
      callTimerRef.current = setInterval(() => setElapsedSecs(s => s + 1), 1000);
    } else {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      if (callStatus !== 'ended') setElapsedSecs(0);
    }
    return () => { if (callTimerRef.current) clearInterval(callTimerRef.current); };
  }, [callStatus]);

  const formatCallTime = (s: number) => {
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  const startCall = useCallback(async () => {
    setShowCall(true);
    setCallStatus('connecting');
    setIsMuted(false);
    setElapsedSecs(0);
    const vapi = getVapi();
    vapi.on('call-start', () => setCallStatus('active'));
    vapi.on('call-end', () => { setCallStatus('ended'); setVolumeLevel(0); });
    vapi.on('volume-level', (l: number) => setVolumeLevel(l));
    vapi.on('speech-start', () => setIsSpeaking(true));
    vapi.on('speech-end', () => setIsSpeaking(false));
    vapi.on('error', () => setCallStatus('ended'));
    try {
      if (VAPI_ASSISTANT_ID) {
        await vapi.start(VAPI_ASSISTANT_ID);
      } else {
        await vapi.start({
          name: 'Candosa Sales Advisor',
          firstMessage: language === 'es'
            ? 'Hola, gracias por llamar a Candosa. ¿En qué puedo ayudarte hoy?'
            : "Hi, thanks for calling Candosa. I'm your AI advisor. What can I help you with today?",
          model: { provider: 'openai', model: 'gpt-4o', messages: [{ role: 'system', content: CANDOSA_SYSTEM_PROMPT }] },
          transcriber: { provider: 'deepgram', model: 'nova-2', language: language === 'es' ? 'es' : 'en' },
          voice: language === 'es'
            ? { provider: 'azure', voiceId: 'es-ES-ElviraNeural' }
            : { provider: 'openai', voiceId: 'nova' },
        } as Parameters<typeof vapi.start>[0]);
      }
    } catch { setCallStatus('ended'); }
  }, [language]);

  const endCall = useCallback(() => { getVapi().stop(); setCallStatus('ended'); }, []);

  const closeCall = useCallback(() => {
    if (callStatus !== 'ended') getVapi().stop();
    setShowCall(false);
    setTimeout(() => { setCallStatus('connecting'); setElapsedSecs(0); }, 300);
  }, [callStatus]);

  const toggleMute = useCallback(() => {
    const next = !isMuted;
    getVapi().setMuted(next);
    setIsMuted(next);
  }, [isMuted]);

  // Signup overlay state — pre-filled from chat context
  const [showSignup,    setShowSignup]    = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [signupMode,    setSignupMode]    = useState<'signup' | 'signin'>('signup');
  const [showPass,      setShowPass]      = useState(false);
  const [signupForm,    setSignupForm]    = useState({
    name:     'Carlos Fernández Ruiz',
    email:    'carlos.fernandez@meridianbg.es',
    company:  'TechStart SL / B-12345678',
    password: 'Candosa2025!',
  });

  useEffect(() => { setVisible(0); setTyping(false); }, [language]);

  useEffect(() => {
    if (visible >= msgs.length) return;
    const { preDelay, typingMs } = CHAT_TIMINGS[visible];
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    if (typingMs > 0) {
      t1 = setTimeout(() => {
        setTyping(true);
        t2 = setTimeout(() => { setTyping(false); setVisible(v => v + 1); }, typingMs);
      }, preDelay);
    } else {
      t1 = setTimeout(() => setVisible(v => v + 1), preDelay);
    }
    return () => { clearTimeout(t1); clearTimeout(t2!); };
  }, [visible, msgs.length]);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [visible, typing]);

  // Fake timestamps starting from 10:40
  const timeFor = (i: number) => {
    const m = 40 + i;
    return `${Math.floor(m / 60) > 0 ? 11 : 10}:${String(m % 60).padStart(2, '0')}`;
  };

  const sendMessage = () => {
    const text = userInput.trim();
    if (!text) return;
    setExtraMessages(prev => [...prev, text]);
    setUserInput('');
    setTimeout(() => {
      chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
    }, 50);
  };

  return (
    <>
      <style>{WA_STYLES}</style>

      {/* Phone shell */}
      <div
        className="relative mx-auto flex flex-col overflow-hidden shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-300"
        style={{ width: 320, height: 630, borderRadius: 42, border: '8px solid #1a1a1a', background: '#1a1a1a' }}
      >
        {/* Dynamic island */}
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 96, height: 26, background: '#1a1a1a', borderRadius: '0 0 18px 18px', zIndex: 30 }} />

        {/* Screen */}
        <div className="flex flex-col h-full wa-chat-bg" style={{ position: 'relative' }}>

          {/* ── In-shell call overlay ── */}
          {showCall && (
            <div style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', background: '#000' }}>

              {/* iOS status bar — dark */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px 4px', flexShrink: 0 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'white' }}>
                  {callStatus === 'active' ? formatCallTime(elapsedSecs) : ''}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <svg width="14" height="10" viewBox="0 0 14 10" fill="white"><rect x="0" y="6" width="2.5" height="4" rx="0.5" /><rect x="3.5" y="4" width="2.5" height="6" rx="0.5" /><rect x="7" y="2" width="2.5" height="8" rx="0.5" /><rect x="10.5" y="0" width="2.5" height="10" rx="0.5" opacity="0.4" /></svg>
                  <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="white" strokeWidth="1.3"><path d="M6.5 8.5a.5.5 0 100-1 .5.5 0 000 1z" fill="white" stroke="none" /><path d="M3.5 6.2a4 4 0 015 0" /><path d="M1 3.8a7.5 7.5 0 0111 0" /></svg>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: 20, height: 10, border: '1px solid rgba(255,255,255,0.35)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ width: '92%', height: '100%', background: 'white' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Top bar: back, encrypted label, add-person */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 16px 12px', flexShrink: 0 }}>
                <button onClick={closeCall} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                  <svg width="11" height="18" viewBox="0 0 11 18" fill="#007AFF"><path d="M9.5 1L1.5 9l8 8" stroke="#007AFF" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <svg width="10" height="12" viewBox="0 0 24 24" fill="rgba(255,255,255,0.55)"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" /></svg>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>
                    {language === 'en' ? 'End-to-End Encrypted' : 'Cifrado extremo a extremo'}
                  </span>
                </div>
                {/* person+ placeholder */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="rgba(255,255,255,0.45)"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
              </div>

              {/* Name + status */}
              <div style={{ textAlign: 'center', paddingBottom: 8 }}>
                <p style={{ fontSize: 20, fontWeight: 700, color: 'white', margin: 0 }}>
                  {language === 'en' ? 'Candosa AI Advisor' : 'Asesora IA Candosa'}
                </p>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>
                  {callStatus === 'connecting'
                    ? (language === 'en' ? 'Connecting...' : 'Conectando...')
                    : callStatus === 'active'
                    ? formatCallTime(elapsedSecs)
                    : (language === 'en' ? 'Call ended' : 'Llamada finalizada')}
                </p>
              </div>

              {/* Avatar — center */}
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{
                  width: 120, height: 120, borderRadius: '50%',
                  background: callStatus === 'active' && isSpeaking
                    ? 'radial-gradient(circle at 40% 35%, #FF6B2B, #FF4D06)'
                    : '#8E8E93',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: callStatus === 'active' && isSpeaking ? '0 0 32px rgba(255,77,6,0.5)' : 'none',
                  transition: 'background 0.3s, box-shadow 0.3s',
                }}>
                  {/* Person silhouette */}
                  <svg width="72" height="72" viewBox="0 0 24 24" fill="white" opacity="0.85">
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                  </svg>
                </div>
              </div>

              {/* Volume bars (active only) */}
              {callStatus === 'active' && (
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 3, height: 20, marginBottom: 12 }}>
                  {Array.from({ length: 5 }, (_, i) => {
                    const active = volumeLevel >= (i + 1) / 5 || (isSpeaking && Math.random() > 0.4);
                    return (
                      <div key={i} style={{
                        width: 3, borderRadius: 2,
                        height: active ? `${8 + Math.abs(Math.sin(i * 1.2)) * 10 + volumeLevel * 8}px` : '3px',
                        background: active ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.2)',
                        transition: 'height 0.08s',
                      }} />
                    );
                  })}
                </div>
              )}

              {/* Bottom control panel — dark gray, rounded top, fixed height */}
              <div style={{ flexShrink: 0, background: '#1C1C1E', borderRadius: '20px 20px 0 0', padding: '16px 0 28px' }}>
                {/* Drag handle */}
                <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)', margin: '0 auto 18px' }} />

                {callStatus === 'ended' ? (
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 12 }}>
                      {language === 'en' ? "We'll follow up on WhatsApp shortly." : 'Te contactaremos por WhatsApp pronto.'}
                    </p>
                    <button onClick={closeCall} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: 'white', fontSize: 13, fontWeight: 600, padding: '8px 28px', borderRadius: 20, cursor: 'pointer' }}>
                      {language === 'en' ? 'Close' : 'Cerrar'}
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
                    {/* Speaker */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <button onClick={() => setIsSpeakerOn(s => !s)} style={{ width: 52, height: 52, borderRadius: '50%', background: isSpeakerOn ? 'white' : 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Volume2 size={22} color={isSpeakerOn ? '#000' : '#fff'} />
                      </button>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{language === 'en' ? 'Speaker' : 'Altavoz'}</span>
                    </div>
                    {/* Video (inactive) */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <button style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: 'none', cursor: 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.4 }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" /></svg>
                      </button>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>{language === 'en' ? 'Video' : 'Vídeo'}</span>
                    </div>
                    {/* Mute */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <button onClick={toggleMute} style={{ width: 52, height: 52, borderRadius: '50%', background: isMuted ? 'white' : 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {isMuted ? <MicOff size={22} color="#000" /> : <Mic size={22} color="#fff" />}
                      </button>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{isMuted ? (language === 'en' ? 'Unmute' : 'Activar') : (language === 'en' ? 'Mute' : 'Silencio')}</span>
                    </div>
                    {/* End call */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <button onClick={endCall} style={{ width: 52, height: 52, borderRadius: '50%', background: '#FF3B30', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 12px rgba(255,59,48,0.5)' }}>
                        <PhoneOff size={22} color="white" />
                      </button>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{language === 'en' ? 'End' : 'Colgar'}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Status bar — iOS style (white bg, dark text) */}
          <div className="flex items-center justify-between px-5 flex-shrink-0" style={{ paddingTop: 10, paddingBottom: 4, background: 'white' }}>
            <span className="font-semibold" style={{ fontSize: 11, color: '#000' }}>9:41</span>
            <div className="flex items-center gap-1.5">
              <svg width="14" height="10" viewBox="0 0 14 10" fill="#000">
                <rect x="0"    y="6" width="2.5" height="4"  rx="0.5" />
                <rect x="3.5"  y="4" width="2.5" height="6"  rx="0.5" />
                <rect x="7"    y="2" width="2.5" height="8"  rx="0.5" />
                <rect x="10.5" y="0" width="2.5" height="10" rx="0.5" opacity="0.4" />
              </svg>
              <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="#000" strokeWidth="1.3">
                <path d="M6.5 8.5a.5.5 0 100-1 .5.5 0 000 1z" fill="#000" stroke="none" />
                <path d="M3.5 6.2a4 4 0 015 0" />
                <path d="M1 3.8a7.5 7.5 0 0111 0" />
              </svg>
              <div className="flex items-center">
                <div className="rounded-sm overflow-hidden" style={{ width: 20, height: 10, border: '1px solid rgba(0,0,0,0.35)' }}>
                  <div style={{ width: '92%', height: '100%', background: '#000' }} />
                </div>
                <div style={{ width: 2, height: 5, background: 'rgba(0,0,0,0.35)', borderRadius: '0 1px 1px 0', marginLeft: 1 }} />
              </div>
            </div>
          </div>

          {/* WA nav bar — iOS style (white bg, blue icons) */}
          <div className="flex-shrink-0 flex items-center gap-2 px-3 pb-2.5" style={{ background: 'white', paddingTop: 4, borderBottom: '0.5px solid #C8C7CC' }}>
            {/* Blue back arrow */}
            <div className="flex items-center flex-shrink-0">
              <svg width="11" height="18" viewBox="0 0 11 18" fill="#007AFF">
                <path d="M9.5 1L1.5 9l8 8" stroke="#007AFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {/* Dark circle avatar with + */}
            <div className="rounded-full flex items-center justify-center flex-shrink-0" style={{ width: 34, height: 34, background: '#1C1C1E' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
              </svg>
            </div>
            {/* Name + subtitle */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-semibold" style={{ fontSize: 13, color: '#000' }}>Candosa</span>
              </div>
              <div style={{ fontSize: 10, color: '#8E8E93' }}>tap here for contact info</div>
            </div>
            {/* Blue video + phone icons */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#007AFF">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#007AFF">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
              </svg>
            </div>
          </div>

          {/* Messages area */}
          <div ref={chatRef} className="flex-1 overflow-y-auto px-3 pb-1" style={{ scrollBehavior: 'smooth' }}>
            {/* Today pill */}
            <div className="flex justify-center py-3">
              <span className="bg-white text-gray-700 font-medium px-4 py-1 rounded-full shadow-sm" style={{ fontSize: 11 }}>
                {language === 'en' ? 'Today' : 'Hoy'}
              </span>
            </div>

            <div className="space-y-1.5">
              {msgs.slice(0, visible).map((msg, i) => (
                <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`wa-bubble shadow-sm text-gray-900 ${
                      msg.from === 'user'
                        ? 'rounded-2xl rounded-br-sm'
                        : 'rounded-2xl rounded-tl-sm bg-white'
                    }`}
                    style={{
                      background: msg.from === 'user' ? WA_GREEN_BUBBLE : undefined,
                      maxWidth: '80%',
                      padding: '6px 10px 4px',
                      fontSize: 13,
                      lineHeight: 1.45,
                      textAlign: 'left',
                    }}
                  >
                    {msg.text.includes('\n')
                      ? msg.text.split('\n').map((line, li) => <div key={li}>{line}</div>)
                      : msg.text}
                    <div className="flex items-center justify-end gap-0.5 mt-0.5">
                      <span style={{ fontSize: 10, color: WA_TS }}>{timeFor(i)}</span>
                      {msg.from === 'user' && (
                        <svg width="15" height="10" viewBox="0 0 16 11" fill="none">
                          <path d="M1 5.5l3.5 3.5L11 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M5 5.5l3.5 3.5L15 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex justify-start">
                  <div className="wa-bubble bg-white rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1" style={{ padding: '10px 12px' }}>
                    <span className="wa-dot-1 inline-block rounded-full" style={{ width: 7, height: 7, background: '#8696A0' }} />
                    <span className="wa-dot-2 inline-block rounded-full" style={{ width: 7, height: 7, background: '#8696A0' }} />
                    <span className="wa-dot-3 inline-block rounded-full" style={{ width: 7, height: 7, background: '#8696A0' }} />
                  </div>
                </div>
              )}

              {/* CTA card — appears when animation finishes */}
              {done && (
                <div className="flex justify-start">
                  <div className="wa-bubble bg-white rounded-2xl rounded-tl-sm shadow-sm" style={{ maxWidth: '82%', padding: '10px 12px 8px', fontSize: 13, lineHeight: 1.45 }}>
                    <p style={{ marginBottom: 10, color: '#111' }}>
                      {language === 'en'
                        ? '🚀 Ready to try it? First 30 days free — no credit card needed.'
                        : '🚀 ¿Listo para probarlo? Los primeros 30 días son gratis, sin tarjeta.'}
                    </p>
                    <button
                      onClick={() => setShowSignup(true)}
                      style={{ display: 'block', width: '100%', background: '#25D366', color: 'white', textAlign: 'center', borderRadius: 8, padding: '8px 0', fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer' }}
                    >
                      {language === 'en' ? 'Proceed on Candosa →' : 'Continuar en Candosa →'}
                    </button>
                    <div style={{ fontSize: 10, color: WA_TS, textAlign: 'right', marginTop: 4 }}>{timeFor(msgs.length)}</div>
                  </div>
                </div>
              )}

              {/* Sales CTA bubble — appears after main flow */}
              {done && (
                <div className="flex justify-start">
                  <div className="wa-bubble bg-white rounded-2xl rounded-tl-sm shadow-sm" style={{ maxWidth: '82%', padding: '10px 12px 8px', fontSize: 13, lineHeight: 1.45 }}>
                    <p style={{ marginBottom: 10, color: '#111' }}>
                      {language === 'en'
                        ? '🎧 Prefer to talk? Speak with our sales team right now.'
                        : '🎧 ¿Prefieres hablar? Conecta ahora con nuestro equipo de ventas.'}
                    </p>
                    <button
                      onClick={startCall}
                      style={{ display: 'block', width: '100%', background: '#FF4D06', color: 'white', textAlign: 'center', borderRadius: 8, padding: '8px 0', fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer' }}
                    >
                      {language === 'en' ? '📞 Talk to sales now' : '📞 Hablar con ventas ahora'}
                    </button>
                    <div style={{ fontSize: 10, color: WA_TS, textAlign: 'right', marginTop: 4 }}>{timeFor(msgs.length + 1)}</div>
                  </div>
                </div>
              )}

              {/* User-typed messages after animation */}
              {extraMessages.map((text, i) => (
                <div key={`extra-${i}`} className="flex justify-end">
                  <div
                    className="wa-bubble shadow-sm rounded-2xl rounded-br-sm"
                    style={{ background: WA_GREEN_BUBBLE, maxWidth: '80%', padding: '6px 10px 4px', fontSize: 13, lineHeight: 1.45 }}
                  >
                    {text}
                    <div className="flex items-center justify-end gap-0.5 mt-0.5">
                      <span style={{ fontSize: 10, color: WA_TS }}>{timeFor(msgs.length + i + 1)}</span>
                      <svg width="15" height="10" viewBox="0 0 16 11" fill="none">
                        <path d="M1 5.5l3.5 3.5L11 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M5 5.5l3.5 3.5L15 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Input bar */}
          <div className="flex-shrink-0 flex items-center gap-1.5 px-2 py-2" style={{ background: '#F0F2F0' }}>
            <button className="flex-shrink-0 flex items-center justify-center" style={{ width: 34, height: 34 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#8696A0"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </button>
            {done ? (
              <input
                ref={inputRef}
                value={userInput}
                onChange={e => setUserInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }}
                placeholder={language === 'en' ? 'Message' : 'Mensaje'}
                className="flex-1 rounded-full px-3 outline-none"
                style={{ background: 'white', height: 34, fontSize: 12, border: 'none' }}
              />
            ) : (
              <div className="flex-1 flex items-center justify-between rounded-full px-3" style={{ background: 'white', height: 34 }}>
                <span style={{ fontSize: 12, color: '#8696A0' }}>
                  {language === 'en' ? 'Message' : 'Mensaje'}
                </span>
                <div className="flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#8696A0"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#8696A0"><path d="M20 5h-3.17L15 3H9L7.17 5H4C2.9 5 2 5.9 2 7v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-8 13c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>
                </div>
              </div>
            )}
            {done ? (
              <button
                onClick={sendMessage}
                className="flex-shrink-0 flex items-center justify-center rounded-full"
                style={{ width: 34, height: 34, background: '#25D366' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
              </button>
            ) : (
              <button className="flex-shrink-0 flex items-center justify-center rounded-full" style={{ width: 34, height: 34, background: '#25D366' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M12 15c1.66 0 2.99-1.34 2.99-3L15 6c0-1.66-1.34-3-3-3S9 4.34 9 6v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 15 6.7 12H5c0 3.42 2.72 6.23 6 6.72V22h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>
              </button>
            )}
          </div>
        </div>

        {/* ── Signup overlay — slides in over the chat ── */}
        {showSignup && (
          <div className="signup-slide" style={{ position: 'absolute', inset: 0, borderRadius: 34, overflow: 'hidden', background: '#F5F0EB', display: 'flex', flexDirection: 'column', zIndex: 20 }}>

            {/* Back bar */}
            <div style={{ display: 'flex', alignItems: 'center', padding: '36px 16px 8px', background: 'rgba(245,240,235,0.98)', flexShrink: 0, borderBottom: '0.5px solid rgba(0,0,0,0.07)' }}>
              <button onClick={() => { setShowSignup(false); setSignupSuccess(false); }} type="button"
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <ArrowLeft size={15} />
                {language === 'en' ? 'Back' : 'Volver'}
              </button>
            </div>

            {/* Scrollable content */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px 20px' }}>

              {/* Logo + tagline */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 10, paddingBottom: 14 }}>
                <img src={candosaLogo} alt="Candosa" style={{ width: 44, height: 44, marginBottom: 8 }} />
                <p style={{ fontSize: 12, color: '#6B7280', textAlign: 'center', margin: 0 }}>
                  {language === 'en' ? 'Your Spanish taxes, handled.' : 'Tus impuestos en España, gestionados.'}
                </p>
              </div>

              {signupSuccess ? (
                <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <CheckCircle size={28} color="#059669" />
                  </div>
                  <h2 style={{ fontSize: 17, fontWeight: 700, color: '#111', marginBottom: 6 }}>
                    {language === 'en' ? 'Welcome to Candosa! 🎉' : '¡Bienvenido a Candosa! 🎉'}
                  </h2>
                  <p style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.5, marginBottom: 20, marginTop: 0 }}>
                    {language === 'en' ? "Your account is being set up. We'll send a confirmation shortly." : 'Tu cuenta está siendo configurada. Te enviaremos una confirmación pronto.'}
                  </p>
                  <button onClick={() => setShowDashboard(true)} style={{ width: '100%', padding: '11px 0', borderRadius: 12, background: '#FF4D06', color: 'white', fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer' }}>
                    {language === 'en' ? 'Go to dashboard →' : 'Ir al panel →'}
                  </button>
                </div>
              ) : (
                <>
                  {/* Card */}
                  <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 20px rgba(0,0,0,0.08)' }}>

                    {/* Tabs */}
                    <div style={{ display: 'flex', borderBottom: '1px solid #F3F4F6' }}>
                      {(['signup', 'signin'] as const).map(m => (
                        <button key={m} onClick={() => setSignupMode(m)} type="button"
                          style={{ flex: 1, padding: '12px 0', fontSize: 13, fontWeight: signupMode === m ? 700 : 500, color: signupMode === m ? '#111' : '#9CA3AF', border: 'none', background: 'none', cursor: 'pointer', position: 'relative' }}>
                          {m === 'signup' ? (language === 'en' ? 'Create account' : 'Crear cuenta') : (language === 'en' ? 'Sign in' : 'Iniciar sesión')}
                          {signupMode === m && <span style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: '#FF4D06', borderRadius: '2px 2px 0 0' }} />}
                        </button>
                      ))}
                    </div>

                    {/* Form */}
                    <form onSubmit={(e) => { e.preventDefault(); setSignupSuccess(true); }} style={{ padding: '14px 14px 10px' }}>
                      {signupMode === 'signup' && (
                        <div style={{ marginBottom: 10 }}>
                          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#6B7280', marginBottom: 3 }}>
                            {language === 'en' ? 'Full name' : 'Nombre completo'}
                          </label>
                          <input type="text" value={signupForm.name} onChange={e => setSignupForm(f => ({ ...f, name: e.target.value }))} required placeholder="María García"
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111', background: signupForm.name ? '#EEF2FF' : 'white' }} />
                        </div>
                      )}
                      <div style={{ marginBottom: 10 }}>
                        <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#6B7280', marginBottom: 3 }}>
                          {language === 'en' ? 'Work email' : 'Email de trabajo'}
                        </label>
                        <input type="email" value={signupForm.email} onChange={e => setSignupForm(f => ({ ...f, email: e.target.value }))} required placeholder="maria@empresa.es"
                          style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111', background: signupForm.email ? '#EEF2FF' : 'white' }} />
                      </div>
                      {signupMode === 'signup' && (
                        <div style={{ marginBottom: 10 }}>
                          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#6B7280', marginBottom: 3 }}>
                            {language === 'en' ? 'Company / CIF (optional)' : 'Empresa / CIF (opcional)'}
                          </label>
                          <input type="text" value={signupForm.company} onChange={e => setSignupForm(f => ({ ...f, company: e.target.value }))} placeholder="TechStart SL / B-12345678"
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111' }} />
                        </div>
                      )}
                      <div style={{ marginBottom: 14 }}>
                        <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#6B7280', marginBottom: 3 }}>
                          {language === 'en' ? 'Password' : 'Contraseña'}
                        </label>
                        <div style={{ position: 'relative' }}>
                          <input type={showPass ? 'text' : 'password'} value={signupForm.password} onChange={e => setSignupForm(f => ({ ...f, password: e.target.value }))} required placeholder="••••••••"
                            style={{ width: '100%', padding: '8px 32px 8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111' }} />
                          <button type="button" onClick={() => setShowPass(s => !s)}
                            style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                            {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </div>
                      <button type="submit"
                        style={{ width: '100%', padding: '11px 0', borderRadius: 12, background: '#FF4D06', color: 'white', fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer' }}>
                        {signupMode === 'signup' ? (language === 'en' ? 'Create my account →' : 'Crear mi cuenta →') : (language === 'en' ? 'Sign in →' : 'Iniciar sesión →')}
                      </button>
                    </form>

                    {/* Switch mode */}
                    <div style={{ padding: '0 14px 12px', textAlign: 'center' }}>
                      <button type="button" onClick={() => setSignupMode(m => m === 'signup' ? 'signin' : 'signup')}
                        style={{ fontSize: 11, color: '#9CA3AF', background: 'none', border: 'none', cursor: 'pointer' }}>
                        {signupMode === 'signup'
                          ? (language === 'en' ? 'Already have an account? Sign in' : '¿Ya tienes cuenta? Inicia sesión')
                          : (language === 'en' ? "Don't have an account? Create one" : '¿No tienes cuenta? Créala')}
                      </button>
                    </div>
                  </div>

                  {/* Trust badges */}
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 14, flexWrap: 'wrap' }}>
                    {([
                      [Lock,         language === 'en' ? '256-bit encrypted' : 'Cifrado 256 bits'],
                      [Shield,       language === 'en' ? 'GDPR compliant'    : 'RGPD'],
                      [CheckCircle,  'Veri*factu'],
                    ] as [React.ElementType, string][]).map(([Icon, label]) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#9CA3AF' }}>
                        <Icon size={10} />{label}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ── Mobile Dashboard Overlay ── */}
        {showDashboard && (
          <div className="signup-slide" style={{ position: 'absolute', inset: 0, borderRadius: 34, overflow: 'hidden', background: 'white', display: 'flex', flexDirection: 'column', zIndex: 30 }}>

            {/* Status bar spacer */}
            <div style={{ height: 44, background: 'white', flexShrink: 0 }} />

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px 10px', background: 'white', borderBottom: '1px solid #F3F4F6', flexShrink: 0 }}>
              <button onClick={() => setShowDashboard(false)} type="button"
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <ArrowLeft size={15} />
              </button>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#111' }}>
                {language === 'en' ? 'Dashboard' : 'Panel'}
              </span>
              <img src={candosaLogo} alt="Candosa" style={{ width: 26, height: 26 }} />
            </div>

            {/* Scrollable body */}
            <div style={{ flex: 1, overflowY: 'auto', background: '#F9FAFB' }}>

              {/* Welcome */}
              <div style={{ background: 'white', padding: '14px 16px 10px', marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF' }}>{language === 'en' ? 'Good morning,' : 'Buenos días,'}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#111', marginTop: 1 }}>Carlos Fernández Ruiz</div>
                <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 2 }}>TechStart SL · B-12345678</div>
              </div>

              {/* Next deadline card */}
              <div style={{ margin: '0 12px 8px', background: '#FF4D06', borderRadius: 16, padding: '14px 16px' }}>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', fontWeight: 600, letterSpacing: '0.06em', marginBottom: 4 }}>
                  {language === 'en' ? 'NEXT DEADLINE' : 'PRÓXIMO VENCIMIENTO'}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>
                  {language === 'en' ? 'Q1 2025 VAT Return' : 'IVA T1 2025'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)' }}>
                    {language === 'en' ? 'Due April 20, 2025' : 'Vence 20 abril 2025'}
                  </div>
                  <div style={{ fontSize: 10, background: 'rgba(255,255,255,0.2)', color: 'white', padding: '2px 8px', borderRadius: 20, fontWeight: 700 }}>
                    28 {language === 'en' ? 'days' : 'días'}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 8, margin: '0 12px 8px' }}>
                {([
                  { label: language === 'en' ? 'Revenue' : 'Ingresos',  value: '€24,500', color: '#059669' },
                  { label: language === 'en' ? 'Expenses' : 'Gastos',   value: '€9,820',  color: '#DC2626' },
                  { label: language === 'en' ? 'Net' : 'Neto',          value: '€14,680', color: '#111' },
                ] as { label: string; value: string; color: string }[]).map(({ label, value, color }) => (
                  <div key={label} style={{ flex: 1, background: 'white', borderRadius: 12, padding: '10px 8px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                    <div style={{ fontSize: 9, color: '#9CA3AF', marginBottom: 2 }}>{label}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color }}>{value}</div>
                  </div>
                ))}
              </div>

              {/* Accounting history */}
              <div style={{ margin: '0 12px 8px', background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                <div style={{ padding: '12px 14px 8px', borderBottom: '1px solid #F9FAFB' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#111' }}>
                    {language === 'en' ? 'Accounting History' : 'Historial Contable'}
                  </div>
                </div>
                {([
                  { title: language === 'en' ? 'Q4 2024 VAT Return'     : 'IVA T4 2024',         date: 'Jan 20, 2025', amount: '€1,842', status: 'filed'     },
                  { title: language === 'en' ? 'Annual Accounts 2024'   : 'Cuentas Anuales 2024', date: 'Jan 15, 2025', amount: '—',      status: 'submitted' },
                  { title: language === 'en' ? 'IS-2024 Corporate Tax'  : 'IS-2024',              date: 'Dec 10, 2024', amount: '€4,200', status: 'review'    },
                  { title: language === 'en' ? 'Q3 2024 VAT Return'     : 'IVA T3 2024',         date: 'Oct 20, 2024', amount: '€2,105', status: 'filed'     },
                  { title: language === 'en' ? 'Q2 2024 VAT Return'     : 'IVA T2 2024',         date: 'Jul 20, 2024', amount: '€1,560', status: 'filed'     },
                  { title: language === 'en' ? 'Q1 2024 VAT Return'     : 'IVA T1 2024',         date: 'Apr 20, 2024', amount: '€1,280', status: 'filed'     },
                ] as { title: string; date: string; amount: string; status: string }[]).map((item, i, arr) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', padding: '9px 14px', borderBottom: i < arr.length - 1 ? '1px solid #F9FAFB' : 'none' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Clock size={9} color="#9CA3AF" />
                        <span style={{ fontSize: 10, color: '#9CA3AF' }}>{item.date}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#111' }}>{item.amount}</div>
                      <div style={{ fontSize: 9, fontWeight: 600, marginTop: 1,
                        color: item.status === 'review' ? '#D97706' : '#059669' }}>
                        {item.status === 'filed'     ? (language === 'en' ? '✓ Filed'     : '✓ Presentado')
                         : item.status === 'submitted' ? (language === 'en' ? '✓ Submitted' : '✓ Enviado')
                         : (language === 'en' ? '⏱ In Review' : '⏱ En Revisión')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* bottom padding so last card isn't hidden behind tab bar */}
              <div style={{ height: 80 }} />

            </div>

            {/* Fixed bottom tab bar — horizontally scrollable */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'white', borderTop: '1px solid #F3F4F6', zIndex: 10, paddingBottom: 18 }}>
              <div style={{ display: 'flex', overflowX: 'auto', padding: '10px 12px 0', gap: 4, scrollbarWidth: 'none' }}>
                {([
                  { icon: Upload,        label: language === 'en' ? 'Upload'    : 'Subir'       },
                  { icon: MessageCircle, label: language === 'en' ? 'Advisor'   : 'Asesor'      },
                  { icon: TrendingUp,    label: language === 'en' ? 'Reports'   : 'Informes'    },
                  { icon: FileText,      label: language === 'en' ? 'Documents' : 'Documentos'  },
                  { icon: Shield,        label: language === 'en' ? 'Compliance': 'Cumplimiento' },
                ] as { icon: React.ElementType; label: string }[]).map(({ icon: Icon, label }) => (
                  <div key={label} style={{ flexShrink: 0, width: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: '#FFF2EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={18} color="#FF4D06" />
                    </div>
                    <div style={{ fontSize: 9, fontWeight: 600, color: '#374151', textAlign: 'center', lineHeight: 1.2 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

export const LandingPageWhatsappV4: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<Lang>('en');
  const [menuOpen, setMenuOpen] = useState(false);
  const [ctaCountry, setCtaCountry] = useState(COUNTRIES[0]);
  const [ctaPhone, setCtaPhone] = useState('');
  const [ctaStatus, setCtaStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [showPhoneInput, setShowPhoneInput] = useState(false);

  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);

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

  const regs = REGULATIONS[language];
  const feats = FEATURES[language];
  const steps = STEPS[language];
  const plans = PLANS[language];
  const faqs = FAQS[language];
  const navLinks = NAV_LINKS[language];

  const scrollToCta = () => {
    setMenuOpen(false);
    document.getElementById('get-started')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCtaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCtaStatus('sending');
    setTimeout(() => {
      setCtaStatus('sent');
      setTimeout(() => navigate('/whatsapp'), 800);
    }, 1500);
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
                  <button key={l} onClick={() => setLanguage(l)} className={`px-2.5 py-0.5 text-xs font-semibold rounded-full transition-colors ${language === l ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Hamburger */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-4 space-y-1">
            {navLinks.map(({ label, href }) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ── Sticky mini form (appears when hero scrolls out of view) ─────────── */}
      {ctaStatus !== 'sent' && (
        <div className={`fixed top-14 sm:top-16 left-0 right-0 z-40 bg-white/95 dark:bg-gray-950/95 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-2.5 transition-transform duration-300 ${heroVisible ? '-translate-y-full' : 'translate-y-0'}`}>
          <form onSubmit={handleCtaSubmit} className="max-w-xl mx-auto flex gap-2 items-center">
            <div className="flex flex-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden focus-within:border-candosa-orange transition-colors">
              <select
                value={ctaCountry.dial}
                onChange={(e) => setCtaCountry(COUNTRIES.find(c => c.dial === e.target.value) ?? COUNTRIES[0])}
                className="bg-transparent text-gray-900 dark:text-white text-xs font-semibold pl-2 pr-1 border-r border-gray-200 dark:border-gray-700 focus:outline-none cursor-pointer appearance-none"
                style={{ minWidth: '72px' }}
                disabled={ctaStatus !== 'idle'}
              >
                {COUNTRIES.map(c => (
                  <option key={c.dial} value={c.dial} className="bg-white dark:bg-gray-900">{c.flag} {c.dial}</option>
                ))}
              </select>
              <input
                type="tel"
                value={ctaPhone}
                onChange={(e) => setCtaPhone(e.target.value)}
                placeholder="600 000 000"
                className="flex-1 bg-transparent px-3 py-2.5 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none placeholder-gray-400 dark:placeholder-gray-600"
                disabled={ctaStatus !== 'idle'}
              />
            </div>
            <button
              type="submit"
              disabled={ctaStatus !== 'idle' || ctaPhone.replace(/\D/g, '').length < 7}
              className="px-4 py-2.5 bg-candosa-orange text-white font-bold text-sm rounded-xl hover:bg-candosa-orange/90 active:scale-95 transition-all whitespace-nowrap flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {ctaStatus === 'idle' && <><WhatsAppIcon size={15} />{language === 'en' ? 'Text me' : 'Escríbeme'}</>}
              {ctaStatus === 'sending' && (language === 'en' ? 'Sending...' : 'Enviando...')}
            </button>
          </form>
        </div>
      )}

      {/* ── Urgency Banner ──────────────────────────────────────────────────── */}
      <div className="bg-candosa-orange/5 dark:bg-candosa-orange/10 border-b border-candosa-orange/20 dark:border-candosa-orange/20">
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
      <section id="get-started" ref={heroRef} className="bg-candosa-cream-light dark:bg-gray-950 pt-14 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Left — headline + form + trust */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs font-semibold text-gray-700 dark:text-gray-300 mb-6 sm:mb-8">
              <Zap size={11} className="text-candosa-orange" />
              {language === 'en' ? 'Veri*factu certified · AEAT approved' : 'Certificado Veri*factu · Aprobado AEAT'}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight text-gray-900 dark:text-white mb-4 sm:mb-5">
              {language === 'en'
                ? <>Your tax gestor<br />lives on{' '}<span className="text-[#25D366]">WhatsApp.</span></>
                : <>Tu gestor fiscal<br />vive en{' '}<span className="text-[#25D366]">WhatsApp.</span></>}
            </h1>

            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 mb-8 sm:mb-10 max-w-md leading-relaxed">
              {language === 'en'
                ? 'Drop your number and our team will WhatsApp you within minutes — no forms, no waiting rooms.'
                : 'Escribe tu número y nuestro equipo te enviará un WhatsApp en minutos — sin formularios, sin esperas.'}
            </p>

            <div className="space-y-4 max-w-md">
              {!showPhoneInput ? (
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPhoneInput(true)}
                    className="flex-1 flex items-center justify-center gap-3 py-5 sm:py-6 text-white text-lg sm:text-xl font-bold rounded-2xl transition-all shadow-lg bg-candosa-orange hover:bg-candosa-orange/90 active:scale-[0.98] shadow-candosa-orange/20"
                  >
                    <WhatsAppIcon size={22} />
                    {language === 'en' ? 'Get started on WhatsApp' : 'Empieza por WhatsApp'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className="flex-1 flex items-center justify-center gap-3 py-5 sm:py-6 text-gray-900 dark:text-white text-lg sm:text-xl font-bold rounded-2xl transition-all border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-candosa-orange/40 hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-[0.98]"
                  >
                    {language === 'en' ? 'Get started on mobile' : 'Empieza en el móvil'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCtaSubmit} className="space-y-4">
                  <div className="flex bg-gray-100 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden focus-within:border-candosa-orange transition-colors">
                    <select
                      value={ctaCountry.dial}
                      onChange={(e) => setCtaCountry(COUNTRIES.find(c => c.dial === e.target.value) ?? COUNTRIES[0])}
                      className="bg-transparent text-gray-900 dark:text-white text-base font-semibold pl-4 pr-2 py-5 sm:py-6 border-r border-gray-200 dark:border-gray-700 focus:outline-none cursor-pointer appearance-none flex-shrink-0"
                      style={{ minWidth: '90px' }}
                      disabled={ctaStatus !== 'idle'}
                    >
                      {COUNTRIES.map(c => (
                        <option key={c.dial} value={c.dial} className="bg-white dark:bg-gray-900">{c.flag} {c.dial}</option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      value={ctaPhone}
                      onChange={(e) => setCtaPhone(e.target.value)}
                      placeholder="600 000 000"
                      required
                      autoFocus
                      disabled={ctaStatus !== 'idle'}
                      className="flex-1 bg-transparent px-4 py-5 sm:py-6 text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white focus:outline-none placeholder-gray-400 dark:placeholder-gray-600 disabled:opacity-60"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={ctaStatus !== 'idle' || ctaPhone.replace(/\D/g, '').length < 7}
                    className={`w-full flex items-center justify-center gap-3 py-5 sm:py-6 text-white text-lg sm:text-xl font-bold rounded-2xl transition-all shadow-lg ${
                      ctaStatus === 'sent'
                        ? 'bg-emerald-600 cursor-default shadow-emerald-600/20'
                        : 'bg-candosa-orange hover:bg-candosa-orange/90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed shadow-candosa-orange/20'
                    }`}
                  >
                    {ctaStatus === 'idle' && <><WhatsAppIcon size={22} />{language === 'en' ? 'Text me on WhatsApp' : 'Escríbeme por WhatsApp'}</>}
                    {ctaStatus === 'sending' && (language === 'en' ? 'Sending...' : 'Enviando...')}
                    {ctaStatus === 'sent' && (language === 'en' ? 'Sent ✓' : 'Enviado ✓')}
                  </button>
                </form>
              )}
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Shield size={12} className="text-green-400" />
                {language === 'en' ? 'AEAT certified' : 'Certificado AEAT'}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <CheckCircle size={12} className="text-green-400" />
                {language === 'en' ? '14-day free trial' : '14 días gratis'}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <CheckCircle size={12} className="text-green-400" />
                {language === 'en' ? 'No card required' : 'Sin tarjeta'}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <TrendingUp size={12} className="text-candosa-orange" />
                {language === 'en' ? '500+ businesses' : '500+ empresas'}
              </div>
            </div>
          </div>

          {/* Right — live WhatsApp demo */}
          <div className="hidden lg:flex justify-center">
            <WhatsAppChatSim language={language} />
          </div>

        </div>
      </section>

      {/* ── Regulatory Overview ─────────────────────────────────────────────── */}
      <section id="why" className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'What changed in Spain' : 'Qué cambió en España'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              {language === 'en' ? 'Three regulations. One platform.' : 'Tres regulaciones. Una plataforma.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              {language === 'en'
                ? 'Spain has introduced the strictest invoicing and reporting rules in the EU. Here\'s what every business needs to know.'
                : 'España ha introducido las normas de facturación y reporte más estrictas de la UE. Esto es lo que toda empresa necesita saber.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {regs.map(({ icon: Icon, tag, title, body, detail }, i) => (
              <div key={i} className="relative flex flex-col p-6 sm:p-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 hover:shadow-lg transition-shadow">
                <div className="absolute top-5 right-5 sm:top-6 sm:right-6 text-4xl sm:text-5xl font-black text-gray-200 dark:text-gray-800 select-none">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gray-100 dark:bg-gray-800 mb-4 sm:mb-6">
                  <Icon size={20} className="text-gray-600 dark:text-gray-300" />
                </div>
                <span className="inline-block px-2.5 py-1 bg-candosa-orange/10 text-candosa-orange text-xs font-semibold rounded-full mb-3 w-fit">{tag}</span>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2 sm:mb-3">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4 flex-1">{body}</p>
                <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-800">
                  <p className="text-xs text-gray-500 italic">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats bar ───────────────────────────────────────────────────────── */}
      <div ref={statsRef} className="bg-gray-50 dark:bg-gray-950 py-10 sm:py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
            {[
              {
                value: 3.5, prefix: '', suffix: 'M+', decimals: 1,
                label: language === 'en' ? 'Spanish businesses affected by Veri*factu' : 'Empresas españolas afectadas por Veri*factu',
              },
              {
                value: 10, prefix: '€', suffix: 'K', decimals: 0,
                label: language === 'en' ? 'Max fine per invoicing infraction' : 'Multa máxima por infracción de facturación',
              },
              {
                value: 4, prefix: '', suffix: language === 'en' ? ' years' : ' años', decimals: 0,
                label: language === 'en' ? 'Mandatory record retention period' : 'Período de retención de registros obligatorio',
              },
              {
                value: 4, prefix: '', suffix: language === 'en' ? ' days' : ' días', decimals: 0,
                label: language === 'en' ? 'SII reporting window for large companies' : 'Ventana de reporte SII para grandes empresas',
              },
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

      {/* ── Features ────────────────────────────────────────────────────────── */}
      <section id="features" className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'The platform' : 'La plataforma'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              {language === 'en' ? 'Everything Spanish compliance requires.' : 'Todo lo que el cumplimiento español requiere.'}
            </h2>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              {language === 'en'
                ? 'From Veri*factu to VAT filings — one subscription covers every obligation.'
                : 'Desde Veri*factu hasta las declaraciones de IVA — una suscripción cubre cada obligación.'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {feats.map(({ icon: Icon, title, desc }, i) => (
              <div key={i} className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-candosa-orange/40 transition-all">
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

      {/* ── How it works ────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'How it works' : 'Cómo funciona'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              {language === 'en' ? 'Compliant in three steps.' : 'En cumplimiento en tres pasos.'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
            {steps.map(({ n, title, body }, i) => (
              <div key={i} className="flex md:block gap-5 md:gap-0">
                <div className="text-4xl sm:text-5xl font-black text-gray-200 dark:text-gray-800 select-none leading-none flex-shrink-0 md:mb-4">{n}</div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">
              {language === 'en' ? 'Trusted by Spanish businesses' : 'Con la confianza de empresas españolas'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              {language === 'en' ? 'Real businesses. Real results.' : 'Empresas reales. Resultados reales.'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS[language].map(({ quote, name, role, initials }, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <svg key={j} width="14" height="14" viewBox="0 0 24 24" fill="#FF4D06">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed flex-1 mb-5">"{quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-candosa-orange/20 border border-candosa-orange/30 flex items-center justify-center text-xs font-bold text-candosa-orange flex-shrink-0">
                    {initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{name}</p>
                    <p className="text-xs text-gray-500">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Veri*factu deep-dive ─────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white dark:bg-gray-950">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-candosa-orange/10 border border-candosa-orange/30 rounded-full text-xs font-semibold text-candosa-orange mb-5 sm:mb-6">
                <Zap size={12} />
                Veri*factu
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-5 leading-tight">
                {language === 'en'
                  ? 'Every invoice must reach the AEAT in real time.'
                  : 'Cada factura debe llegar a la AEAT en tiempo real.'}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed mb-6 sm:mb-8">
                {language === 'en'
                  ? 'Veri*factu requires your invoicing software to generate a unique fingerprint (hash) for every invoice, chain them together for tamper-proof records, and transmit each one to the Agencia Tributaria automatically.'
                  : 'Veri*factu exige que tu software genere una huella única (hash) para cada factura, las encadene para registros a prueba de manipulaciones y transmita cada una a la Agencia Tributaria automáticamente.'}
              </p>
              <div className="space-y-3">
                {(language === 'en'
                  ? ['Unique chained hash per invoice — tamper-evident', 'Automatic real-time transmission to AEAT', 'QR code on every invoice for AEAT verification', 'Candosa is certified under the Reglamento de Facturación']
                  : ['Hash encadenado único por factura — a prueba de manipulaciones', 'Transmisión automática en tiempo real a la AEAT', 'Código QR en cada factura para verificación de la AEAT', 'Candosa está certificado bajo el Reglamento de Facturación']
                ).map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle size={15} className="text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 sm:p-6 font-mono text-xs overflow-x-auto">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-2 text-gray-500 text-xs">Veri*factu invoice record</span>
              </div>
              <div className="space-y-2 text-gray-600 dark:text-gray-400 min-w-[260px]">
                <div><span className="text-purple-600 dark:text-purple-400">IDFactura</span>: <span className="text-green-600 dark:text-green-400">"2025-A-00001"</span></div>
                <div><span className="text-purple-600 dark:text-purple-400">Emisor NIF</span>: <span className="text-green-600 dark:text-green-400">"B12345678"</span></div>
                <div><span className="text-purple-600 dark:text-purple-400">FechaHora</span>: <span className="text-green-600 dark:text-green-400">"2025-07-01T09:30:00"</span></div>
                <div><span className="text-purple-600 dark:text-purple-400">ImporteTotal</span>: <span className="text-amber-600 dark:text-amber-400">1210.00</span></div>
                <div><span className="text-purple-600 dark:text-purple-400">CuotaIVA</span>: <span className="text-amber-600 dark:text-amber-400">210.00</span></div>
                <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
                  <span className="text-purple-600 dark:text-purple-400">Huella</span>:
                  <div className="text-green-600 dark:text-green-400 break-all mt-1 text-[10px] opacity-80">"3a7f8b2c1d4e9f6a0b5c8d2e1f4a7b3c..."</div>
                </div>
                <div>
                  <span className="text-purple-600 dark:text-purple-400">EstadoAEAT</span>:
                  <span className="ml-2 px-2 py-0.5 bg-green-500/20 text-green-600 dark:text-green-400 rounded text-[10px]">✓ ACEPTADA</span>
                </div>
              </div>
            </div>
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
                className={`relative flex flex-col p-6 sm:p-8 rounded-2xl border flex-shrink-0 w-72 sm:w-80 md:w-auto snap-start ${highlighted ? 'border-candosa-orange/40 bg-candosa-cream-light dark:bg-gray-950' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'}`}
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
                  <WhatsAppIcon size={14} />
                  {language === 'en' ? 'Get started on WhatsApp' : 'Empezar por WhatsApp'}
                </button>
              </div>
            ))}
          </div>
          <p className="md:hidden text-center text-xs text-gray-500 mt-3">
            {language === 'en' ? 'Swipe to see all plans →' : 'Desliza para ver todos los planes →'}
          </p>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-xs sm:text-sm font-semibold text-candosa-orange uppercase tracking-widest mb-3">FAQ</p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              {language === 'en' ? 'Questions about Spanish tax compliance.' : 'Preguntas sobre el cumplimiento fiscal español.'}
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map(({ q, a }) => <FaqItem key={q} q={q} a={a} />)}
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800">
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
                <WhatsAppIcon size={13} />
                WhatsApp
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
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">{heading}</h4>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link}><a href="#" className="text-xs sm:text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-6 sm:pt-8 border-t border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <p className="text-xs text-gray-600">
              © 2025 Candosa. {language === 'en' ? 'Built for Spanish businesses.' : 'Diseñado para empresas españolas.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1.5"><Building2 size={11} />{language === 'en' ? 'Registered in Spain' : 'Registrado en España'}</span>
              <span className="flex items-center gap-1.5"><Lock size={11} />{language === 'en' ? 'AEAT Certified' : 'Certificado AEAT'}</span>
              <span className="flex items-center gap-1.5"><Calendar size={11} />{language === 'en' ? '4-year retention' : 'Retención 4 años'}</span>
            </div>
          </div>
        </div>
      </footer>



    </div>
  );
};
