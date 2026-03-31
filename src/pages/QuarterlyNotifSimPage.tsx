import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, RotateCcw, Mic } from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

type Lang = 'en' | 'es';
type PhaseNum = 1 | 2 | 3 | 4 | 5;

// ─── Data Types ────────────────────────────────────────────────────────────────

interface Cta {
  en: string;
  es: string;
  href: string;
}

interface Msg {
  id: string;
  phase: PhaseNum;
  from: 'candosa' | 'user';
  time: string;
  dateLabel?: { en: string; es: string };
  text?: { en: string; es: string };
  isFile?: true;
  fileName?: string;
  fileSize?: string;
  // Batch upload support
  isBatch?: true;
  batchCount?: number;
  batchNames?: string[];
  batchSucceeded?: number;
  batchPartial?: number;
  batchFailed?: number;
  // Animated progress bar bubble
  isProgress?: true;
  progressTotal?: number;
  // Gestor (human expert) message
  isGestor?: true;
  ctas?: Cta[];
}

// ─── Message Script ─────────────────────────────────────────────────────────────

const ALL_MSGS: Msg[] = [
  // ── Phase 1: Kick-off (Jul 1) ────────────────────────────────────────────────
  {
    id: 'p1-open', phase: 1, from: 'candosa', time: '9:00',
    dateLabel: { en: 'July 1, 2026', es: '1 julio 2026' },
    text: {
      en: '👋 *Hi Juan!* Q2 filing is now open. You can send me your invoices from April to June. Deadline is the 15th.',
      es: '👋 *¡Hola Juan!* Arrancamos el trimestre. Ya puedes enviarme tus facturas de abril a junio. Tienes hasta el día 15.',
    },
  },
  {
    id: 'p1-user', phase: 1, from: 'user', time: '9:04',
    text: {
      en: 'Great! I\'ll send them over shortly.',
      es: '¡Perfecto! Te las mando en un rato.',
    },
  },

  // ── Phase 2: Active Submission — ZIP → AI quality check (Jul 3) ──────────────
  {
    id: 'p2-zip', phase: 2, from: 'user', time: '11:18',
    dateLabel: { en: 'July 3, 2026', es: '3 julio 2026' },
    isFile: true,
    fileName: 'Facturas_Q2.zip',
    fileSize: '18.4 MB',
  },
  {
    id: 'p2-ack', phase: 2, from: 'candosa', time: '11:19',
    text: {
      en: '📦 Got it! Unpacking *25 documents*... Running quality checks. Give me a moment ⏱️',
      es: '📦 ¡Recibido! Descomprimiendo *25 documentos*... Pasando control de calidad. Dame un segundo ⏱️',
    },
  },
  {
    id: 'p2-progress', phase: 2, from: 'candosa', time: '11:20',
    isProgress: true,
    progressTotal: 25,
  },
  {
    id: 'p2-results', phase: 2, from: 'candosa', time: '11:23',
    text: {
      en: 'Done. ✅ *21 docs passed.* ⚠️ *3 are blurry* and ❌ *1 is corrupted.* Can you re-send those?',
      es: 'Hecho. ✅ *21 documentos perfectos.* ⚠️ *3 se ven borrosos* y ❌ *1 está dañado.* ¿Me los reenvías?',
    },
  },

  // ── Phase 3: Expert Clarification (Jul 5) ────────────────────────────────────
  {
    id: 'p3-gestor-q', phase: 3, from: 'candosa', time: '10:15',
    isGestor: true,
    dateLabel: { en: 'July 5, 2026', es: '5 julio 2026' },
    isFile: true,
    fileName: 'Factura-Pirelli-Abril.pdf',
    fileSize: '32 KB',
    text: {
      en: 'Juan, I see a €400 repair invoice. Was this for your work vehicle?',
      es: 'Juan, he visto una factura de 400€ en reparaciones. ¿Es de la furgoneta de la actividad?',
    },
  },
  {
    id: 'p3-user', phase: 3, from: 'user', time: '10:22',
    text: {
      en: 'Yes, new tires for the main truck.',
      es: 'Sí, es el cambio de neumáticos del camión principal.',
    },
  },
  {
    id: 'p3-gestor-a', phase: 3, from: 'candosa', time: '10:24',
    isGestor: true,
    text: {
      en: 'Perfect, I\'ll include it for a *100% VAT deduction.*',
      es: 'Perfecto, la incluyo para deducir el *IVA al 100%.*',
    },
  },

  // ── Phase 4: Deadline Pressure (Jul 10) ─────────────────────────────────────
  {
    id: 'p4-reminder', phase: 4, from: 'candosa', time: '10:00',
    dateLabel: { en: 'July 10, 2026', es: '10 julio 2026' },
    text: {
      en: '⏳ *Heads up, Juan!* 5 days left until the deadline. I just need those *4 corrected files* to wrap everything up.',
      es: '⏳ *¡Ojo, Juan!* Quedan 5 días para cerrar el trimestre. Solo me faltan los *4 archivos que fallaron* para dejarlo todo listo.',
    },
  },
  {
    id: 'p4-user-reply', phase: 4, from: 'user', time: '10:12',
    text: {
      en: 'Right! Here they are.',
      es: '¡Cierto! Aquí los tienes.',
    },
  },
  {
    id: 'p4-photos', phase: 4, from: 'user', time: '10:13',
    isBatch: true,
    batchCount: 4,
    batchNames: [
      'Factura_GSW_Abril_v2.pdf',
      'Recibo_Repsol_HD.pdf',
      'Extracto_BBVA_completo.pdf',
      'Contrato_firmado.pdf',
    ],
  },

  // ── Phase 5: Closing the Quarter (Jul 15) ────────────────────────────────────
  {
    id: 'p5-user', phase: 5, from: 'user', time: '14:30',
    dateLabel: { en: 'July 15, 2026', es: '15 julio 2026' },
    text: {
      en: 'That\'s it, I\'m done for this quarter.',
      es: 'Listo, no tengo nada más por este trimestre.',
    },
  },
  {
    id: 'p5-close', phase: 5, from: 'candosa', time: '14:31',
    text: {
      en: '✅ Got it! Closing your submission. Your tax draft will be ready tomorrow. Good job!',
      es: '✅ ¡Entendido! Cierro tu envío. Tu borrador de impuestos estará listo mañana. ¡Buen trabajo!',
    },
  },
  {
    id: 'p5-vat-ready', phase: 5, from: 'candosa', time: '14:33',
    text: {
      en: '💳 Hi Juan, your VAT is ready. You will have to pay *€300*.',
      es: '💳 Hola Juan, tu IVA ya está listo. Tendrás que pagar *300 €*.',
    },
  },
  {
    id: 'p5-ok', phase: 5, from: 'user', time: '14:35',
    text: {
      en: 'OK 👍',
      es: 'OK 👍',
    },
  },
  {
    id: 'p5-bye', phase: 5, from: 'candosa', time: '14:35',
    text: {
      en: '🙌 We will see you next quarter!',
      es: '🙌 ¡Hasta el próximo trimestre!',
    },
  },

];

