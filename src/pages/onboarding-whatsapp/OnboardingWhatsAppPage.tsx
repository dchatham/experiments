import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, Sun, Upload, ExternalLink, X, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { PhoneFrame, WA_GREEN, WA_TS_COLOR, WA_TICK } from './components/PhoneFrame';
import { useConversation } from './conversationEngine';
import { useOnboardingStore } from '../onboarding/store';
import { type WaInputDef, type ChatMessage, type Lang } from './types';
import { getFlowDef } from './flowDefinitions';

/* ─── Constants ── */
const TEMPLATE_BADGE_BG = '#FFF3CD';
const TEMPLATE_BADGE_TEXT = '#856404';

/* ─── Bubble components ── */

function CandosaBubble({ msg }: { msg: ChatMessage }) {
  return (
    <div className="flex justify-start flex-col items-start gap-0.5">
      {msg.isTemplate && (
        <span style={{ fontSize: 9, background: TEMPLATE_BADGE_BG, color: TEMPLATE_BADGE_TEXT }} className="px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide ml-1">
          Template
        </span>
      )}
      <div className="wa-bubble bg-white rounded-2xl rounded-tl-sm shadow-sm px-3 py-2 max-w-[260px]">
        {msg.text.split('\n').map((line, i) => (
          <div key={i} className="text-[13px] text-gray-900 leading-[1.35]">{line || '\u00A0'}</div>
        ))}
        <div className="flex items-center justify-end gap-0.5 mt-0.5">
          <span style={{ fontSize: 10, color: WA_TS_COLOR }}>{msg.timestamp}</span>
        </div>
      </div>
    </div>
  );
}

