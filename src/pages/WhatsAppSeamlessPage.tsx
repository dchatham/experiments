import React, { useState, useEffect, useRef } from 'react';
import { ThemeToggle } from '../components';

type Lang = 'en' | 'es';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChatMsg {
  from: 'candosa' | 'user' | 'system';
  text: string;
  isProcessing?: boolean;      // AI analyzing bubble
  isStripe?: boolean;          // Stripe payment card
  isExpertConnected?: boolean; // handoff banner
  isFromExpert?: boolean;      // message from human expert
}

// ─── Scripts ──────────────────────────────────────────────────────────────────

const MSGS_EN: ChatMsg[] = [
  { from: 'candosa', text: "Hi! 👋 I'm Candi, the Candosa AI. I can help you register as autónomo and manage your quarterly taxes — all via WhatsApp. What type of work do you do?" },
  { from: 'user',    text: "Hi! I drive for multiple platforms — Glovo, Uber Eats, and Cabify" },
  { from: 'candosa', text: "Multi-platform transport 🚗 That's a common setup for gig drivers. What's your full name?" },
  { from: 'user',    text: "Juan García López" },
  { from: 'candosa', text: "Thanks Juan! And your NIF or NIE number?" },
  { from: 'user',    text: "87654321B" },
  { from: 'system',  text: "Analyzing your profile...", isProcessing: true },
  { from: 'candosa', isStripe: true, text: "💳 Your profile is ready! To activate your Autónomo plan and connect you with your expert — tap the secure payment link below. First 30 days free, no charge until trial ends." },
  { from: 'system',  text: "Human expert connected", isExpertConnected: true },
  { from: 'candosa', text: "Hi Juan! I've validated your info. Since you're driving for multiple clients, I'm passing your profile to an expert to ensure we select the exact transport tax code and maximize your Reduced Fee. Expect a call in 1 minute.", isFromExpert: true },
];

const MSGS_ES: ChatMsg[] = [
  { from: 'candosa', text: "¡Hola! 👋 Soy Candi, la IA de Candosa. Puedo ayudarte a darte de alta como autónomo y gestionar tus impuestos trimestrales — todo por WhatsApp. ¿A qué te dedicas?" },
  { from: 'user',    text: "Hola, conduzco para varias plataformas — Glovo, Uber Eats y Cabify" },
  { from: 'candosa', text: "Transporte multi-plataforma 🚗 Es un perfil muy habitual para conductores. ¿Cuál es tu nombre completo?" },
  { from: 'user',    text: "Juan García López" },
  { from: 'candosa', text: "¡Gracias, Juan! ¿Y tu número de NIF o NIE?" },
  { from: 'user',    text: "87654321B" },
  { from: 'system',  text: "Analizando tu perfil...", isProcessing: true },
  { from: 'candosa', isStripe: true, text: "💳 ¡Tu perfil está listo! Para activar tu plan Autónomo y conectarte con tu experto — pulsa el enlace de pago seguro. Los primeros 30 días son gratis, sin cargo hasta que finalice la prueba." },
  { from: 'system',  text: "Experto humano conectado", isExpertConnected: true },
  { from: 'candosa', text: "¡Hola Juan! He validado tus datos. Como eres conductor para varias empresas, voy a pasar tu perfil a un experto para asegurar que aplicamos el IAE de transporte exacto y maximizamos tu Cuota Reducida. Te llamamos en 1 minuto.", isFromExpert: true },
];

// preDelay = ms before action starts; typingMs = 0 means instant (user msg)
// hold = extra ms to display special system bubble before advancing
const TIMINGS = [
  { preDelay: 600,  typingMs: 2000, hold: 0 },    // 0  candosa AI intro
  { preDelay: 800,  typingMs: 0,    hold: 0 },    // 1  user: platforms
  { preDelay: 500,  typingMs: 1500, hold: 0 },    // 2  candosa: asks name
  { preDelay: 700,  typingMs: 0,    hold: 0 },    // 3  user: name
  { preDelay: 500,  typingMs: 1000, hold: 0 },    // 4  candosa: asks NIF
  { preDelay: 700,  typingMs: 0,    hold: 0 },    // 5  user: NIF
  { preDelay: 400,  typingMs: 0,    hold: 3400 }, // 6  AI Processing (hold 3.4s)
  { preDelay: 500,  typingMs: 1800, hold: 0 },    // 7  Stripe card — GATED, waits for payment
  { preDelay: 300,  typingMs: 0,    hold: 1600 }, // 8  Expert Connected (hold 1.6s)
  { preDelay: 600,  typingMs: 2400, hold: 0 },    // 9  Expert message
];