// ─── Phase Meta ─────────────────────────────────────────────────────────────────

const PHASES = [
  {
    num: 1 as PhaseNum,
    emoji: '🚀',
    labelEn: 'The Kick-off',
    labelEs: 'El Arranque',
    timingEn: 'Day 1 of filing window (Jul 1)',
    timingEs: 'Día 1 de la ventana (1 jul)',
    descEn: 'AI opens the quarter — Juan confirms he\'ll send docs',
    descEs: 'La IA abre el trimestre — Juan confirma que enviará los docs',
  },
  {
    num: 2 as PhaseNum,
    emoji: '📦',
    labelEn: 'Active Submission',
    labelEs: 'Envío Activo',
    timingEn: 'ZIP upload + AI quality check (Jul 3)',
    timingEs: 'Envío ZIP + control de calidad IA (3 jul)',
    descEn: 'ZIP received → AI unpacks → 4 docs fail → re-upload requested',
    descEs: 'ZIP recibido → IA descomprime → 4 docs fallan → pide reenvío',
  },
  {
    num: 3 as PhaseNum,
    emoji: '🧑‍💼',
    labelEn: 'Expert Clarification',
    labelEs: 'Aclaración del Experto',
    timingEn: 'Gestor review (Jul 5)',
    timingEs: 'Revisión del gestor (5 jul)',
    descEn: 'Gestor flags a €400 repair — Juan confirms it\'s the work truck',
    descEs: 'El gestor detecta una factura de 400€ — Juan confirma que es el camión',
  },
  {
    num: 4 as PhaseNum,
    emoji: '⏳',
    labelEn: 'Deadline Pressure',
    labelEs: 'Presión del Plazo',
    timingEn: '5 days before deadline (Jul 10)',
    timingEs: '5 días antes del plazo (10 jul)',
    descEn: 'AI reminds Juan — he sends the 4 corrected files',
    descEs: 'La IA recuerda a Juan — envía los 4 archivos corregidos',
  },
  {
    num: 5 as PhaseNum,
    emoji: '✅',
    labelEn: 'Closing the Quarter',
    labelEs: 'Cierre del Trimestre',
    timingEn: 'Juan wraps up (Jul 15)',
    timingEs: 'Juan cierra el envío (15 jul)',
    descEn: 'Juan signals he\'s done — AI confirms and schedules the draft',
    descEs: 'Juan indica que ha terminado — la IA confirma y prepara el borrador',
  },
];