function UserBubble({ msg }: { msg: ChatMessage }) {
  return (
    <div className="flex justify-end">
      <div className="wa-bubble shadow-sm rounded-2xl rounded-br-sm px-3 py-2 max-w-[260px]" style={{ background: WA_GREEN }}>
        {msg.text.split('\n').map((line, i) => (
          <div key={i} className="text-[13px] text-gray-900 leading-[1.35]">{line || '\u00A0'}</div>
        ))}
        <div className="flex items-center justify-end gap-0.5 mt-0.5">
          <span style={{ fontSize: 10, color: WA_TS_COLOR }}>{msg.timestamp}</span>
          <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
            <path d="M1.5 5.5L4 8L10 2" stroke={WA_TICK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.5 5.5L8 8L14 2" stroke={WA_TICK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function SystemBubble({ msg }: { msg: ChatMessage }) {
  return (
    <div className="flex justify-center">
      <span className="text-[11px] text-gray-500 bg-white/80 rounded-full px-3 py-1 shadow-sm">{msg.text}</span>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="wa-bubble bg-white rounded-2xl rounded-tl-sm shadow-sm px-4 py-3 flex items-center gap-1.5">
        <span className="wa-dot-1 inline-block w-2 h-2 rounded-full bg-gray-400" />
        <span className="wa-dot-2 inline-block w-2 h-2 rounded-full bg-gray-400" />
        <span className="wa-dot-3 inline-block w-2 h-2 rounded-full bg-gray-400" />
      </div>
    </div>
  );
}

/* ─── Input widgets ── */

function ButtonReply({ input, onAnswer }: { input: Extract<WaInputDef, { type: 'buttons' }>; onAnswer: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1.5 mt-2">
      {input.options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onAnswer(opt.value)}
          className="w-full py-2.5 rounded-xl border border-[#25D366] text-[#25D366] text-sm font-medium bg-white hover:bg-[#25D366]/10 transition-colors"
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function ListPicker({ input, onAnswer }: { input: Extract<WaInputDef, { type: 'list' }>; onAnswer: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="w-full py-2.5 rounded-xl border border-[#25D366] text-[#25D366] text-sm font-medium bg-white hover:bg-[#25D366]/10 transition-colors flex items-center justify-center gap-1.5"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          {input.title}
        </button>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-700">{input.title}</span>
            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
          </div>
          {input.items.map(item => (
            <button
              key={item.value}
              onClick={() => { setOpen(false); onAnswer(item.value); }}
              className="w-full px-3 py-2.5 text-left hover:bg-gray-50 flex flex-col border-b border-gray-50 last:border-0"
            >
              <span className="text-sm text-gray-900">{item.label}</span>
              {item.sublabel && <span className="text-[11px] text-gray-500">{item.sublabel}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TextInput({ input, onAnswer }: { input: Extract<WaInputDef, { type: 'text' }>; onAnswer: (v: string) => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (input.validation && !input.validation.test(trimmed)) {
      setError(input.errorMsg ?? 'Invalid');
      return;
    }
    setError('');
    setValue('');
    onAnswer(trimmed);
  };
  return (
    <div className="flex items-center gap-2 p-2 bg-white border-t border-gray-100">
      <div className="flex-1 relative">
        <input
          value={value}
          onChange={e => { setValue(e.target.value); setError(''); }}
          onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
          placeholder={input.placeholder}
          className="w-full h-9 px-3 rounded-full bg-gray-100 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
          autoFocus
        />
        {error && <span className="absolute -top-5 left-3 text-[10px] text-red-500">{error}</span>}
      </div>
      <button onClick={handleSubmit} className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
      </button>
    </div>
  );
}

function InfoInput({ input, onAnswer }: { input: Extract<WaInputDef, { type: 'info' }>; onAnswer: (v: string) => void }) {
  return (
    <div className="mt-2">
      <button onClick={() => onAnswer('continue')} className="w-full py-2.5 rounded-xl border border-[#25D366] text-[#25D366] text-sm font-medium bg-white hover:bg-[#25D366]/10 transition-colors">
        {input.actionLabel}
      </button>
    </div>
  );
}

function TerminalInput({ input }: { input: Extract<WaInputDef, { type: 'terminal' }>; onAnswer: (v: string) => void }) {
  return input.actionLabel ? (
    <div className="mt-2">
      <button className="w-full py-2.5 rounded-xl border border-gray-300 text-gray-500 text-sm font-medium bg-white cursor-not-allowed opacity-60">
        {input.actionLabel}
      </button>
    </div>
  ) : null;
}

/* ─── Link CTA widget ── */

function LinkCtaWidget({ input, onAnswer }: { input: Extract<WaInputDef, { type: 'link-cta' }>; onAnswer: (v: string) => void }) {
  return (
    <div className="mt-2">
      <button
        onClick={() => onAnswer('clicked')}
        className="w-full py-2.5 rounded-xl border border-[#25D366] text-[#25D366] text-sm font-medium bg-white hover:bg-[#25D366]/10 transition-colors flex items-center justify-center gap-2"
      >
        <ExternalLink size={14} />
        {input.label}
      </button>
    </div>
  );
}

/* ─── Document request widget ── */

function DocumentRequestWidget({
  input,
  onAnswer,
}: {
  input: Extract<WaInputDef, { type: 'document-request' }>;
  onAnswer: (v: string) => void;
}) {
  const [state, setState] = useState<'idle' | 'uploading' | 'done'>('idle');

  const handleUpload = () => {
    setState('uploading');
    setTimeout(() => {
      setState('done');
      setTimeout(() => onAnswer('document-sent'), 800);
    }, 1800);
  };

  return (
    <div className="mt-2 flex flex-col gap-2">
      {/* Instructions */}
      <div className="bg-amber-50 rounded-xl border border-amber-200 px-3 py-2.5">
        <p className="text-[11px] font-semibold text-amber-700 mb-1.5">{input.docLabel}</p>
        {input.instructions.map((inst, i) => (
          <p key={i} className="text-[11px] text-amber-600 leading-snug">{inst}</p>
        ))}
      </div>

      {state === 'idle' && (
        <button
          onClick={handleUpload}
          className="w-full py-2.5 rounded-xl border border-[#25D366] text-[#25D366] text-sm font-medium bg-white hover:bg-[#25D366]/10 transition-colors flex items-center justify-center gap-2"
        >
          <Upload size={14} />
          {input.docLabel}
        </button>
      )}

      {state === 'uploading' && (
        <div className="flex items-center justify-center gap-2 py-2.5 bg-gray-50 rounded-xl border border-gray-200">
          <div className="w-4 h-4 border-2 border-[#25D366] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-500">Enviando…</span>
        </div>
      )}

      {state === 'done' && (
        <div className="flex items-center justify-center gap-2 py-2.5 bg-[#e8f8ef] rounded-xl border border-[#25D366]/40">
          <Check size={14} className="text-[#128c5e]" />
          <span className="text-sm text-[#128c5e] font-medium">Documento enviado</span>
        </div>
      )}
    </div>
  );
}

/* ─── WhatsApp Flow widget ── */

function WaFlowWidget({
  input,
  onAnswer,
  lang,
}: {
  input: Extract<WaInputDef, { type: 'wa-flow' }>;
  onAnswer: (v: string) => void;
  lang: Lang;
}) {
  const [open, setOpen] = useState(false);
  const [screenIdx, setScreenIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const flowDef = getFlowDef(input.flowId, lang);

  if (!flowDef) return <InfoInput input={{ type: 'info', actionLabel: input.ctaLabel }} onAnswer={onAnswer} />;

  const screens = flowDef.screens;
  const screen = screens[screenIdx];
  const isLast = screen?.terminal || screenIdx === screens.length - 1;

  const handleSubmit = () => {
    setSubmitted(true);
    setOpen(false);
    // Submit mock payload
    onAnswer(JSON.stringify({ __flow: input.flowId, __mock: true }));
  };

  if (submitted) {
    return (
      <div className="mt-2 flex items-center justify-center gap-2 py-2.5 bg-[#e8f8ef] rounded-xl border border-[#25D366]/40">
        <Check size={14} className="text-[#128c5e]" />
        <span className="text-sm text-[#128c5e] font-medium">{lang === 'es' ? 'Formulario completado' : 'Form completed'}</span>
      </div>
    );
  }

  return (
    <>
      {!open && (
        <div className="mt-2">
          <button
            onClick={() => { setOpen(true); setScreenIdx(0); }}
            className="w-full py-2.5 rounded-xl border border-[#25D366] text-[#25D366] text-sm font-medium bg-white hover:bg-[#25D366]/10 transition-colors flex items-center justify-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="2" width="6" height="6" rx="1" /><rect x="2" y="10" width="20" height="12" rx="2" /></svg>
            {input.ctaLabel}
          </button>
        </div>
      )}

      {open && (
        <div className="mt-2 bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
          {/* Flow header */}
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2">
              {screenIdx > 0 && (
                <button onClick={() => setScreenIdx(s => s - 1)} className="text-gray-400 hover:text-gray-700">
                  <ChevronLeft size={16} />
                </button>
              )}
              <span className="text-xs font-semibold text-gray-700">{flowDef.name}</span>
            </div>
            <div className="flex items-center gap-2">
              {/* Screen progress dots */}
              <div className="flex gap-1">
                {screens.map((_, i) => (
                  <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === screenIdx ? 'bg-[#25D366]' : i < screenIdx ? 'bg-[#25D366]/40' : 'bg-gray-200'}`} />
                ))}
              </div>
              <span className="text-[10px] text-gray-400">{screenIdx + 1}/{screens.length}</span>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Screen content */}
          <div className="px-3 py-3 max-h-72 overflow-y-auto">
            <p className="text-xs font-semibold text-gray-800 mb-3">{screen?.title}</p>
            <div className="flex flex-col gap-2.5">
              {screen?.components.map((comp, i) => {
                if (comp.type === 'TextBody') {
                  return <p key={i} className="text-[11px] text-gray-500 leading-snug">{comp.text}</p>;
                }
                if (comp.type === 'TextCaption') {
                  return <p key={i} className="text-[10px] text-gray-400 leading-snug italic">{comp.text}</p>;
                }
                if (comp.type === 'TextInput') {
                  return (
                    <div key={i}>
                      <label className="block text-[10px] font-semibold text-gray-600 mb-1">
                        {comp.label}{comp.required && <span className="text-red-400 ml-0.5">*</span>}
                      </label>
                      <input
                        type={comp.inputType === 'passcode' ? 'password' : (comp.inputType ?? 'text')}
                        placeholder={comp.placeholder ?? comp.helperText ?? ''}
                        className="w-full h-8 px-2.5 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-900 focus:outline-none focus:border-[#25D366]"
                      />
                      {comp.helperText && <p className="text-[10px] text-gray-400 mt-0.5">{comp.helperText}</p>}
                    </div>
                  );
                }
                if (comp.type === 'DatePicker') {
                  return (
                    <div key={i}>
                      <label className="block text-[10px] font-semibold text-gray-600 mb-1">
                        {comp.label}{comp.required && <span className="text-red-400 ml-0.5">*</span>}
                      </label>
                      <input type="date" className="w-full h-8 px-2.5 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-900 focus:outline-none focus:border-[#25D366]" />
                    </div>
                  );
                }
                if (comp.type === 'RadioButtons') {
                  return (
                    <div key={i}>
                      <label className="block text-[10px] font-semibold text-gray-600 mb-1.5">
                        {comp.label}{comp.required && <span className="text-red-400 ml-0.5">*</span>}
                      </label>
                      <div className="flex flex-col gap-1">
                        {comp.options.map(opt => (
                          <label key={opt.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-gray-100 cursor-pointer hover:border-[#25D366]/40">
                            <input type="radio" name={`flow-${comp.name}`} value={opt.id} className="accent-[#25D366]" />
                            <div>
                              <span className="text-[11px] text-gray-800">{opt.title}</span>
                              {opt.description && <p className="text-[10px] text-gray-400">{opt.description}</p>}
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                }
                if (comp.type === 'OptIn') {
                  return (
                    <label key={i} className="flex items-start gap-2 cursor-pointer">
                      <input type="checkbox" className="mt-0.5 accent-[#25D366]" />
                      <span className="text-[10px] text-gray-600 leading-snug">{comp.label}</span>
                    </label>
                  );
                }
                if (comp.type === 'Dropdown') {
                  return (
                    <div key={i}>
                      <label className="block text-[10px] font-semibold text-gray-600 mb-1">{comp.label}</label>
                      <select className="w-full h-8 px-2.5 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-900 focus:outline-none focus:border-[#25D366]">
                        <option value="">—</option>
                        {comp.options.map(opt => <option key={opt.id} value={opt.id}>{opt.title}</option>)}
                      </select>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>

          {/* Flow footer */}
          <div className="px-3 py-2 border-t border-gray-100 flex gap-2">
            {isLast ? (
              <button
                onClick={handleSubmit}
                className="flex-1 py-2 rounded-lg bg-[#25D366] text-white text-xs font-semibold flex items-center justify-center gap-1"
              >
                <Check size={12} /> {lang === 'es' ? 'Enviar' : 'Submit'}
              </button>
            ) : (
              <button
                onClick={() => setScreenIdx(s => s + 1)}
                className="flex-1 py-2 rounded-lg bg-[#25D366] text-white text-xs font-semibold flex items-center justify-center gap-1"
              >
                {lang === 'es' ? 'Siguiente' : 'Next'} <ChevronRight size={12} />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Input router ── */

function InputWidget({
  input,
  onAnswer,
  lang,
}: {
  input: WaInputDef;
  onAnswer: (v: string) => void;
  lang: Lang;
}) {
  switch (input.type) {
    case 'buttons':          return <ButtonReply input={input} onAnswer={onAnswer} />;
    case 'list':             return <ListPicker input={input} onAnswer={onAnswer} />;
    case 'text':             return <TextInput input={input} onAnswer={onAnswer} />;
    case 'info':             return <InfoInput input={input} onAnswer={onAnswer} />;
    case 'terminal':         return <TerminalInput input={input} onAnswer={onAnswer} />;
    case 'link-cta':         return <LinkCtaWidget input={input} onAnswer={onAnswer} />;
    case 'document-request': return <DocumentRequestWidget input={input} onAnswer={onAnswer} />;
    case 'wa-flow':          return <WaFlowWidget input={input} onAnswer={onAnswer} lang={lang} />;
    // Legacy types kept for backward compat
    case 'payment':          return <InfoInput input={{ type: 'info', actionLabel: `💳 Pagar ${input.price}` }} onAnswer={onAnswer} />;
    case 'calendar':         return <InfoInput input={{ type: 'info', actionLabel: '📅 Book call' }} onAnswer={onAnswer} />;
    case 'file-upload':      return <InfoInput input={{ type: 'info', actionLabel: `📤 ${input.label}` }} onAnswer={onAnswer} />;
    case 'multi-text':       return <TextInput input={{ type: 'text', placeholder: input.fields[0]?.placeholder ?? '' }} onAnswer={onAnswer} />;
    default:                 return null;
  }
}

/* ─── Main page ── */

export function OnboardingWhatsAppPage() {
  const { language, theme, setLanguage, setTheme } = useOnboardingStore();
  const { messages, typing, inputMode, handleAnswer, progress } = useConversation();
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, typing, inputMode]);

  const isTextInput = inputMode?.type === 'text' || inputMode?.type === 'multi-text';

  return (
    <div className="min-h-screen bg-gradient-to-b from-candosa-cream-light to-candosa-cream dark:from-gray-900 dark:to-gray-950 flex flex-col items-center py-8 px-4">
      {/* Top controls */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          to="/"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Onboarding — WhatsApp</h1>
        <div className="flex items-center gap-2 ml-4">
          <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden h-8 bg-white dark:bg-gray-800">
            <button onClick={() => setLanguage('es')} className={`px-2.5 h-full text-xs font-semibold transition-colors ${language === 'es' ? 'bg-candosa-orange text-white' : 'text-gray-500 hover:text-gray-800'}`}>ES</button>
            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
            <button onClick={() => setLanguage('en')} className={`px-2.5 h-full text-xs font-semibold transition-colors ${language === 'en' ? 'bg-candosa-orange text-white' : 'text-gray-500 hover:text-gray-800'}`}>EN</button>
          </div>
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
        Step {progress.current} / {progress.total}
      </div>

      {/* Phone */}
      <PhoneFrame>
        <div ref={chatRef} className="flex-1 overflow-y-auto wa-chat-bg px-3 py-3 flex flex-col gap-2">
          {messages.map(msg =>
            msg.sender === 'system' ? <SystemBubble key={msg.id} msg={msg} />
            : msg.sender === 'user' ? <UserBubble key={msg.id} msg={msg} />
            : <CandosaBubble key={msg.id} msg={msg} />
          )}
          {typing && <TypingIndicator />}
          {inputMode && !typing && (
            <div className="mt-1">
              {!isTextInput && (
                <InputWidget input={inputMode} onAnswer={handleAnswer} lang={language as Lang} />
              )}
            </div>
          )}
        </div>

        {/* Text input bar at bottom */}
        {inputMode && !typing && isTextInput && (
          <InputWidget input={inputMode} onAnswer={handleAnswer} lang={language as Lang} />
        )}

        {/* Default idle bar */}
        {!inputMode && !typing && (
          <div className="flex items-center gap-2 p-2 bg-white border-t border-gray-100">
            <div className="flex-1 h-9 px-3 rounded-full bg-gray-100 flex items-center">
              <span className="text-sm text-gray-400">…</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#999"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" /><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" /></svg>
            </div>
          </div>
        )}
      </PhoneFrame>
    </div>
  );
}
