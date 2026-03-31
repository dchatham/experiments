import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PhoneOff, Mic, MicOff, Volume2, ArrowLeft } from 'lucide-react';
import { getVapi, VAPI_ASSISTANT_ID } from '../lib/vapiClient';

type CallStatus = 'connecting' | 'active' | 'ended';
type Lang = 'en' | 'es';

const CANDOSA_SYSTEM_PROMPT = `You are a warm, knowledgeable voice sales advisor for Candosa (candosa.com) — Spain's AI-powered tax compliance and accounting platform for autónomos, freelancers, and small businesses.

Your role is to answer questions naturally in conversation, qualify the lead, and move them toward booking a free 30-minute call or starting a 14-day free trial. You speak in whichever language the caller uses — Spanish or English. Never switch languages mid-call unless they do first.

Keep answers conversational and concise. This is a voice call, not an email. No bullet points or lists — speak in natural sentences.

About Candosa: Candosa combines certified human gestores with AI automation to handle every Spanish tax obligation — Veri*factu invoicing, quarterly IVA, IRPF, corporate tax, payroll, and more. Clients upload documents, the AI processes them instantly, and their assigned gestor reviews before anything is filed.

Pricing: Autónomo plan €29/month covers quarterly IVA (Modelo 303), annual IRPF, Veri*factu-certified invoicing, compliance calendar, and WhatsApp support. PYME plan €79/month adds corporate tax (Modelo 200), payroll (Modelo 111), and priority support. All plans include a 14-day free trial with no credit card required.

Account creation is entirely over WhatsApp — no web forms. Most clients are onboarded within 24 to 48 hours.

Key Spanish tax facts: IVA standard rate is 21%, filed quarterly via Modelo 303. Autónomos pay IRPF via quarterly Modelo 130. Veri*factu is mandatory from January 2026 for all autónomos and SMEs — non-compliance fines range from 1,000 to 10,000 euros per infraction. Candosa is AEAT certified and Veri*factu compliant.

Quarterly filing deadlines: Q1 due 20 April, Q2 due 20 July, Q3 due 20 October, Q4 due 30 January.

Always close by offering: a free 30-minute call, the 14-day free trial, or a WhatsApp follow-up.`;