// ─── WA Design Constants (canonical — matches LandingPage.tsx) ────────────────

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
  @keyframes typing-bounce {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
    30% { transform: translateY(-4px); opacity: 1; }
  }
  .wa-bubble { animation: wa-bubble 0.18s ease-out both; }
  .wa-dot-1  { animation: wa-dot 1.1s ease-in-out 0s   infinite; }
  .wa-dot-2  { animation: wa-dot 1.1s ease-in-out 0.18s infinite; }
  .wa-dot-3  { animation: wa-dot 1.1s ease-in-out 0.36s infinite; }
  @keyframes wa-progress { from { width: 0%; } to { width: 100%; } }
  @keyframes wa-progress-text { 0% { content: '0'; } 25% { content: '6'; } 50% { content: '13'; } 75% { content: '19'; } 100% { content: '25'; } }
  .wa-progress-bar { animation: wa-progress 4.2s cubic-bezier(0.4,0,0.2,1) forwards; }
  .wa-notif-bg {
    background-color: ${WA_BG};
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' opacity='0.045'%3E%3Cg fill='none' stroke='%23603010' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='40' cy='40' r='14'/%3E%3Cpath d='M33 37l5 5 9-9'/%3E%3Cpath d='M120 20 q8-12 16 0 q8 12 0 22 L128 54z'/%3E%3Crect x='180' y='25' width='50' height='38' rx='8'/%3E%3Cpath d='M193 63l-12 12'/%3E%3Ccircle cx='205' cy='44' r='4'/%3E%3Ccircle cx='220' cy='44' r='4'/%3E%3Cpath d='M30 120 q0-16 18-16h50q18 0 18 16v20q0 16-18 16H58l-12 12v-12h-2q-14 0-14-16z'/%3E%3Ccircle cx='210' cy='130' r='22'/%3E%3Cpath d='M200 125 q10-8 20 0'/%3E%3Ccircle cx='204' cy='120' r='3'/%3E%3Ccircle cx='216' cy='120' r='3'/%3E%3Cpath d='M60 210 l8-14 8 14z M72 196l8 14 8-14'/%3E%3Ccircle cx='160' cy='210' r='18'/%3E%3Cpath d='M151 210 h18 M160 201 v18'/%3E%3C/g%3E%3C/svg%3E");
  }
