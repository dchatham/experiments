import { useState } from 'react';
import { Mail, Loader2, CheckCircle2, Send, Plus } from 'lucide-react';
import { useOnboardingStore } from '../../store';
import { UploadZone, type UploadState } from '../../components/UploadZone';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

type EmailState = 'idle' | 'sending' | 'sent';

export function StepClientHistory({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();
  const [emailState, setEmailState] = useState<EmailState>('idle');
  const [docStates, setDocStates] = useState<UploadState[]>(['idle']);

  const handleSendEmail = () => {
    if (!formData.oldGestorEmail) return;
    setEmailState('sending');
    setTimeout(() => setEmailState('sent'), 1800);
  };

  const handleDocUpload = (index: number) => {
    setDocStates((prev) => {
      const next = [...prev];
      next[index] = 'scanning';
      return next;
    });
    setTimeout(() => {
      setDocStates((prev) => {
        const next = [...prev];
        next[index] = 'done';
        return next;
      });
    }, 2000);
  };

  const handleDocReset = (index: number) => {
    setDocStates((prev) => {
      const next = [...prev];
      next[index] = 'idle';
      return next;
    });
  };

  const handleDocRemove = (index: number) => {
    setDocStates((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddDoc = () => {
    setDocStates((prev) => [...prev, 'idle']);
  };

  const isValid = formData.hasClientHistory ? formData.oldGestorEmail.length > 0 : true;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Historial con gestor anterior' : 'History with previous accountant'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Si has tenido un gestor o asesoría anterior, podemos solicitar tus expedientes directamente.'
            : 'If you had a previous accountant or advisory firm, we can request your files directly.'}
        </p>
      </div>

      {/* Yes / No */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es'
            ? '¿Has trabajado con un gestor o asesoría antes?'
            : 'Have you worked with an accountant or advisory firm before?'}
        </p>
        <div className="flex gap-2">
          {[
            { value: true, label: language === 'es' ? 'Sí' : 'Yes' },
            { value: false, label: language === 'es' ? 'No' : 'No' },
          ].map(({ value, label }) => {
            const selected = formData.hasClientHistory === value;
            return (
              <button
                key={String(value)}
                type="button"
                onClick={() => updateFormData({ hasClientHistory: value })}
                className={[
                  'flex-1 h-11 rounded-lg border text-sm font-medium transition-all',
                  selected
                    ? 'border-candosa-brand bg-candosa-brand/5 text-candosa-brand dark:bg-candosa-brand/10'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300',
                ].join(' ')}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fields shown only when has history */}
      {formData.hasClientHistory && (
        <>
          {/* Gestor email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {language === 'es' ? 'Email del gestor anterior' : 'Previous accountant email'}
            </label>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                placeholder={language === 'es' ? 'gestor@ejemplo.com' : 'accountant@example.com'}
                value={formData.oldGestorEmail}
                onChange={(e) => {
                  updateFormData({ oldGestorEmail: e.target.value });
                  setEmailState('idle');
                }}
                className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
              />
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {language === 'es'
                ? 'Le enviaremos una solicitud de traspaso de expediente.'
                : "We'll send them a file transfer request."}
            </p>
          </div>

          {/* Send email CTA */}
          {formData.oldGestorEmail && emailState !== 'sent' && (
            <button
              type="button"
              onClick={handleSendEmail}
              disabled={emailState === 'sending'}
              className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-candosa-brand hover:text-candosa-brand transition-all disabled:opacity-60"
            >
              {emailState === 'sending' ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  {language === 'es' ? 'Enviando...' : 'Sending...'}
                </>
              ) : (
                <>
                  <Send size={15} />
                  {language === 'es' ? 'Enviar solicitud de traspaso' : 'Send transfer request'}
                </>
              )}
            </button>
          )}

          {emailState === 'sent' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <p className="text-sm text-emerald-700 dark:text-emerald-400">
                {language === 'es'
                  ? `Solicitud enviada a ${formData.oldGestorEmail}`
                  : `Request sent to ${formData.oldGestorEmail}`}
              </p>
            </div>
          )}

          {/* Document uploads */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {language === 'es' ? 'Documentos anteriores (opcional)' : 'Previous documents (optional)'}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {language === 'es'
                  ? 'Modelo 036/037, declaraciones de años anteriores, etc.'
                  : 'Form 036/037, previous year tax returns, etc.'}
              </p>
            </div>

            {docStates.map((state, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {language === 'es' ? `Documento ${i + 1}` : `Document ${i + 1}`}
                </span>
                <UploadZone
                  label={language === 'es' ? `Documento ${i + 1}` : `Document ${i + 1}`}
                  state={state}
                  language={language}
                  onUpload={() => handleDocUpload(i)}
                  onReset={() => handleDocReset(i)}
                  onRemove={state !== 'scanning' ? () => handleDocRemove(i) : undefined}
                />
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddDoc}
              className="flex items-center justify-center gap-2 h-11 w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl text-sm font-medium transition-colors"
            >
              <Plus size={15} />
              {language === 'es' ? 'Añadir otro documento' : 'Add another document'}
            </button>
          </div>
        </>
      )}

      <form
        id="step-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (isValid) onValid?.();
        }}
      />
    </div>
  );
}
