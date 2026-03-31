import React, { useState, useEffect, useRef } from 'react';
import { ThemeToggle } from '../components';

type Lang = 'en' | 'es';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChatMsg {
  from: 'candosa' | 'user';
  text: string;
  isStripe?: true;
}

// ─── Scripts ──────────────────────────────────────────────────────────────────

const MSGS_EN: ChatMsg[] = [
  { from: 'candosa', text: "Hi! 👋 I'm María from Candosa. I can help you register as autónomo in Spain and manage your quarterly taxes — all via WhatsApp. What type of work do you do?" },
  { from: 'user',    text: 'Hi, I do online marketing, can you help me start a business?' },
  { from: 'candosa', text: "Absolutely! Online marketing is perfect for autónomo registration 💼 What's your full name?" },
  { from: 'user',    text: 'Carlos Fernández Ruiz' },
  { from: 'candosa', text: 'Nice to meet you, Carlos! And your NIF or NIE number?' },
  { from: 'user',    text: '12345678A' },
  { from: 'candosa', isStripe: true, text: '💳 Perfect! To activate your Autónomo plan and get your business started — tap the secure payment link below. First 30 days free, no charge until trial ends.' },
  { from: 'user',    text: '✅ Done — payment completed!' },
  { from: 'candosa', text: "🎉 *Welcome to Candosa, Carlos!*\n\nYour autónomo registration is in progress. Here's what we'll handle:\n• Quarterly IVA — Modelo 303\n• Quarterly IRPF — Modelo 130\n• Veri*factu certified invoicing\n\nWe'll remind you before every deadline. ¡Bienvenido! 🇪🇸" },
];

const MSGS_ES: ChatMsg[] = [
  { from: 'candosa', text: '¡Hola! 👋 Soy María de Candosa. Puedo ayudarte a registrarte como autónomo en España y gestionar tus impuestos trimestrales — todo por WhatsApp. ¿A qué te dedicas?' },
  { from: 'user',    text: 'Hola, me dedico al marketing online, ¿me podéis ayudar a montar un negocio?' },
  { from: 'candosa', text: '¡Por supuesto! El marketing online es perfecto para el alta como autónomo 💼 ¿Cuál es tu nombre completo?' },
  { from: 'user',    text: 'Carlos Fernández Ruiz' },
  { from: 'candosa', text: '¡Encantada, Carlos! ¿Y tu número de NIF o NIE?' },
  { from: 'user',    text: '12345678A' },
  { from: 'candosa', isStripe: true, text: '💳 ¡Perfecto! Para activar tu plan Autónomo y arrancar tu negocio — pulsa el enlace de pago seguro. Los primeros 30 días son gratis, sin cargo hasta que finalice la prueba.' },
  { from: 'user',    text: '✅ ¡Listo — pago realizado!' },
  { from: 'candosa', text: '🎉 *¡Bienvenido a Candosa, Carlos!*\n\nTu alta como autónomo está en proceso. Esto es lo que gestionaremos:\n• IVA trimestral — Modelo 303\n• IRPF trimestral — Modelo 130\n• Facturación certificada Veri*factu\n\nTe avisaremos antes de cada plazo. ¡Bienvenido! 🇪🇸' },
];

// preDelay before typing starts; typingMs = 0 = user msg (no typing indicator)
// stripeHold = extra ms to show Stripe card before user "pays"
const TIMINGS = [
  { preDelay: 600,  typingMs: 2200 },                // 0 candosa intro
  { preDelay: 800,  typingMs: 0 },                   // 1 user
  { preDelay: 500,  typingMs: 1600 },                // 2 candosa
  { preDelay: 700,  typingMs: 0 },                   // 3 user
  { preDelay: 500,  typingMs: 1200 },                // 4 candosa
  { preDelay: 700,  typingMs: 0 },                   // 5 user
  { preDelay: 500,  typingMs: 1800, stripeHold: 3400 }, // 6 candosa (Stripe card)
  { preDelay: 0,    typingMs: 0 },                   // 7 user (pays)
  { preDelay: 600,  typingMs: 2400 },                // 8 candosa welcome
];