`;

// ─── Helpers ────────────────────────────────────────────────────────────────────

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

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

// ─── WA Bubble ──────────────────────────────────────────────────────────────────

const WaBubble: React.FC<{
  msg: Msg;
  lang: Lang;
  onCtaClick: (href: string) => void;
}> = ({ msg, lang, onCtaClick }) => {
  const isUser = msg.from === 'user';
  const [docCount, setDocCount] = useState(0);
  const total = msg.progressTotal ?? 25;

  // Animate doc counter when this is a progress bubble
  useEffect(() => {
    if (!msg.isProgress) return;
    let frame = 0;
    const duration = 4200; // ms — matches wa-progress-bar animation
    const fps = 24;
    const steps = Math.round(duration / (1000 / fps));
    const id = setInterval(() => {
      frame++;
      setDocCount(Math.min(total, Math.round((frame / steps) * total)));
      if (frame >= steps) clearInterval(id);
    }, 1000 / fps);
    return () => clearInterval(id);
  }, [msg.isProgress, total]);

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-1`}>
      {msg.isGestor && (
        <span style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginLeft: 4, marginBottom: 2 }}>
          {lang === 'es' ? 'María · Gestora Fiscal' : 'María · Tax Expert'}
        </span>
      )}
      <div
        className="wa-bubble"
        style={{
          maxWidth: '82%',
          background: isUser ? WA_GREEN_BUBBLE : msg.isGestor ? '#F0FDF4' : '#ffffff',
          borderRadius: isUser ? '12px 2px 12px 12px' : '2px 12px 12px 12px',
          boxShadow: msg.isGestor ? '0 1px 2px rgba(22,163,74,0.15)' : '0 1px 2px rgba(0,0,0,0.13)',
          border: msg.isGestor ? '1px solid #BBF7D0' : undefined,
          overflow: 'hidden',
        }}
      >
        {/* Batch upload summary */}
        {msg.isBatch && (
          <div style={{ padding: '10px 12px', background: '#f0f2f5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#128C7E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ color: 'white', fontSize: 16 }}>📦</span>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#111' }}>
                  {lang === 'es' ? `${msg.batchCount} documentos` : `${msg.batchCount} documents`}
                </div>
                <div style={{ fontSize: 11, color: '#777' }}>
                  {lang === 'es' ? 'Envío por lotes' : 'Batch upload'}
                </div>
              </div>
            </div>
            {msg.batchNames && msg.batchNames.length > 0 && (
              <div style={{ fontSize: 11, color: '#555', lineHeight: 1.6 }}>
                {msg.batchNames.slice(0, 3).map((name, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>📄</span> {name}
                  </div>
                ))}
                {(msg.batchCount ?? 0) > 3 && (
                  <div style={{ color: '#888', fontStyle: 'italic' }}>
                    {lang === 'es' ? `+${(msg.batchCount ?? 0) - 3} más` : `+${(msg.batchCount ?? 0) - 3} more`}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Animated unpack progress bar */}
        {msg.isProgress && (
          <div style={{ padding: '12px 14px 10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 22 }}>📦</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#111', lineHeight: 1.3 }}>
                  {lang === 'es' ? 'Descomprimiendo documentos' : 'Unpacking documents'}
                </div>
                <div style={{ fontSize: 11, color: '#666', marginTop: 1 }}>
                  {lang === 'es' ? 'Control de calidad IA en curso...' : 'AI quality check in progress...'}
                </div>
              </div>
            </div>
            {/* Progress track */}
            <div style={{ background: '#e0e0e0', borderRadius: 99, height: 7, overflow: 'hidden', marginBottom: 6 }}>
              <div
                className="wa-progress-bar"
                style={{ height: '100%', background: 'linear-gradient(90deg, #25D366, #128C7E)', borderRadius: 99, width: 0 }}
              />
            </div>
            {/* Counter + label */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: '#555', fontVariantNumeric: 'tabular-nums' }}>
                {lang === 'es'
                  ? `${docCount} / ${total} archivos procesados`
                  : `${docCount} / ${total} files processed`}
              </span>
              <span style={{ fontSize: 11, color: '#128C7E', fontWeight: 600 }}>🤖</span>
            </div>
          </div>
        )}

        {/* File attachment */}
        {msg.isFile && (
          <div style={{ overflow: 'hidden' }}>
            {/* ── Document thumbnail preview (PDF only, not ZIP) ── */}
            {msg.fileName && !msg.fileName.toLowerCase().endsWith('.zip') && (
            <div style={{ background: 'white', padding: '9px 10px 7px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 }}>
                {/* Left: sender block */}
                <div>
                  <div style={{ fontSize: 6.5, fontWeight: 700, color: '#111', marginBottom: 2 }}>Documento emitido por:</div>
                  <div style={{ fontSize: 6, color: '#333', lineHeight: 1.6 }}>
                    Pirelli Tires<br />
                    NIF: B12345678P<br />
                    Av. Diagonal 540<br />
                    08036 Barcelona
                  </div>
                </div>
                {/* Right: invoice header */}
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 8, fontWeight: 800, color: '#111', marginBottom: 4 }}>Factura</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginBottom: 2, justifyContent: 'flex-end' }}>
                    <div style={{ background: '#1565C0', color: 'white', fontSize: 5.5, fontWeight: 700, padding: '1.5px 4px', borderRadius: 2 }}>Número</div>
                    <span style={{ fontSize: 6, color: '#333' }}>C00000029</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, justifyContent: 'flex-end' }}>
                    <div style={{ background: '#1565C0', color: 'white', fontSize: 5.5, fontWeight: 700, padding: '1.5px 4px', borderRadius: 2 }}>Fecha</div>
                    <span style={{ fontSize: 6, color: '#333' }}>07-06-2024</span>
                  </div>
                </div>
              </div>
              {/* Recipient block */}
              <div style={{ background: '#f2f2f2', borderRadius: 2, padding: '3px 5px', marginBottom: 5 }}>
                <div style={{ fontSize: 6, color: '#555', lineHeight: 1.55 }}>
                  Nuclio digital school SL<br />B67304717<br />Pz. Pau Vila 1, Esc. A-2<br />08039 Barcelona
                </div>
              </div>
              {/* Table header bar */}
              <div style={{ background: '#1565C0', borderRadius: 2, height: 8, display: 'flex', alignItems: 'center', paddingLeft: 4, gap: 16 }}>
                <span style={{ fontSize: 5, color: 'white', fontWeight: 700 }}>Concepto</span>
                <span style={{ marginLeft: 'auto', fontSize: 5, color: 'white', fontWeight: 700, paddingRight: 4 }}>Cantidad&nbsp;&nbsp;Precio&nbsp;&nbsp;Total</span>
              </div>
            </div>
            )}

            {/* ── File card ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px 4px' }}>
              {/* Large PDF icon */}
              <div style={{
                width: 42, height: 52,
                background: '#e53935',
                borderRadius: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                position: 'relative',
                overflow: 'hidden',
              }}>
                {/* Folded corner */}
                <div style={{ position: 'absolute', top: 0, right: 0, width: 0, height: 0, borderLeft: '12px solid transparent', borderTop: '12px solid rgba(0,0,0,0.18)' }} />
                <span style={{ color: 'white', fontSize: 10, fontWeight: 900, letterSpacing: -0.5 }}>PDF</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#111', lineHeight: 1.3, wordBreak: 'break-word', margin: '0 0 3px' }}>
                  {msg.fileName}
                </p>
                <p style={{ fontSize: 11, color: '#777', margin: 0 }}>
                  {msg.fileSize} · pdf/zip
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Text content */}
        {msg.text && (
          <p style={{ fontSize: 13.5, color: '#111', lineHeight: 1.45, padding: '8px 12px 4px', whiteSpace: 'pre-line' }}>
            {renderText(lang === 'es' ? msg.text.es : msg.text.en)}
          </p>
        )}

        {/* CTA buttons */}
        {msg.ctas && msg.ctas.length > 0 && (
          <div style={{ borderTop: '1px solid #e8e8e8', marginTop: 4 }}>
            {msg.ctas.map((cta, i) => (
              <button
                key={i}
                onClick={() => onCtaClick(cta.href)}
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '9px 12px',
                  textAlign: 'center',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#128C7E',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: i < (msg.ctas?.length ?? 0) - 1 ? '1px solid #e8e8e8' : 'none',
                  cursor: 'pointer',
                }}
              >
                {lang === 'es' ? cta.es : cta.en}
              </button>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <div style={{ textAlign: 'right', padding: '2px 10px 6px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 10, color: WA_TS }}>{msg.time}</span>
          {isUser && (
            <svg width="15" height="10" viewBox="0 0 16 11" fill="none">
              <path d="M1 5.5l3.5 3.5L11 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5 5.5l3.5 3.5L15 2" stroke={WA_TICK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Typing Indicator ────────────────────────────────────────────────────────────

const TypingIndicator: React.FC = () => (
  <div className="flex justify-start mb-2">
    <div style={{
      background: '#ffffff',
      borderRadius: '2px 12px 12px 12px',
      padding: '10px 14px',
      boxShadow: '0 1px 2px rgba(0,0,0,0.13)',
      display: 'flex',
      alignItems: 'center',
      gap: 4,
    }}>
      {[1, 2, 3].map(i => (
        <div
          key={i}
          className={`wa-dot-${i}`}
          style={{ width: 7, height: 7, borderRadius: '50%', background: '#8696A0' }}
        />
      ))}
    </div>
  </div>
);

// ─── Date Separator ──────────────────────────────────────────────────────────────

const DateSep: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '12px 0 8px' }}>
    <span style={{
      background: 'white',
      borderRadius: 99,
      padding: '3px 12px',
      fontSize: 11,
      fontWeight: 500,
      color: '#54656F',
      boxShadow: '0 1px 1px rgba(0,0,0,0.08)',
    }}>
      {label}
    </span>
  </div>
);

// ─── Main Page ───────────────────────────────────────────────────────────────────

export const QuarterlyNotifSimPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [lang, setLang] = useState<Lang>('en');
  const t = (en: string, es: string) => lang === 'es' ? es : en;

  const [visibleMsgs, setVisibleMsgs] = useState<(Msg & { showDate?: boolean })[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [completedPhases, setCompletedPhases] = useState<Set<PhaseNum>>(new Set());
  const chatRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = WA_STYLES;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  // Scroll to bottom when new messages appear
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [visibleMsgs, isTyping]);

  const playPhase = useCallback(async (
    phaseNum: PhaseNum,
    uploadedFiles?: { names: string[]; bytes: number[] },
  ) => {
    if (playingRef.current) return;
    playingRef.current = true;
    setIsPlaying(true);

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    // For phase 3 with real uploaded files, generate dynamic messages
    if (phaseNum === 3 && uploadedFiles && uploadedFiles.names.length > 0) {
      const { names, bytes } = uploadedFiles;
      const count = names.length;
      const isBatch = count > 1;

      // Simulated AI results — for batches >4 files, some will "fail"
      const failCount = count > 4 ? Math.max(1, Math.floor(count * 0.12)) : 0;
      const partialCount = count > 8 ? Math.floor(count * 0.08) : 0;
      const succeededCount = count - failCount - partialCount;
      const totalBytes = bytes.reduce((a, b) => a + b, 0);
      const sizeStr = totalBytes < 1024 * 1024
        ? `${Math.round(totalBytes / 1024)} KB`
        : `${(totalBytes / (1024 * 1024)).toFixed(1)} MB`;

      // Pick last N filenames as the "failed" ones — makes it feel real
      const failureReasons   = ['blurry scan', 'image too dark', 'last page cut off', 'file corrupted'];
      const failureReasonsEs = ['escaneo borroso', 'imagen muy oscura', 'última página cortada', 'archivo corrupto'];
      const failedFiles = names.slice(-failCount).map((name, i) => ({
        name,
        icon: i === failCount - 1 ? '❌' : '📄',
        reason: failureReasons[i % failureReasons.length],
        reasonEs: failureReasonsEs[i % failureReasonsEs.length],
      }));

      // 1. User sends file/batch bubble
      await sleep(400);
      const userMsg: Msg = isBatch
        ? {
            id: `p3-user-${Date.now()}`, phase: 3, from: 'user', time: timeStr,
            dateLabel: { en: 'Just now', es: 'Ahora mismo' },
            isBatch: true, batchCount: count, batchNames: names,
          }
        : {
            id: `p3-user-${Date.now()}`, phase: 3, from: 'user', time: timeStr,
            dateLabel: { en: 'Just now', es: 'Ahora mismo' },
            isFile: true, fileName: names[0], fileSize: sizeStr,
          };
      setVisibleMsgs(prev => [...prev, { ...userMsg, showDate: true }]);
      await sleep(600);

      // 2. Candosa: ack + unpack message
      setIsTyping(true);
      await sleep(1000 + Math.random() * 300);
      setIsTyping(false);
      await sleep(80);

      const ackText = isBatch
        ? {
            en: `📥 Got it! Unpacking *${count} documents* (${sizeStr}) — running AI quality checks on every file. Results in a few minutes 🤖`,
            es: `📥 ¡Recibido! Descomprimiendo *${count} documentos* (${sizeStr}) y pasando controles de calidad de IA. Resultados en unos minutos 🤖`,
          }
        : {
            en: `📥 Got *${names[0]}* (${sizeStr}). Running AI quality check... 🤖`,
            es: `📥 Recibí *${names[0]}* (${sizeStr}). Pasando control de calidad de IA... 🤖`,
          };
      setVisibleMsgs(prev => [...prev, {
        id: `p3-ack-${Date.now()}`, phase: 3, from: 'candosa', time: timeStr, text: ackText, showDate: false,
      }]);
      await sleep(2000);

      // 3. Progress bubble (batch only — single files skip straight to results)
      if (isBatch) {
        setIsTyping(true);
        await sleep(500);
        setIsTyping(false);
        await sleep(80);
        setVisibleMsgs(prev => [...prev, {
          id: `p3-prog-${Date.now()}`, phase: 3, from: 'candosa', time: timeStr,
          isProgress: true, progressTotal: count, showDate: false,
        }]);
        await sleep(4800); // let animation complete
      }

      // 4. Quality check results
      setIsTyping(true);
      await sleep(1200 + Math.random() * 500);
      setIsTyping(false);
      await sleep(80);

      let resultsText: { en: string; es: string };
      let resultsCtas: Cta[];

      if (isBatch && failCount > 0) {
        // Some files failed — list them and ask for re-upload
        const failListEn = failedFiles.map(f => `${f.icon} ${f.name} — ${f.reason}`).join('\n');
        const failListEs = failedFiles.map(f => `${f.icon} ${f.name} — ${f.reasonEs}`).join('\n');
        resultsText = {
          en: `📊 *Quality check complete — ${count} docs reviewed*\n\n✅ *${succeededCount} passed* — data extracted successfully${partialCount > 0 ? `\n⚠️ *${partialCount} low quality* — partially readable` : ''}\n❌ *${failCount} failed* — could not be read\n\n*Please re-send ${failCount === 1 ? 'this file' : `these ${failCount} files`}:*\n${failListEn}`,
          es: `📊 *Control de calidad completo — ${count} docs revisados*\n\n✅ *${succeededCount} aprobados* — datos extraídos con éxito${partialCount > 0 ? `\n⚠️ *${partialCount} baja calidad* — legibilidad parcial` : ''}\n❌ *${failCount} fallidos* — no se pudieron leer\n\n*Por favor reenvía ${failCount === 1 ? 'este archivo' : `estos ${failCount} archivos`}:*\n${failListEs}`,
        };
        resultsCtas = [
          { en: `📎  Re-upload ${failCount} file${failCount > 1 ? 's' : ''}`, es: `📎  Reenviar ${failCount} archivo${failCount > 1 ? 's' : ''}`, href: '#send' },
          { en: '📂  Open in portal', es: '📂  Abrir en portal', href: '/customer-quarterly' },
        ];
      } else if (isBatch) {
        // All passed!
        resultsText = {
          en: `✅ *Quality check complete — ${count} docs reviewed*\n\n*All ${count} files passed!*\n\n📈 Income detected: €14,230\n🧾 Invoices processed: ${succeededCount}\n💰 Deductible expenses: €3,840\n\nYou're all set! Your gestor will review shortly 🎉`,
          es: `✅ *Control de calidad completo — ${count} docs revisados*\n\n*¡Los ${count} archivos aprobados!*\n\n📈 Ingresos detectados: €14.230\n🧾 Facturas procesadas: ${succeededCount}\n💰 Gastos deducibles: €3.840\n\n¡Todo listo! Tu gestor lo revisará pronto 🎉`,
        };
        resultsCtas = [{ en: '📂  View in portal', es: '📂  Ver en el portal', href: '/customer-quarterly' }];
      } else {
        // Single file
        resultsText = {
          en: `✅ *Got it!*\n\nAdded *${names[0]}* to your Q2 folder.\n\n*Checklist:*\n✅ Sales invoices — uploaded\n⏳ Expense receipts — missing\n⏳ Bank statement — missing\n\nSend the next one when you're ready 💪`,
          es: `✅ *¡Recibido!*\n\nAñadí *${names[0]}* a tu carpeta T2.\n\n*Checklist:*\n✅ Facturas de venta — enviadas\n⏳ Recibos de gastos — pendiente\n⏳ Extracto bancario — pendiente\n\nEnvía el siguiente cuando puedas 💪`,
        };
        resultsCtas = [{ en: '📂  View in portal', es: '📂  Ver en el portal', href: '/customer-quarterly' }];
      }

      setVisibleMsgs(prev => [...prev, {
        id: `p3-results-${Date.now()}`, phase: 3, from: 'candosa', time: timeStr,
        text: resultsText, ctas: resultsCtas, showDate: false,
      }]);

      setCompletedPhases(prev => new Set([...prev, phaseNum]));
      playingRef.current = false;
      setIsPlaying(false);
      return;
    }

    // Default: play from ALL_MSGS script
    const phaseMsgs = ALL_MSGS.filter(m => m.phase === phaseNum);
    let firstInPhase = true;

    for (const msg of phaseMsgs) {
      if (msg.from === 'candosa') {
        setIsTyping(true);
        // Progress bubbles appear quickly — typing is just a brief flash
        await sleep(msg.isProgress ? 500 : (1400 + Math.random() * 500));
        setIsTyping(false);
        await sleep(80);
      } else {
        await sleep(900);
      }

      setVisibleMsgs(prev => [
        ...prev,
        { ...msg, showDate: firstInPhase && !!msg.dateLabel },
      ]);
      firstInPhase = false;
      // Progress bubbles: wait for the animation to fully play before next msg
      await sleep(msg.isProgress ? 4600 : 2000);
    }

    setCompletedPhases(prev => new Set([...prev, phaseNum]));
    playingRef.current = false;
    setIsPlaying(false);
  }, []);

  const handleAutoPlay = useCallback(async () => {
    if (playingRef.current) return;
    setVisibleMsgs([]);
    setCompletedPhases(new Set());
    await sleep(400);
    for (const phase of [1, 2, 3, 4, 5] as PhaseNum[]) {
      await playPhase(phase);
      await sleep(600);
    }
  }, [playPhase]);

  const handleReset = useCallback(() => {
    if (playingRef.current) return;
    setVisibleMsgs([]);
    setCompletedPhases(new Set());
    setIsTyping(false);
  }, []);

  const handleCtaClick = useCallback((href: string) => {
    if (href === '#send') {
      // Open file picker — user selects real files, then phase 3 plays with real data
      if (!completedPhases.has(3) && !playingRef.current) {
        fileInputRef.current?.click();
      }
    } else {
      navigate(href);
    }
  }, [completedPhases, navigate]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length || completedPhases.has(3) || playingRef.current) return;

    playPhase(3, {
      names: files.map(f => f.name),
      bytes: files.map(f => f.size),
    });
  }, [completedPhases, playPhase]);

  const handlePlayPhase = useCallback((phaseNum: PhaseNum) => {
    if (!completedPhases.has(phaseNum) && !playingRef.current) {
      playPhase(phaseNum);
    }
  }, [completedPhases, playPhase]);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-7" />
              <span className="text-gray-400 dark:text-gray-600">/</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white hidden sm:block">
                {t('Quarterly Notification Simulator', 'Simulador de Notificaciones Trimestrales')}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-sm">
                {(['en', 'es'] as Lang[]).map((l, i) => (
                  <React.Fragment key={l}>
                    {i > 0 && <span className="text-gray-300 dark:text-gray-700">|</span>}
                    <button
                      onClick={() => setLang(l)}
                      className={`px-2 py-1 rounded transition-colors ${lang === l ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                    >
                      {l.toUpperCase()}
                    </button>
                  </React.Fragment>
                ))}
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-start">

          {/* ── Left Panel ── */}
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
                {t('Quarterly Notification Flow', 'Flujo de Notificaciones Trimestrales')}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t(
                  'Simulate the 5-phase WhatsApp quarterly workflow for Juan Perez — from kick-off to closing.',
                  'Simula el flujo trimestral de 5 fases por WhatsApp de Juan Perez — desde el arranque hasta el cierre.'
                )}
              </p>
            </div>

            {/* Phase steps */}
            <div className="space-y-2">
              {PHASES.map((phase, idx) => {
                const done = completedPhases.has(phase.num);
                const canPlay = !isPlaying && !done;
                return (
                  <div
                    key={phase.num}
                    className={`rounded-xl border-2 p-4 transition-all ${
                      done
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/10'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        done
                          ? 'bg-emerald-500 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                      }`}>
                        {done ? '✓' : phase.num}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-base">{phase.emoji}</span>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {lang === 'es' ? phase.labelEs : phase.labelEn}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {lang === 'es' ? phase.descEs : phase.descEn}
                        </p>
                        <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 font-mono">
                          {lang === 'es' ? phase.timingEs : phase.timingEn}
                        </p>
                      </div>
                      <button
                        onClick={() => handlePlayPhase(phase.num)}
                        disabled={!canPlay}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0 ${
                          done
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 cursor-default'
                            : canPlay
                            ? 'bg-candosa-orange text-white hover:bg-candosa-orange/90 shadow-sm'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {done ? (
                          <>✓ {t('Sent', 'Enviado')}</>
                        ) : (
                          <><Play size={10} fill="currentColor" /> {t('Play', 'Reproducir')}</>
                        )}
                      </button>
                    </div>

                    {/* Connector */}
                    {idx < PHASES.length - 1 && (
                      <div className="ml-4 mt-3 h-4 w-px bg-gray-200 dark:bg-gray-700" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Controls */}
            <div className="flex gap-3">
              <button
                onClick={handleAutoPlay}
                disabled={isPlaying}
                className="flex items-center gap-2 px-5 py-2.5 bg-candosa-orange hover:bg-candosa-orange/90 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-semibold text-sm transition-all shadow-sm"
              >
                <Play size={14} fill="currentColor" />
                {t('Auto-play All', 'Reproducir Todo')}
              </button>
              <button
                onClick={handleReset}
                disabled={isPlaying}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm transition-colors"
              >
                <RotateCcw size={14} />
                {t('Reset', 'Reiniciar')}
              </button>
            </div>

            {/* Info box */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                {t('Scenario', 'Escenario')}
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {t(
                  'Juan Perez · TechStart SL · Q2 2026 filing (Modelo 303 + Modelo 130). Filing window: Jul 1–15. AEAT deadline: Jul 20.',
                  'Juan Perez · TechStart SL · Declaración T2 2026 (Modelo 303 + Modelo 130). Ventana: 1–15 jul. Plazo AEAT: 20 jul.'
                )}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {t(
                  'Play phases in order or use Auto-play to run the full conversation from kick-off to close.',
                  'Reproduce las fases en orden o usa Reproducir Todo para ver la conversación completa.'
                )}
              </p>
            </div>
          </div>

          {/* ── Phone Frame ── */}
          <div className="flex justify-center lg:justify-end">
            <div
              style={{
                width: 320,
                height: 640,
                borderRadius: 42,
                border: '8px solid #1a1a1a',
                background: '#1a1a1a',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 32px 64px rgba(0,0,0,0.35)',
                flexShrink: 0,
              }}
            >
              {/* Dynamic island */}
              <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 96, height: 26, background: '#1a1a1a', borderRadius: '0 0 18px 18px', zIndex: 30 }} />

              {/* Screen */}
              <div className="wa-notif-bg" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

                {/* iOS status bar — white */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, paddingBottom: 4, paddingLeft: 20, paddingRight: 20, background: 'white', flexShrink: 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#000' }}>9:41</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{ width: 20, height: 10, border: '1px solid rgba(0,0,0,0.35)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ width: '92%', height: '100%', background: '#000' }} />
                      </div>
                      <div style={{ width: 2, height: 5, background: 'rgba(0,0,0,0.35)', borderRadius: '0 1px 1px 0', marginLeft: 1 }} />
                    </div>
                  </div>
                </div>

                {/* iOS WA nav bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px 10px', background: 'white', borderBottom: '0.5px solid #C8C7CC', flexShrink: 0 }}>
                  {/* Blue back arrow */}
                  <svg width="11" height="18" viewBox="0 0 11 18" fill="#007AFF">
                    <path d="M9.5 1L1.5 9l8 8" stroke="#007AFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {/* Dark circle avatar */}
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#1C1C1E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                    </svg>
                  </div>
                  {/* Name + status */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#000' }}>Candosa</div>
                    <div style={{ fontSize: 10, color: '#8E8E93' }}>
                      {isTyping ? (lang === 'es' ? 'escribiendo...' : 'typing...') : 'tap here for contact info'}
                    </div>
                  </div>
                  {/* Blue video + phone icons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#007AFF">
                      <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                    </svg>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#007AFF">
                      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                    </svg>
                  </div>
                </div>

                {/* Chat area */}
                <div
                  ref={chatRef}
                  style={{ flex: 1, overflowY: 'auto', padding: '8px 10px', display: 'flex', flexDirection: 'column' }}
                >
                  {/* System message */}
                  <div style={{ textAlign: 'center', margin: '8px 0 12px' }}>
                    <span style={{ background: 'rgba(255,255,255,0.85)', borderRadius: 99, padding: '4px 12px', fontSize: 11, color: '#54656F', boxShadow: '0 1px 1px rgba(0,0,0,0.08)' }}>
                      🔒 {lang === 'es' ? 'Mensajes cifrados de extremo a extremo' : 'Messages are end-to-end encrypted'}
                    </span>
                  </div>

                  {visibleMsgs.length === 0 && !isTyping && (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ textAlign: 'center', padding: 20 }}>
                        <p style={{ fontSize: 13, color: '#888', marginBottom: 4 }}>
                          {lang === 'es' ? 'Pulsa ▶ Reproducir para simular las notificaciones' : 'Press ▶ Play to simulate notifications'}
                        </p>
                        <p style={{ fontSize: 11, color: '#aaa' }}>
                          Q2 2026 · Juan Perez
                        </p>
                      </div>
                    </div>
                  )}

                  {visibleMsgs.map(msg => (
                    <React.Fragment key={msg.id}>
                      {msg.showDate && msg.dateLabel && (
                        <DateSep label={lang === 'es' ? msg.dateLabel.es : msg.dateLabel.en} />
                      )}
                      <WaBubble msg={msg} lang={lang} onCtaClick={handleCtaClick} />
                    </React.Fragment>
                  ))}

                  {isTyping && <TypingIndicator />}
                </div>

                {/* Input bar — iOS style */}
                <div style={{ background: '#F0F2F0', padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {/* + button */}
                  <button style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'default', flexShrink: 0 }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#8696A0"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                  </button>
                  {/* Text field */}
                  <div style={{ flex: 1, background: 'white', borderRadius: 22, height: 34, display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8 }}>
                    <span style={{ flex: 1, fontSize: 12, color: '#8696A0' }}>{lang === 'es' ? 'Mensaje' : 'Message'}</span>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="#8696A0"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm4.24 16L12 15.45 7.77 18l1.12-4.81-3.73-3.23 4.92-.42L12 5l1.92 4.53 4.92.42-3.73 3.23L16.23 18z" opacity="0.4"/></svg>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="#8696A0"><path d="M9 2a3 3 0 0 0 0 6h6a3 3 0 0 0 0-6H9zM4 8a1 1 0 0 1 1-1h14a1 1 0 0 1 0 2H5a1 1 0 0 1-1-1zm0 5a1 1 0 0 1 1-1h14a1 1 0 0 1 0 2H5a1 1 0 0 1-1-1zm0 5a1 1 0 0 1 1-1h8a1 1 0 0 1 0 2H5a1 1 0 0 1-1-1z" opacity="0.4"/></svg>
                  </div>
                  {/* Mic button — green */}
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Mic size={18} color="white" />
                  </div>
                </div>

                {/* Hidden multi-file input for "Send a PDF here" CTA */}
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.doc,.docx"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
