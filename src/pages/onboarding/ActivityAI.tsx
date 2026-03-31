import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft, Check, Moon, Sun, Send, Sparkles, Briefcase, X, ChevronRight,
} from 'lucide-react';

// ─── Types ──────────────────────────────────────────────────────

type Language = 'en' | 'es';
type Theme = 'light' | 'dark';

interface Activity {
  code: string;
  name: string;
  nameEs: string;
  group: string;
  section: 'EMPRESARIAL' | 'PROFESIONAL' | 'ARTISTICA';
  keywords: string[];
}

interface Message {
  id: string;
  from: 'ai' | 'user';
  text: string;
  textEn?: string;
  textEs?: string;
  suggestions?: Activity[];
  selectedActivity?: Activity;
}

// ─── Activities Database ────────────────────────────────────────

const ACTIVITIES: Activity[] = [
  { code: '763', name: 'IT / Programming', nameEs: 'Informatica / Programacion', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL', keywords: ['software', 'developer', 'programmer', 'coding', 'web', 'app', 'fullstack', 'frontend', 'backend', 'devops', 'informatica', 'programacion', 'desarrollo'] },
  { code: '845', name: 'AI / Hosting / IT Services', nameEs: 'IA / Hosting / Informatica', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['ai', 'artificial intelligence', 'hosting', 'saas', 'cloud', 'server', 'ia', 'inteligencia artificial', 'nube'] },
  { code: '844', name: 'Marketing / Consulting', nameEs: 'Marketing / Consultoria', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['marketing', 'ads', 'advertising', 'digital marketing', 'seo', 'sem', 'social media', 'publicidad', 'consultoria'] },
  { code: '751', name: 'Marketing / Influencer', nameEs: 'Marketing / Influencer', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL', keywords: ['influencer', 'content creator', 'brand', 'sponsor', 'creador de contenido', 'marca'] },
  { code: '961.2', name: 'YouTube', nameEs: 'Youtube', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['youtube', 'youtuber', 'video', 'streaming', 'twitch', 'streamer'] },
  { code: '961.1', name: 'OnlyFans / Film / Production', nameEs: 'Onlyfans / Filmaker / Produccion', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['onlyfans', 'film', 'filmmaker', 'production', 'produccion', 'cine', 'pelicula'] },
  { code: '973.1', name: 'Photography / Video Editing', nameEs: 'Fotografia / Edicion videos', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['photography', 'photographer', 'video', 'editing', 'fotografia', 'fotografo', 'edicion'] },
  { code: '843.9', name: 'Consulting', nameEs: 'Consultoria', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['consulting', 'consultant', 'advisory', 'strategy', 'consultoria', 'consultor', 'asesoria', 'estrategia'] },
  { code: '849.3', name: 'Translation', nameEs: 'Traduccion', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['translation', 'translator', 'interpreter', 'language', 'traduccion', 'traductor', 'interprete', 'idiomas'] },
  { code: '826', name: 'Training / Coaching', nameEs: 'Formacion / Coaching', group: 'EDUCACION', section: 'PROFESIONAL', keywords: ['coach', 'coaching', 'training', 'teaching', 'teacher', 'tutor', 'mentor', 'formacion', 'profesor', 'educacion', 'curso', 'course'] },
  { code: '453', name: 'Amazon / E-commerce / Dropshipping', nameEs: 'Amazon / E-commerce / Dropshipping', group: 'COMERCIO', section: 'EMPRESARIAL', keywords: ['amazon', 'ecommerce', 'e-commerce', 'dropshipping', 'online store', 'shop', 'tienda online', 'venta online'] },
  { code: '613.1', name: 'Clothing Resale / E-commerce', nameEs: 'Reventa ropa / E-commerce', group: 'COMERCIO', section: 'EMPRESARIAL', keywords: ['clothing', 'fashion', 'resale', 'vintage', 'thrift', 'ropa', 'moda', 'reventa', 'vinted', 'wallapop'] },
  { code: '671.5', name: 'Restaurant', nameEs: 'Restaurante', group: 'HOSTELERIA', section: 'EMPRESARIAL', keywords: ['restaurant', 'food', 'catering', 'chef', 'kitchen', 'restaurante', 'comida', 'cocina', 'hosteleria'] },
  { code: '673.2', name: 'Cafe', nameEs: 'Cafeteria', group: 'HOSTELERIA', section: 'EMPRESARIAL', keywords: ['cafe', 'coffee', 'cafeteria', 'bar', 'coffee shop'] },
  { code: '776', name: 'Psychology', nameEs: 'Psicologia', group: 'SALUD', section: 'PROFESIONAL', keywords: ['psychology', 'psychologist', 'therapy', 'therapist', 'mental health', 'psicologia', 'psicologo', 'terapia', 'salud mental'] },
  { code: '839', name: 'Physiotherapy / Nutrition', nameEs: 'Fisioterapia / Nutricion', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL', keywords: ['physiotherapy', 'physio', 'nutrition', 'nutritionist', 'dietitian', 'fisioterapia', 'nutricion', 'nutricionista', 'dietista'] },
  { code: '501.1', name: 'Construction / Renovation', nameEs: 'Construccion / Reformas', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL', keywords: ['construction', 'renovation', 'builder', 'building', 'reformas', 'construccion', 'albañil', 'obra'] },
  { code: '722', name: 'Transport / Delivery', nameEs: 'Transporte / Reparto', group: 'TRANSPORTE', section: 'EMPRESARIAL', keywords: ['transport', 'delivery', 'driver', 'logistics', 'transporte', 'reparto', 'conductor', 'logistica', 'glovo', 'uber'] },
  { code: '849.5', name: 'Rider', nameEs: 'Rider', group: 'TRANSPORTE', section: 'EMPRESARIAL', keywords: ['rider', 'delivery', 'glovo', 'deliveroo', 'uber eats', 'reparto', 'repartidor'] },
  { code: '834', name: 'Real Estate Management', nameEs: 'Gestion inmobiliaria', group: 'INMOBILIARIO', section: 'EMPRESARIAL', keywords: ['real estate', 'property', 'inmobiliaria', 'gestion', 'inmuebles', 'pisos', 'alquiler'] },
  { code: '724', name: 'Real Estate Agent', nameEs: 'Agente inmobiliario', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL', keywords: ['real estate agent', 'property agent', 'agente inmobiliario'] },
  { code: '411', name: 'Architecture', nameEs: 'Arquitectura', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL', keywords: ['architecture', 'architect', 'design', 'arquitectura', 'arquitecto', 'diseno'] },
  { code: '432', name: 'Interior Design', nameEs: 'Decoracion interiores', group: 'OFICIOS / INDUSTRIA', section: 'PROFESIONAL', keywords: ['interior design', 'decorator', 'interiorism', 'decoracion', 'interiores', 'interiorismo'] },
  { code: '899', name: 'Sales / Closer', nameEs: 'Setter / Closer ventas', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'PROFESIONAL', keywords: ['sales', 'closer', 'setter', 'selling', 'ventas', 'vendedor', 'comercial'] },
  { code: '831.9', name: 'Trading / Broker', nameEs: 'Trading / Broker', group: 'DIGITAL / SERVICIOS PROFESIONALES', section: 'EMPRESARIAL', keywords: ['trading', 'trader', 'broker', 'stocks', 'crypto', 'forex', 'inversiones', 'bolsa'] },
  { code: '922', name: 'Cleaning', nameEs: 'Limpieza', group: 'OFICIOS / INDUSTRIA', section: 'EMPRESARIAL', keywords: ['cleaning', 'cleaner', 'janitorial', 'limpieza', 'limpiador'] },
  { code: '942.9', name: 'Aesthetics Center', nameEs: 'Centro estetica', group: 'SALUD', section: 'EMPRESARIAL', keywords: ['aesthetics', 'beauty', 'spa', 'estetica', 'belleza', 'salon'] },
  { code: '861', name: 'Illustration', nameEs: 'Ilustracion', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'PROFESIONAL', keywords: ['illustration', 'illustrator', 'drawing', 'art', 'artist', 'ilustracion', 'ilustrador', 'dibujo', 'arte', 'artista', 'graphic design', 'diseno grafico'] },
  { code: '39', name: 'DJ', nameEs: 'DJ', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'ARTISTICA', keywords: ['dj', 'music', 'disc jockey', 'musica', 'pinchar'] },
  { code: '13_arte', name: 'Acting', nameEs: 'Actuacion', group: 'ARTE / ENTRETENIMIENTO / TURISMO', section: 'ARTISTICA', keywords: ['acting', 'actor', 'actress', 'theatre', 'actuacion', 'actor', 'actriz', 'teatro'] },
];

// ─── Mock AI Logic ──────────────────────────────────────────────

function searchActivities(query: string): Activity[] {
  const q = query.toLowerCase().trim();
  if (q.length < 2) return [];

  const scored = ACTIVITIES.map(a => {
    let score = 0;
    const matchFields = [a.name, a.nameEs, a.group, ...a.keywords];
    for (const field of matchFields) {
      const f = field.toLowerCase();
      if (f === q) score += 10;
      else if (f.startsWith(q)) score += 5;
      else if (f.includes(q)) score += 3;
    }
    // Also match individual words from query
    const words = q.split(/\s+/);
    for (const word of words) {
      if (word.length < 2) continue;
      for (const field of matchFields) {
        if (field.toLowerCase().includes(word)) score += 2;
      }
    }
    return { activity: a, score };
  }).filter(s => s.score > 0);

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(s => s.activity);
}

function getAIResponse(userMessage: string, turnCount: number): { textEn: string; textEs: string; suggestions: Activity[] } {
  const suggestions = searchActivities(userMessage);

  if (suggestions.length > 0) {
    return {
      textEn: `Based on what you've told me, here are the activities that best match your work. Select the one that fits:`,
      textEs: `Segun lo que me has contado, estas son las actividades que mejor se ajustan a tu trabajo. Selecciona la que corresponda:`,
      suggestions,
    };
  }

  if (turnCount === 0) {
    return {
      textEn: `I couldn't find a direct match. Could you tell me more about what you do? For example: what service or product do you offer, and who are your clients?`,
      textEs: `No he encontrado una coincidencia directa. ¿Podrias contarme mas sobre lo que haces? Por ejemplo: ¿que servicio o producto ofreces y quienes son tus clientes?`,
      suggestions: [],
    };
  }

  return {
    textEn: `I still need a bit more detail. Try describing your main service or the industry you work in — for example: "I build websites for small businesses" or "I sell handmade jewelry online".`,
    textEs: `Necesito un poco mas de detalle. Intenta describir tu servicio principal o el sector en el que trabajas — por ejemplo: "hago paginas web para empresas" o "vendo joyas hechas a mano por internet".`,
    suggestions: [],
  };
}

// ─── Component ──────────────────────────────────────────────────

let msgId = 0;
const nextMsgId = () => String(++msgId);

export const ActivityAI: React.FC = () => {
  const [language, setLanguage] = useState<Language>('es');
  const [theme, setTheme] = useState<Theme>('light');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    return () => { document.documentElement.classList.remove('dark'); };
  }, [theme]);

  // Helper to get message text in current language
  const msgText = (msg: Message) => {
    if (msg.from === 'user') return msg.text;
    return language === 'en' ? (msg.textEn || msg.text) : (msg.textEs || msg.text);
  };

  // Send initial greeting
  useEffect(() => {
    const timer = setTimeout(() => {
      setMessages([{
        id: nextMsgId(),
        from: 'ai',
        text: '',
        textEn: "Hi! I'm here to help you find the right tax activity (IAE) for your business. Tell me — what do you do for a living? Describe your work in your own words.",
        textEs: "¡Hola! Estoy aqui para ayudarte a encontrar la actividad fiscal (IAE) correcta para tu negocio. Cuentame — ¿a que te dedicas? Describe tu trabajo con tus propias palabras.",
      }]);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg: Message = { id: nextMsgId(), from: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI thinking
    setTimeout(() => {
      const response = getAIResponse(text, turnCount);
      const aiMsg: Message = {
        id: nextMsgId(),
        from: 'ai',
        text: '',
        textEn: response.textEn,
        textEs: response.textEs,
        suggestions: response.suggestions.length > 0 ? response.suggestions : undefined,
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
      setTurnCount(prev => prev + 1);
    }, 1200 + Math.random() * 800);
  };

  const handleSelectActivity = (activity: Activity) => {
    setSelectedActivity(activity);
    const confirmMsg: Message = {
      id: nextMsgId(),
      from: 'ai',
      text: '',
      textEn: `Great choice! You've selected **${activity.name}** (IAE ${activity.code}). This is classified as a ${activity.section.toLowerCase()} activity. If this looks right, confirm below to continue.`,
      textEs: `¡Buena eleccion! Has seleccionado **${activity.nameEs}** (IAE ${activity.code}). Esta clasificada como actividad ${activity.section.toLowerCase()}. Si es correcto, confirma abajo para continuar.`,
      selectedActivity: activity,
    };
    setMessages(prev => [...prev, confirmMsg]);
  };

  const handleConfirm = () => {
    setConfirmed(true);
  };

  const handleChangeActivity = () => {
    setSelectedActivity(null);
    setConfirmed(false);
    const msg: Message = {
      id: nextMsgId(),
      from: 'ai',
      text: '',
      textEn: "No problem! Tell me more about your work and I'll suggest other options.",
      textEs: "¡Sin problema! Cuentame mas sobre tu trabajo y te sugerire otras opciones.",
    };
    setMessages(prev => [...prev, msg]);
    inputRef.current?.focus();
  };

  const progress = confirmed ? 100 : selectedActivity ? 80 : 40;

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col">
      {/* Progress bar */}
      <div className="h-[3px] bg-gray-100 dark:bg-gray-800 w-full shrink-0">
        <div
          className="h-full bg-candosa-orange transition-all duration-500 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Header */}
      <header className="h-[72px] relative flex items-center justify-between px-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0">
        <button
          onClick={() => window.history.back()}
          className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          aria-label={language === 'es' ? 'Volver' : 'Go back'}
        >
          <ArrowLeft size={20} />
        </button>

        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
          <div className="w-7 h-7 overflow-hidden shrink-0">
            <img
              src={new URL('../../images/candosa_logo_dark.svg', import.meta.url).href}
              alt=""
              className="h-7 max-w-none dark:hidden"
            />
            <img
              src={new URL('../../images/candosa_logo.svg', import.meta.url).href}
              alt=""
              className="h-7 max-w-none hidden dark:block"
            />
          </div>
          <span className="text-gray-900 dark:text-white font-semibold text-base">Candosa</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden h-8">
            <button
              onClick={() => setLanguage('es')}
              className={`px-2.5 h-full text-xs font-semibold transition-colors ${language === 'es' ? 'bg-candosa-brand text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
            >
              ES
            </button>
            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700 shrink-0" />
            <button
              onClick={() => setLanguage('en')}
              className={`px-2.5 h-full text-xs font-semibold transition-colors ${language === 'en' ? 'bg-candosa-brand text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
            >
              EN
            </button>
          </div>
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </header>

      {/* Main — Chat Area */}
      <main className="flex-1 flex flex-col items-center overflow-hidden">
        <div className="w-full max-w-[800px] flex flex-col flex-1 overflow-hidden">
          {/* Title area */}
          <div className="px-6 pt-8 pb-4 shrink-0">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-candosa-brand/10 dark:bg-candosa-brand/20 flex items-center justify-center">
                <Sparkles size={20} className="text-candosa-brand dark:text-white" />
              </div>
              <div>
                <h1 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
                  {language === 'en' ? 'Activity finder' : 'Buscador de actividad'}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {language === 'en'
                    ? 'Describe what you do and I\'ll find the right IAE code for you'
                    : 'Describe lo que haces y te encontrare el codigo IAE correcto'}
                </p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-4">
            {messages.map(msg => (
              <React.Fragment key={msg.id}>
                {msg.from === 'ai' ? (
                  <div className="flex gap-3 max-w-[600px]">
                    <div className="w-8 h-8 rounded-full bg-candosa-brand/10 dark:bg-candosa-brand/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles size={14} className="text-candosa-brand dark:text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl rounded-tl-md px-4 py-3">
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                          {msgText(msg).replace(/\*\*(.*?)\*\*/g, '$1')}
                        </p>
                      </div>

                      {/* Activity suggestions */}
                      {msg.suggestions && msg.suggestions.length > 0 && !selectedActivity && (
                        <div className="mt-3 space-y-2">
                          {msg.suggestions.map(activity => (
                            <button
                              key={activity.code}
                              onClick={() => handleSelectActivity(activity)}
                              className="w-full text-left p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-candosa-brand dark:hover:border-candosa-brand hover:shadow-sm transition-all group"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <Briefcase size={14} className="text-gray-400 dark:text-gray-500 shrink-0" />
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                      {language === 'en' ? activity.name : activity.nameEs}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-1.5">
                                    <span className="text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                                      IAE {activity.code}
                                    </span>
                                    <span className="text-xs px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600">
                                      {activity.section}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">{activity.group}</p>
                                </div>
                                <ChevronRight size={16} className="text-gray-300 dark:text-gray-600 group-hover:text-candosa-brand transition-colors mt-0.5 shrink-0" />
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Selected activity confirmation */}
                      {msg.selectedActivity && (
                        <div className="mt-3">
                          <div className="p-4 bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-xl">
                            <div className="flex items-center gap-2 mb-2">
                              <Check size={16} className="text-success-600 dark:text-success-400" />
                              <span className="text-sm font-semibold text-success-700 dark:text-success-300">
                                {language === 'en' ? 'Selected activity' : 'Actividad seleccionada'}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {language === 'en' ? msg.selectedActivity.name : msg.selectedActivity.nameEs}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs px-2 py-0.5 rounded-full border bg-white/60 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600">
                                IAE {msg.selectedActivity.code}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded-full border bg-white/60 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600">
                                {msg.selectedActivity.section}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <div className="max-w-[400px] bg-candosa-brand dark:bg-white text-white dark:text-gray-900 rounded-2xl rounded-tr-md px-4 py-3">
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-3 max-w-[600px]">
                <div className="w-8 h-8 rounded-full bg-candosa-brand/10 dark:bg-candosa-brand/20 flex items-center justify-center shrink-0">
                  <Sparkles size={14} className="text-candosa-brand dark:text-white" />
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl rounded-tl-md px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce [animation-delay:0ms]" />
                    <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce [animation-delay:150ms]" />
                    <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input or confirmation area */}
          <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0">
            {confirmed ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 rounded-full bg-success-50 dark:bg-success-900/30 flex items-center justify-center mx-auto mb-3">
                  <Check size={24} className="text-success-600 dark:text-success-400" />
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {language === 'en' ? 'Activity confirmed!' : '¡Actividad confirmada!'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {language === 'en'
                    ? `${selectedActivity?.name} (IAE ${selectedActivity?.code}) has been saved to your profile.`
                    : `${selectedActivity?.nameEs} (IAE ${selectedActivity?.code}) se ha guardado en tu perfil.`}
                </p>
              </div>
            ) : selectedActivity ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleChangeActivity}
                  className="flex-1 h-11 flex items-center justify-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  {language === 'en' ? 'Change activity' : 'Cambiar actividad'}
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 h-11 flex items-center justify-center gap-2 text-sm font-semibold bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 rounded-lg transition-colors"
                >
                  <Check size={16} />
                  {language === 'en' ? 'Confirm & continue' : 'Confirmar y continuar'}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
                  placeholder={language === 'en' ? 'Describe what you do...' : 'Describe lo que haces...'}
                  disabled={isTyping}
                  className="flex-1 h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent disabled:opacity-50 transition-shadow"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="w-11 h-11 flex items-center justify-center rounded-lg bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 transition-colors disabled:opacity-30 shrink-0"
                >
                  <Send size={16} />
                </button>
              </div>
            )}

            {/* Quick suggestion chips (only on first turn) */}
            {messages.length <= 1 && !selectedActivity && !isTyping && (
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  { en: 'I build websites', es: 'Hago paginas web' },
                  { en: 'I sell on Amazon', es: 'Vendo en Amazon' },
                  { en: 'I\'m a photographer', es: 'Soy fotografo' },
                  { en: 'I do food delivery', es: 'Hago reparto de comida' },
                  { en: 'I\'m a psychologist', es: 'Soy psicologo' },
                ].map((chip, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(language === 'en' ? chip.en : chip.es); }}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:border-candosa-brand hover:text-candosa-brand dark:hover:text-white dark:hover:border-candosa-brand transition-colors"
                  >
                    {language === 'en' ? chip.en : chip.es}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