// ─── WA constants ─────────────────────────────────────────────────────────────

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
    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
    30% { transform: translateY(-5px); opacity: 1; }
  }
  @keyframes was-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes was-pulse {
    0%, 100% { opacity: 0.5; transform: scale(0.95); }
    50% { opacity: 1; transform: scale(1.05); }
  }
  @keyframes was-expert-pop {
    from { opacity: 0; transform: scale(0.8) translateY(6px); }
    to   { opacity: 1; transform: none; }
  }
  @keyframes was-header-slide {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: none; }
  }
  .wao-bubble     { animation: wa-bubble 0.18s ease-out both; }
  .wao-dot-1      { animation: wa-dot 1.1s ease-in-out 0s    infinite; }
  .wao-dot-2      { animation: wa-dot 1.1s ease-in-out 0.18s infinite; }
  .wao-dot-3      { animation: wa-dot 1.1s ease-in-out 0.36s infinite; }
  .was-spin       { animation: was-spin 1.4s linear infinite; }
  .was-pulse      { animation: was-pulse 1.6s ease-in-out infinite; }
  .was-expert-pop { animation: was-expert-pop 0.28s cubic-bezier(0.34,1.56,0.64,1) both; }
  .was-header     { animation: was-header-slide 0.25s ease-out both; }
  @keyframes was-call-in {
    from { opacity: 0; transform: translateY(-100%); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .was-call-in { animation: was-call-in 0.45s cubic-bezier(0.34,1.56,0.64,1) both; }
  .wao-chat-bg {
    background-color: ${WA_BG};
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' opacity='0.045'%3E%3Cg fill='none' stroke='%23603010' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='40' cy='40' r='14'/%3E%3Cpath d='M33 37l5 5 9-9'/%3E%3Cpath d='M120 20 q8-12 16 0 q8 12 0 22 L128 54z'/%3E%3Crect x='180' y='25' width='50' height='38' rx='8'/%3E%3Cpath d='M193 63l-12 12'/%3E%3Ccircle cx='205' cy='44' r='4'/%3E%3Ccircle cx='220' cy='44' r='4'/%3E%3Cpath d='M30 120 q0-16 18-16h50q18 0 18 16v20q0 16-18 16H58l-12 12v-12h-2q-14 0-14-16z'/%3E%3Ccircle cx='210' cy='130' r='22'/%3E%3Cpath d='M200 125 q10-8 20 0'/%3E%3Ccircle cx='204' cy='120' r='3'/%3E%3Ccircle cx='216' cy='120' r='3'/%3E%3Cpath d='M60 210 l8-14 8 14z M72 196l8 14 8-14'/%3E%3Ccircle cx='160' cy='210' r='18'/%3E%3Cpath d='M151 210 h18 M160 201 v18'/%3E%3C/g%3E%3C/svg%3E");
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function renderText(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*[^*]+\*)/g);
    return (
      <span key={i}>
        {i > 0 && <br />}
        {parts.map((part, j) =>
          part.startsWith('*') && part.endsWith('*')
            ? <strong key={j}>{part.slice(1, -1)}</strong>
            : part
        )}
      </span>
    );
  });
}

const timeFor = (i: number) => {
  const m = 40 + i;
  return `${Math.floor(m / 60) > 0 ? 11 : 10}:${String(m % 60).padStart(2, '0')}`;
};

// ─── Main page ────────────────────────────────────────────────────────────────