// ─── WA constants ──────────────────────────────────────────────────────────────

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
  .wao-bubble { animation: wa-bubble 0.18s ease-out both; }
  .wao-dot-1  { animation: wa-dot 1.1s ease-in-out 0s   infinite; }
  .wao-dot-2  { animation: wa-dot 1.1s ease-in-out 0.18s infinite; }
  .wao-dot-3  { animation: wa-dot 1.1s ease-in-out 0.36s infinite; }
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

export const WhatsAppOnboardingPage: React.FC = () => {
  const [language, setLanguage] = useState<Lang>('en');
  const msgs = language === 'en' ? MSGS_EN : MSGS_ES;

  const [visible, setVisible] = useState(0);
  const [typing, setTyping]   = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const done = visible >= msgs.length && !typing;

  // Reset on language change
  useEffect(() => { setVisible(0); setTyping(false); }, [language]);

  // Drive the animation
  useEffect(() => {
    if (visible >= msgs.length) return;
    const { preDelay, typingMs } = TIMINGS[visible];
    const stripeHold = (TIMINGS[visible] as { stripeHold?: number }).stripeHold ?? 0;

    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;

    if (typingMs > 0) {
      t1 = setTimeout(() => {
        setTyping(true);
        t2 = setTimeout(() => {
          setTyping(false);
          t3 = setTimeout(() => setVisible(v => v + 1), stripeHold);
        }, typingMs);
      }, preDelay);
    } else {
      t1 = setTimeout(() => setVisible(v => v + 1), preDelay);
    }
    return () => { clearTimeout(t1); clearTimeout(t2!); clearTimeout(t3!); };
  }, [visible, msgs.length]);

  // Scroll to bottom
  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [visible, typing]);

  const t = (en: string, es: string) => language === 'en' ? en : es;

  return (
    <>
      <style>{WA_STYLES}</style>
      <div className="min-h-screen bg-candosa-cream-light dark:bg-gray-950 flex flex-col items-center justify-center px-4 py-12">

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

            {/* WA nav bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px 10px', background: 'white', borderBottom: '0.5px solid #C8C7CC', flexShrink: 0 }}>
              <svg width="11" height="18" viewBox="0 0 11 18" fill="#007AFF"><path d="M9.5 1L1.5 9l8 8" stroke="#007AFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#1C1C1E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#000' }}>Candosa</div>
                <div style={{ fontSize: 10, color: '#8E8E93' }}>
                  {typing ? t('typing...', 'escribiendo...') : 'tap here for contact info'}
                </div>
              </div>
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
                {msgs.slice(0, visible).map((msg, i) => (
                  <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.isStripe ? (
                      /* ── Stripe payment card bubble ── */
                      <div className="wao-bubble bg-white shadow-sm" style={{ maxWidth: '86%', borderRadius: '2px 12px 12px 12px', overflow: 'hidden' }}>
                        <p style={{ fontSize: 13, color: '#111', lineHeight: 1.45, padding: '8px 12px 4px' }}>{msg.text}</p>
                        {/* Card */}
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
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#635BFF', color: 'white', borderRadius: 8, padding: '9px 0', fontSize: 13, fontWeight: 700 }}>
                              <svg width="11" height="13" viewBox="0 0 22 26" fill="none">
                                <rect x="1" y="11" width="20" height="15" rx="2" fill="white" opacity="0.9"/>
                                <path d="M6 11V8a5 5 0 0110 0v3" stroke="white" strokeWidth="2.2" strokeLinecap="round" opacity="0.9"/>
                                <circle cx="11" cy="19" r="2" fill="#635BFF"/>
                              </svg>
                              {t('Pay now', 'Pagar ahora')}
                            </div>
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
                    ) : (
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
                    )}
                  </div>
                ))}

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
                  <div className="flex justify-start">
                    <div className="wao-bubble bg-white rounded-2xl rounded-tl-sm shadow-sm" style={{ maxWidth: '82%', padding: '10px 12px 8px', fontSize: 13, lineHeight: 1.45 }}>
                      <p style={{ marginBottom: 10, color: '#111' }}>
                        {t('🚀 Ready to file your first invoice?', '🚀 ¿Listo para emitir tu primera factura?')}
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