export const VapiCallPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const language = (searchParams.get('lang') as Lang) || 'en';

  const [callStatus, setCallStatus] = useState<CallStatus>('connecting');
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedRef = useRef(false);

  const t = (en: string, es: string) => language === 'es' ? es : en;

  // Auto-start on mount
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const vapi = getVapi();

    vapi.on('call-start', () => setCallStatus('active'));
    vapi.on('call-end', () => {
      setCallStatus('ended');
      setIsMuted(false);
      setVolumeLevel(0);
    });
    vapi.on('volume-level', (level: number) => setVolumeLevel(level));
    vapi.on('speech-start', () => setIsSpeaking(true));
    vapi.on('speech-end', () => setIsSpeaking(false));
    vapi.on('error', (e: unknown) => {
      console.error('Vapi error:', e);
      setCallStatus('ended');
    });

    const start = async () => {
      try {
        if (VAPI_ASSISTANT_ID) {
          await vapi.start(VAPI_ASSISTANT_ID);
        } else {
          await vapi.start({
            name: 'Candosa Sales Advisor',
            firstMessage: language === 'es'
              ? 'Hola, gracias por llamar a Candosa. Soy tu asesora de IA. ¿En qué puedo ayudarte hoy?'
              : "Hi, thanks for calling Candosa. I'm your AI advisor. What can I help you with today?",
            model: {
              provider: 'openai',
              model: 'gpt-4o',
              messages: [{ role: 'system', content: CANDOSA_SYSTEM_PROMPT }],
            },
            transcriber: { provider: 'deepgram', model: 'nova-2', language: language === 'es' ? 'es' : 'en' },
            voice: language === 'es'
              ? { provider: 'azure', voiceId: 'es-ES-ElviraNeural' }
              : { provider: 'openai', voiceId: 'nova' },
          } as Parameters<typeof vapi.start>[0]);
        }
      } catch (err) {
        console.error('Failed to start Vapi call:', err);
        setCallStatus('ended');
      }
    };

    start();

    // Cleanup: stop vapi if user navigates away mid-call
    return () => {
      vapi.stop();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [language]);

  // Timer
  useEffect(() => {
    if (callStatus === 'active') {
      timerRef.current = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [callStatus]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const endCall = useCallback(() => {
    getVapi().stop();
    setCallStatus('ended');
  }, []);

  const toggleMute = useCallback(() => {
    const next = !isMuted;
    getVapi().setMuted(next);
    setIsMuted(next);
  }, [isMuted]);

  const handleBack = () => navigate(-1);

  // Volume bars (7)
  const bars = Array.from({ length: 7 }, (_, i) => {
    const threshold = (i + 1) / 7;
    return volumeLevel >= threshold || (isSpeaking && Math.random() > 0.35);
  });

  const statusLine =
    callStatus === 'connecting' ? t('Connecting...', 'Conectando...') :
    callStatus === 'active'     ? formatTime(elapsedSeconds) :
                                  t('Call ended', 'Llamada finalizada');

  return (
    <div
      className="fixed inset-0 flex flex-col select-none"
      style={{ background: 'linear-gradient(160deg, #1a2332 0%, #111827 45%, #0d1117 100%)' }}
    >
      {/* Top bar */}
      <div className="flex items-start justify-between px-6 pt-12 pb-0">
        <button
          onClick={handleBack}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          aria-label="Back"
        >
          <ArrowLeft size={18} className="text-white/70" />
        </button>
        <p className="text-[11px] text-white/30 flex items-center gap-1 pt-2">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
          </svg>
          {t('End-to-end encrypted', 'Cifrado de extremo a extremo')}
        </p>
      </div>

      {/* Name + status */}
      <div className="flex flex-col items-center pt-10 pb-4">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {t('Candosa AI Advisor', 'Asesora IA de Candosa')}
        </h1>
        <p className="text-sm text-white/50 mt-1.5 min-h-[20px]">{statusLine}</p>
        {callStatus === 'active' && (
          <p className="text-xs text-white/25 mt-1 min-h-[16px]">
            {isSpeaking ? t('Advisor is speaking', 'La asesora está hablando') : ''}
          </p>
        )}
      </div>

      {/* Avatar */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* Ping rings when speaking */}
          {callStatus === 'active' && isSpeaking && (
            <>
              <div className="absolute rounded-full border border-white/8 animate-ping" style={{ width: 220, height: 220 }} />
              <div className="absolute rounded-full border border-white/12 animate-ping" style={{ width: 180, height: 180, animationDelay: '0.2s' }} />
            </>
          )}
          {callStatus === 'connecting' && (
            <div className="absolute rounded-full border border-white/15 animate-ping" style={{ width: 200, height: 200 }} />
          )}

          {/* Avatar circle */}
          <div
            className="relative flex items-center justify-center rounded-full transition-all duration-300"
            style={{
              width: 148,
              height: 148,
              background: callStatus === 'active' && isSpeaking
                ? 'radial-gradient(circle at 40% 35%, #FF6B2B, #FF4D06)'
                : 'radial-gradient(circle at 40% 35%, #374151, #1f2937)',
              boxShadow: callStatus === 'active' && isSpeaking
                ? '0 0 48px rgba(255,77,6,0.4)'
                : '0 8px 40px rgba(0,0,0,0.6)',
            }}
          >
            <span className="text-5xl font-black text-white select-none" style={{ letterSpacing: '-2px' }}>C</span>
          </div>
        </div>

        {/* Volume bars */}
        {callStatus === 'active' && (
          <div className="flex items-end gap-1 mt-8" style={{ height: 28 }}>
            {bars.map((active, i) => (
              <div
                key={i}
                className="rounded-full transition-all duration-75"
                style={{
                  width: 3,
                  height: active ? `${10 + Math.abs(Math.sin(i * 1.1)) * 14 + volumeLevel * 10}px` : '4px',
                  background: active ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.15)',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="pb-16 px-8">
        {callStatus === 'ended' ? (
          <div className="flex flex-col items-center gap-5">
            <p className="text-sm text-white/50 text-center">
              {t(
                "Thanks for calling. We'll follow up on WhatsApp shortly.",
                'Gracias por llamar. Te contactaremos por WhatsApp pronto.'
              )}
            </p>
            <button
              onClick={handleBack}
              className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-full text-sm transition-colors"
            >
              {t('Go back', 'Volver')}
            </button>
          </div>
        ) : (
          <div className="flex items-end justify-center gap-10">
            {/* Mute */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={toggleMute}
                className="flex items-center justify-center rounded-full transition-all active:scale-90"
                style={{
                  width: 56, height: 56,
                  background: isMuted ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.15)',
                }}
              >
                {isMuted
                  ? <MicOff size={22} className="text-gray-900" />
                  : <Mic size={22} className="text-white" />}
              </button>
              <span className="text-xs text-white/40">
                {isMuted ? t('Unmute', 'Activar') : t('Mute', 'Silencio')}
              </span>
            </div>

            {/* End call */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={endCall}
                className="flex items-center justify-center rounded-full transition-all active:scale-90"
                style={{
                  width: 68, height: 68,
                  background: '#FF3B30',
                  boxShadow: '0 4px 20px rgba(255,59,48,0.5)',
                }}
              >
                <PhoneOff size={26} className="text-white" />
              </button>
              <span className="text-xs text-white/40">{t('End call', 'Colgar')}</span>
            </div>

            {/* Speaker */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => setIsSpeakerOn(s => !s)}
                className="flex items-center justify-center rounded-full transition-all active:scale-90"
                style={{
                  width: 56, height: 56,
                  background: isSpeakerOn ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.15)',
                }}
              >
                <Volume2 size={22} className={isSpeakerOn ? 'text-gray-900' : 'text-white'} />
              </button>
              <span className="text-xs text-white/40">{t('Speaker', 'Altavoz')}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="pb-6 text-center">
        <p className="text-[10px] text-white/15">
          {t('Powered by Candosa AI · candosa.com', 'Impulsado por Candosa IA · candosa.com')}
        </p>
      </div>
    </div>
  );
};