export const WhatsAppSeamlessPage: React.FC = () => {
  const [language, setLanguage] = useState<Lang>('en');
  const msgs = language === 'en' ? MSGS_EN : MSGS_ES;

  const [visible, setVisible] = useState(0);
  const [typing, setTyping]   = useState(false);
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [processingDone, setProcessingDone] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [showPaymentReceipt, setShowPaymentReceipt] = useState(false);
  const [showCallBanner, setShowCallBanner] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const done = visible >= msgs.length && !typing;

  // Expert mode: true after the "expert connected" banner (index 8) appears
  const expertMode = visible >= 9;

  // Reset on language change
  useEffect(() => {
    setVisible(0); setTyping(false); setProcessingDone(false);
    setPaymentDone(false); setShowPaymentReceipt(false); setShowCallBanner(false);
  }, [language]);

  // Flip "Analysed!" 1s after the processing bubble appears (visible === 7 → msgs[6] shown)
  useEffect(() => {
    if (visible !== 7) return;
    const t = setTimeout(() => setProcessingDone(true), 1000);
    return () => clearTimeout(t);
  }, [visible]);

  // Drive animation — pauses at visible=8 (Stripe card shown) until paymentDone
  useEffect(() => {
    if (visible >= msgs.length) return;
    if (visible === 8 && !paymentDone) return; // wait for user to pay

    const { preDelay, typingMs, hold } = TIMINGS[visible];

    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;

    if (typingMs > 0) {
      t1 = setTimeout(() => {
        setTyping(true);
        t2 = setTimeout(() => {
          setTyping(false);
          t3 = setTimeout(() => setVisible(v => v + 1), hold);
        }, typingMs);
      }, preDelay);
    } else {
      t1 = setTimeout(() => setVisible(v => v + 1), preDelay + hold);
    }
    return () => { clearTimeout(t1); clearTimeout(t2!); clearTimeout(t3!); };
  }, [visible, msgs.length, paymentDone]);

  // Show incoming call banner 2s after flow completes
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setShowCallBanner(true), 2000);
    return () => clearTimeout(t);
  }, [done]);

  // Scroll to bottom
  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [visible, typing]);

  const t = (en: string, es: string) => language === 'en' ? en : es;

  return (
    <>
      <style>{WA_STYLES}</style>
      <div className="min-h-screen bg-candosa-cream-light dark:bg-gray-950 flex flex-col items-center justify-center px-4 py-12">

        {/* Page title */}
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 tracking-tight">
          {t('WhatsApp Seamless Onboarding', 'Incorporación Perfecta por WhatsApp')}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {t('AI validation → human expert handoff', 'Validación por IA → traspaso a experto humano')}
        </p>

        {/* Language + theme controls */}
        <div className="flex items-center gap-2 mb-8">
          {(['en', 'es'] as Lang[]).map(l => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                language === l
                  ? 'bg-candosa-orange text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
          <ThemeToggle />
        </div>

        {/* Phone frame */}
        <div
          className="relative mx-auto flex flex-col overflow-hidden shadow-2xl"
          style={{ width: 320, height: 630, borderRadius: 42, border: '8px solid #1a1a1a', background: '#1a1a1a' }}
        >
          {/* Dynamic island */}
          <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 96, height: 26, background: '#1a1a1a', borderRadius: '0 0 18px 18px', zIndex: 30 }} />

          {/* Screen */}
          <div className="wao-chat-bg flex flex-col h-full" style={{ position: 'relative' }}>

            {/* iOS status bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, paddingBottom: 4, paddingLeft: 20, paddingRight: 20, background: 'white', flexShrink: 0 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#000' }}>9:41</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="10" viewBox="0 0 14 10" fill="#000"><rect x="0" y="6" width="2.5" height="4" rx="0.5"/><rect x="3.5" y="4" width="2.5" height="6" rx="0.5"/><rect x="7" y="2" width="2.5" height="8" rx="0.5"/><rect x="10.5" y="0" width="2.5" height="10" rx="0.5" opacity="0.4"/></svg>
                <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="#000" strokeWidth="1.3"><path d="M6.5 8.5a.5.5 0 100-1 .5.5 0 000 1z" fill="#000" stroke="none"/><path d="M3.5 6.2a4 4 0 015 0"/><path d="M1 3.8a7.5 7.5 0 0111 0"/></svg>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: 20, height: 10, border: '1px solid rgba(0,0,0,0.35)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: '92%', height: '100%', background: '#000' }} />
                  </div>
                  <div style={{ width: 2, height: 5, background: 'rgba(0,0,0,0.35)', borderRadius: '0 1px 1px 0', marginLeft: 1 }} />
                </div>
              </div>
            </div>

            {/* WA nav bar — switches between AI and Expert mode */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px 10px', background: 'white', borderBottom: '0.5px solid #C8C7CC', flexShrink: 0 }}>
              <svg width="11" height="18" viewBox="0 0 11 18" fill="#007AFF"><path d="M9.5 1L1.5 9l8 8" stroke="#007AFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>

              {/* Avatar */}
              <div style={{ width: 34, height: 34, borderRadius: '50%', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: expertMode ? '#16A34A' : '#FF4D06' }}>
                {expertMode ? (
                  /* Human silhouette */
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                  </svg>
                ) : (
                  /* AI / bot icon */
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                    <path d="M12 2a2 2 0 012 2v1h1a3 3 0 013 3v8a3 3 0 01-3 3H9a3 3 0 01-3-3V8a3 3 0 013-3h1V4a2 2 0 012-2zm-3 8a1 1 0 100 2 1 1 0 000-2zm6 0a1 1 0 100 2 1 1 0 000-2zm-3 4a3 3 0 01-2.6-1.5h5.2A3 3 0 0112 14z"/>
                  </svg>
                )}
              </div>

              {/* Name / subtitle */}
              <div className={expertMode ? 'was-header' : ''} style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#000', display: 'flex', alignItems: 'center', gap: 5 }}>
                  {expertMode ? t('María · Fiscal Expert', 'María · Experta Fiscal') : 'Candosa'}
                  <span style={{
                    fontSize: 9,
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: 10,
                    background: expertMode ? '#DCFCE7' : '#FFF3EC',
                    color: expertMode ? '#16A34A' : '#FF4D06',
                    letterSpacing: 0.3,
                  }}>
                    {expertMode ? t('HUMAN', 'HUMANO') : 'AI'}
                  </span>
                </div>
                <div style={{ fontSize: 10, color: '#8E8E93' }}>
                  {typing
                    ? t('typing...', 'escribiendo...')
                    : expertMode
                      ? t('Candosa Tax Advisor', 'Asesora Fiscal · Candosa')
                      : t('AI Assistant · Candosa', 'Asistente IA · Candosa')}
                </div>
              </div>

              {/* Action icons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#007AFF"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#007AFF"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
              </div>
            </div>

            {/* Messages */}
            <div ref={chatRef} className="flex-1 overflow-y-auto px-3 pb-2" style={{ scrollBehavior: 'smooth' }}>
              {/* Today pill */}
              <div className="flex justify-center py-3">
                <span className="bg-white text-gray-700 font-medium px-4 py-1 rounded-full shadow-sm" style={{ fontSize: 11 }}>
                  {t('Today', 'Hoy')}
                </span>
              </div>

              <div className="space-y-1.5">
                {msgs.slice(0, visible).map((msg, i) => {

                  // ── AI Processing bubble ──────────────────────────────────
                  if (msg.isProcessing) {
                    return (
                      <div key={i} className="wao-bubble flex justify-center py-2">
                        <div style={{
                          background: 'white',
                          borderRadius: 16,
                          padding: '10px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
                          maxWidth: '88%',
                          transition: 'all 0.3s ease',
                        }}>
                          {processingDone ? (
                            /* ── Analysed state ── */
                            <>
                              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                                  <path d="M1.5 5.5L5.5 9.5L12.5 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                              </div>
                              <div style={{ fontSize: 12, fontWeight: 700, color: '#16A34A' }}>
                                {t('Analysed!', '¡Analizado!')}
                              </div>
                            </>
                          ) : (
                            /* ── Analyzing state ── */
                            <>
                              <div style={{ position: 'relative', width: 28, height: 28, flexShrink: 0 }}>
                                <svg className="was-spin" width="28" height="28" viewBox="0 0 28 28" fill="none">
                                  <circle cx="14" cy="14" r="11" stroke="#E5E7EB" strokeWidth="2.5"/>
                                  <path d="M14 3 A11 11 0 0 1 25 14" stroke="#FF4D06" strokeWidth="2.5" strokeLinecap="round"/>
                                </svg>
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#FF4D06">
                                    <path d="M12 2a2 2 0 012 2v1h1a3 3 0 013 3v8a3 3 0 01-3 3H9a3 3 0 01-3-3V8a3 3 0 013-3h1V4a2 2 0 012-2zm-3 8a1 1 0 100 2 1 1 0 000-2zm6 0a1 1 0 100 2 1 1 0 000-2zm-3 4a3 3 0 01-2.6-1.5h5.2A3 3 0 0112 14z"/>
                                  </svg>
                                </div>
                              </div>
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 600, color: '#111', marginBottom: 2 }}>
                                  {msg.text}
                                </div>
                                <div style={{ display: 'flex', gap: 3 }}>
                                  <span className="wao-dot-1 inline-block rounded-full" style={{ width: 5, height: 5, background: '#FF4D06' }} />
                                  <span className="wao-dot-2 inline-block rounded-full" style={{ width: 5, height: 5, background: '#FF4D06' }} />
                                  <span className="wao-dot-3 inline-block rounded-full" style={{ width: 5, height: 5, background: '#FF4D06' }} />
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // ── Stripe payment card ───────────────────────────────────
                  if (msg.isStripe) {
                    return (
                      <div key={i} className="wao-bubble bg-white shadow-sm flex justify-start" style={{ maxWidth: '86%', borderRadius: '2px 12px 12px 12px', overflow: 'hidden' }}>
                        <div style={{ width: '100%' }}>
                          <p style={{ fontSize: 13, color: '#111', lineHeight: 1.45, padding: '8px 12px 4px' }}>{msg.text}</p>
                          <div style={{ margin: '4px 10px 6px', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' }}>
                            {/* Header */}
                            <div style={{ background: '#F8F9FB', padding: '7px 12px', borderBottom: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: 6 }}>
                              <svg width="16" height="16" viewBox="0 0 40 40" fill="none" aria-label="Stripe">
                                <rect width="40" height="40" rx="6" fill="#635BFF"/>
                                <path d="M20.1 15.3c0-1.1.9-1.5 2.4-1.5 2.1 0 4.8.6 6.9 1.7V9.7C27.2 8.6 25 8 22.5 8c-5.5 0-9.2 2.9-9.2 7.7 0 7.5 10.3 6.3 10.3 9.5 0 1.3-1.1 1.7-2.7 1.7-2.4 0-5.4-.9-7.7-2.2v5.9c2.6 1.1 5.3 1.6 7.7 1.6 5.9 0 9.9-2.9 9.9-7.8-.1-8.1-10.7-6.6-10.7-9.1z" fill="white"/>
                              </svg>
                              <span style={{ fontSize: 10, color: '#6B7280', fontWeight: 500 }}>
                                {t('Secure payment · Candosa', 'Pago seguro · Candosa')}
                              </span>
                            </div>
                            {/* Body */}
                            <div style={{ background: 'white', padding: '10px 12px 8px' }}>
                              <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 2 }}>
                                {t('Autónomo Plan', 'Plan Autónomo')}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginBottom: 5 }}>
                                <span style={{ fontSize: 22, fontWeight: 800, color: '#111', lineHeight: 1 }}>€29</span>
                                <span style={{ fontSize: 11, color: '#6B7280' }}>{t('/month', '/mes')}</span>
                              </div>
                              <div style={{ fontSize: 11, color: '#059669', marginBottom: 10 }}>
                                ✓ {t('30-day free trial, cancel anytime', 'Prueba 30 días gratis, cancela cuando quieras')}
                              </div>
                              <button
                                onClick={() => setShowPaymentSheet(true)}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', background: '#635BFF', color: 'white', borderRadius: 8, padding: '9px 0', fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer' }}
                              >
                                <svg width="11" height="13" viewBox="0 0 22 26" fill="none">
                                  <rect x="1" y="11" width="20" height="15" rx="2" fill="white" opacity="0.9"/>
                                  <path d="M6 11V8a5 5 0 0110 0v3" stroke="white" strokeWidth="2.2" strokeLinecap="round" opacity="0.9"/>
                                  <circle cx="11" cy="19" r="2" fill="#635BFF"/>
                                </svg>
                                {t('Pay now', 'Pagar ahora')}
                              </button>
                            </div>
                            {/* Footer */}
                            <div style={{ background: '#F8F9FB', padding: '4px 12px', borderTop: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                              <span style={{ fontSize: 9, color: '#9CA3AF' }}>{t('Powered by', 'Con tecnología de')}</span>
                              <svg width="30" height="12" viewBox="0 0 60 24" fill="none">
                                <text x="0" y="17" fontFamily="system-ui,sans-serif" fontSize="15" fontWeight="600" fill="#635BFF">stripe</text>
                              </svg>
                            </div>
                          </div>
                          <div style={{ fontSize: 10, color: WA_TS, textAlign: 'right', padding: '0 10px 6px' }}>{timeFor(i)}</div>
                        </div>
                      </div>
                    );
                  }

                  // ── Expert Connected banner ───────────────────────────────
                  if (msg.isExpertConnected) {
                    return (
                      <div key={i} className="was-expert-pop flex justify-center py-2">
                        <div style={{
                          background: 'linear-gradient(135deg, #F0FDF4, #DCFCE7)',
                          border: '1px solid #86EFAC',
                          borderRadius: 14,
                          padding: '8px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          boxShadow: '0 1px 4px rgba(22,163,74,0.15)',
                          maxWidth: '88%',
                        }}>
                          {/* Green check circle */}
                          <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
                              <path d="M1.5 5L5 8.5L11.5 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#15803D' }}>{msg.text}</div>
                            <div style={{ fontSize: 10, color: '#16A34A' }}>
                              {t('María · Tax Advisor', 'María · Asesora Fiscal')}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // ── Expert message (show sender name above) ───────────────
                  if (msg.isFromExpert) {
                    return (
                      <div key={i} className="flex justify-start flex-col items-start">
                        <span style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginLeft: 4, marginBottom: 2 }}>
                          {t('María · Tax Advisor', 'María · Asesora Fiscal')}
                        </span>
                        <div
                          className="wao-bubble shadow-sm rounded-2xl rounded-tl-sm bg-white"
                          style={{ maxWidth: '80%', padding: '6px 10px 4px', fontSize: 13, lineHeight: 1.45, border: '1px solid #BBF7D0' }}
                        >
                          <div style={{ color: '#111' }}>{renderText(msg.text)}</div>
                          <div className="flex items-center justify-end gap-0.5 mt-0.5">
                            <span style={{ fontSize: 10, color: WA_TS }}>{timeFor(i)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // ── Regular message ───────────────────────────────────────
                  return (
                    <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`wao-bubble shadow-sm ${msg.from === 'user' ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-tl-sm bg-white'}`}
                        style={{
                          background: msg.from === 'user' ? WA_GREEN_BUBBLE : undefined,
                          maxWidth: '80%',
                          padding: '6px 10px 4px',
                          fontSize: 13,
                          lineHeight: 1.45,
                        }}
                      >
                        <div style={{ color: '#111' }}>{renderText(msg.text)}</div>
                        <div className="flex items-center justify-end gap-0.5 mt-0.5">
                          <span style={{ fontSize: 10, color: WA_TS }}>{timeFor(i)}</span>
                          {msg.from === 'user' && (
                            <svg width="15" height="10" viewBox="0 0 16 11" fill="none">
                              <path d="M1 5.5l3.5 3.5L11 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M5 5.5l3.5 3.5L15 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* ── Payment receipt (replaces "Done — payment completed!") ── */}
                {showPaymentReceipt && visible >= 8 && (
                  <div className="wao-bubble flex justify-end">
                    <div style={{ maxWidth: '84%', borderRadius: '12px 2px 12px 12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}>
                      {/* Green header */}
                      <div style={{ background: '#16A34A', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 7 }}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <circle cx="7" cy="7" r="7" fill="white" opacity="0.25"/>
                          <path d="M3.5 7L6 9.5L10.5 4.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>
                          {t('Payment Confirmed', 'Pago Confirmado')}
                        </span>
                      </div>
                      {/* Body */}
                      <div style={{ background: '#DCF8C6', padding: '8px 12px 6px' }}>
                        <div style={{ fontSize: 11, color: '#374151', marginBottom: 6, lineHeight: 1.5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                            <span style={{ color: '#6B7280' }}>{t('Plan', 'Plan')}</span>
                            <span style={{ fontWeight: 600 }}>{t('Autónomo', 'Autónomo')}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                            <span style={{ color: '#6B7280' }}>{t('Amount', 'Importe')}</span>
                            <span style={{ fontWeight: 700, color: '#111' }}>€29.00</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                            <span style={{ color: '#6B7280' }}>{t('Card', 'Tarjeta')}</span>
                            <span>•••• 4242</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                            <span style={{ color: '#6B7280' }}>{t('Trial ends', 'Prueba hasta')}</span>
                            <span>Mar 27, 2026</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#6B7280' }}>{t('Receipt', 'Recibo')}</span>
                            <span style={{ fontFamily: 'monospace', fontSize: 10 }}>#CA-2026-0124</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-0.5 mt-1">
                          <span style={{ fontSize: 10, color: WA_TS }}>10:48</span>
                          <svg width="15" height="10" viewBox="0 0 16 11" fill="none">
                            <path d="M1 5.5l3.5 3.5L11 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M5 5.5l3.5 3.5L15 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Typing indicator */}
                {typing && (
                  <div className="flex justify-start">
                    <div className="wao-bubble bg-white rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1" style={{ padding: '10px 12px' }}>
                      <span className="wao-dot-1 inline-block rounded-full" style={{ width: 7, height: 7, background: '#8696A0' }} />
                      <span className="wao-dot-2 inline-block rounded-full" style={{ width: 7, height: 7, background: '#8696A0' }} />
                      <span className="wao-dot-3 inline-block rounded-full" style={{ width: 7, height: 7, background: '#8696A0' }} />
                    </div>
                  </div>
                )}

                {/* Done CTA */}
                {done && (
                  <div className="flex justify-start flex-col items-start">
                    <div className="was-expert-pop bg-white rounded-2xl rounded-tl-sm shadow-sm" style={{ maxWidth: '82%', padding: '10px 12px 8px', fontSize: 13, lineHeight: 1.45 }}>
                      <p style={{ marginBottom: 10, color: '#111' }}>
                        {t('📞 Our advisor will call you shortly!', '📞 ¡Nuestro asesor te llama en breve!')}
                      </p>
                      <button
                        style={{ display: 'block', width: '100%', background: '#25D366', color: 'white', textAlign: 'center', borderRadius: 8, padding: '8px 0', fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer' }}
                      >
                        {t('Open Candosa →', 'Abrir Candosa →')}
                      </button>
                      <div style={{ fontSize: 10, color: WA_TS, textAlign: 'right', marginTop: 4 }}>{timeFor(msgs.length)}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── Incoming Call Banner ─────────────────────────────────── */}
            {showCallBanner && (
              <div className="was-call-in" style={{
                position: 'absolute', top: 10, left: 10, right: 10, zIndex: 60,
                background: 'rgba(28,28,30,0.96)',
                borderRadius: 16,
                padding: '10px 12px',
                display: 'flex', alignItems: 'center', gap: 10,
                boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
              }}>
                {/* Avatar + WA badge */}
                <div style={{ position: 'relative', width: 44, height: 44, flexShrink: 0 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#4B3F6B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                    </svg>
                  </div>
                  <div style={{ position: 'absolute', bottom: -1, right: -1, width: 18, height: 18, borderRadius: '50%', background: '#25D366', border: '2px solid rgba(28,28,30,0.96)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2z"/>
                    </svg>
                  </div>
                </div>
                {/* Call info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: '#8E8E93', marginBottom: 1 }}>WhatsApp Video</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'white', letterSpacing: -0.3 }}>+34 600 79 32 62</div>
                </div>
                {/* Decline */}
                <button onClick={() => setShowCallBanner(false)} style={{ width: 38, height: 38, borderRadius: '50%', background: '#FF3B30', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                    <path d="M6.62 10.79c1.44 2.83 3.76 5.15 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.25 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" transform="rotate(135 12 12)"/>
                  </svg>
                </button>
                {/* Accept */}
                <button onClick={() => setShowCallBanner(false)} style={{ width: 38, height: 38, borderRadius: '50%', background: '#34C759', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            )}

            {/* ── Stripe Payment Sheet ────────────────────────────────── */}
            <div
              style={{
                position: 'absolute', inset: 0, zIndex: 50,
                pointerEvents: showPaymentSheet ? 'auto' : 'none',
                opacity: showPaymentSheet ? 1 : 0,
                transition: 'opacity 0.25s',
              }}
            >
              {/* Backdrop */}
              <div
                onClick={() => setShowPaymentSheet(false)}
                style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)' }}
              />
              {/* Sheet */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                background: 'white',
                borderRadius: '20px 20px 0 0',
                padding: '12px 16px 28px',
                transform: showPaymentSheet ? 'translateY(0)' : 'translateY(60px)',
                transition: 'transform 0.35s cubic-bezier(0.32,0.72,0,1)',
                boxShadow: '0 -4px 24px rgba(0,0,0,0.18)',
              }}>
                {/* Handle + close */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <button onClick={() => setShowPaymentSheet(false)} style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer', color: '#6B7280' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                  </button>
                  <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: 8, width: 36, height: 4, background: '#E5E7EB', borderRadius: 2 }} />
                  <div style={{ width: 24 }} />
                </div>

                {/* Amount */}
                <div style={{ textAlign: 'center', marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 2 }}>Candosa — {t('Autónomo Plan', 'Plan Autónomo')}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#111' }}>€29.00</div>
                </div>

                {/* G Pay */}
                <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', background: '#000', color: 'white', borderRadius: 8, padding: '11px 0', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', marginBottom: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24"><text x="0" y="17" fontFamily="Product Sans,system-ui,sans-serif" fontSize="16" fontWeight="700" fill="#4285F4">G</text></svg>
                  Pay
                </button>

                {/* Pay with Link */}
                <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', background: '#00D66B', color: 'white', borderRadius: 8, padding: '11px 0', fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer', marginBottom: 14 }}>
                  {/* Link logo */}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="10" fill="white"/><path d="M8 12h8M13 9l3 3-3 3" stroke="#00D66B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  {t('Pay with', 'Pagar con')} <strong>link</strong>
                </button>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
                  <span style={{ fontSize: 11, color: '#9CA3AF' }}>{t('Or pay using', 'O pagar con')}</span>
                  <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
                </div>

                {/* Payment options */}
                {[
                  { icon: '💳', label: t('Card', 'Tarjeta'), sub: '' },
                  { icon: '🇰', label: 'Klarna', sub: t('Pay later with Klarna', 'Pagar después con Klarna'), color: '#FFB3C7' },
                  { icon: '⟲', label: 'Afterpay', sub: t('4 interest-free payments of €7.25', '4 pagos sin intereses de €7,25'), color: '#B2F5EA' },
                  { icon: 'Ⓐ', label: 'Affirm', sub: '', color: '#E8D5FF' },
                ].map((opt, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, border: '1px solid #E5E7EB', borderRadius: 10, padding: '10px 12px', marginBottom: 8, background: 'white' }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: opt.color ?? '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                      {idx === 0 ? (
                        <svg width="16" height="12" viewBox="0 0 24 18" fill="none"><rect width="24" height="18" rx="3" fill="#1A1A1A"/><rect x="0" y="5" width="24" height="5" fill="#E5E7EB"/></svg>
                      ) : <span style={{ fontSize: 13 }}>{opt.icon}</span>}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111' }}>{opt.label}</div>
                      {opt.sub && <div style={{ fontSize: 11, color: '#6B7280' }}>{opt.sub}</div>}
                    </div>
                  </div>
                ))}

                {/* Pay button */}
                <button
                  onClick={() => {
                    setShowPaymentSheet(false);
                    setShowPaymentReceipt(true);
                    setTimeout(() => setPaymentDone(true), 1200);
                  }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', background: '#4F6EF5', color: 'white', borderRadius: 10, padding: '13px 0', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer', marginTop: 4 }}
                >
                  {t('Pay €29.00', 'Pagar €29,00')}
                  <svg width="14" height="16" viewBox="0 0 22 26" fill="none">
                    <rect x="1" y="11" width="20" height="15" rx="2" fill="white" opacity="0.85"/>
                    <path d="M6 11V8a5 5 0 0110 0v3" stroke="white" strokeWidth="2.2" strokeLinecap="round" opacity="0.85"/>
                    <circle cx="11" cy="19" r="2" fill="#4F6EF5"/>
                  </svg>
                </button>
              </div>
            </div>

            {/* Input bar */}
            <div className="flex-shrink-0 flex items-center gap-1.5 px-2 py-2" style={{ background: '#F0F2F0' }}>
              <button className="flex-shrink-0 flex items-center justify-center" style={{ width: 34, height: 34 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#8696A0"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
              </button>
              <div className="flex-1 flex items-center justify-between rounded-full px-3" style={{ background: 'white', height: 34 }}>
                <span style={{ fontSize: 12, color: '#8696A0' }}>{t('Message', 'Mensaje')}</span>
                <div className="flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#8696A0"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>
                </div>
              </div>
              <button className="flex-shrink-0 flex items-center justify-center rounded-full" style={{ width: 34, height: 34, background: '#25D366' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M12 15c1.66 0 2.99-1.34 2.99-3L15 6c0-1.66-1.34-3-3-3S9 4.34 9 6v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 15 6.7 12H5c0 3.42 2.72 6.23 6 6.72V22h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};
