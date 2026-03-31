import { useState } from 'react';
import { Plus, Trash2, Send, CheckCircle2, Loader2, User, Mail, Percent } from 'lucide-react';
import { useOnboardingStore, type Socio } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

type InviteState = 'idle' | 'sending' | 'sent';

// Distribute the remaining % equally among free (non-pinned) socios.
// Rounding remainder goes to the last free socio to ensure total = 100.
function redistributeFree(socios: Socio[], pinned: boolean[]): Socio[] {
  const pinnedTotal = socios.reduce((sum, s, i) => pinned[i] ? sum + (s.percentage || 0) : sum, 0);
  const freeIndices = pinned.map((p, i) => (!p ? i : -1)).filter((i) => i >= 0);
  if (freeIndices.length === 0) return socios;

  const remaining = Math.max(0, 100 - pinnedTotal);
  const share = Math.floor((remaining / freeIndices.length) * 100) / 100;
  const leftover = Math.round((remaining - share * freeIndices.length) * 100) / 100;

  return socios.map((s, i) => {
    if (pinned[i]) return s;
    const pos = freeIndices.indexOf(i);
    const pct = pos === freeIndices.length - 1 ? share + leftover : share;
    return { ...s, percentage: pct };
  });
}

export function StepNewSL_Socios({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();
  const [pinned, setPinned] = useState<boolean[]>(formData.socios.map(() => false));
  const [inviteStates, setInviteStates] = useState<InviteState[]>(formData.socios.map(() => 'idle'));

  const updateSocioField = (index: number, field: keyof Omit<Socio, 'percentage'>, value: string) => {
    const updated = [...formData.socios];
    updated[index] = { ...updated[index], [field]: value };
    updateFormData({ socios: updated });
  };

  const handlePercentageChange = (index: number, raw: string) => {
    const value = Math.min(100, Math.max(0, parseFloat(raw) || 0));
    // Mark as pinned when user manually edits
    const newPinned = [...pinned];
    newPinned[index] = true;
    setPinned(newPinned);
    const updated = [...formData.socios];
    updated[index] = { ...updated[index], percentage: value };
    updateFormData({ socios: updated });
  };

  const addSocio = () => {
    const newSocios: Socio[] = [...formData.socios, { name: '', email: '', percentage: 0 }];
    const newPinned = [...pinned, false];
    const redistributed = redistributeFree(newSocios, newPinned);
    updateFormData({ socios: redistributed });
    setPinned(newPinned);
    setInviteStates((prev) => [...prev, 'idle']);
  };

  const removeSocio = (index: number) => {
    if (formData.socios.length === 1) return;
    const newSocios = formData.socios.filter((_, i) => i !== index);
    const newPinned = pinned.filter((_, i) => i !== index);
    const redistributed = redistributeFree(newSocios, newPinned);
    updateFormData({ socios: redistributed });
    setPinned(newPinned);
    setInviteStates((prev) => prev.filter((_, i) => i !== index));
  };

  const handleInvite = (index: number) => {
    if (!formData.socios[index].email) return;
    setInviteStates((prev) => {
      const next = [...prev];
      next[index] = 'sending';
      return next;
    });
    setTimeout(() => {
      setInviteStates((prev) => {
        const next = [...prev];
        next[index] = 'sent';
        return next;
      });
    }, 1600);
  };

  const totalPercentage = formData.socios.reduce((sum, s) => sum + (s.percentage || 0), 0);
  const isBalanced = Math.abs(totalPercentage - 100) < 0.01;
  const isValid =
    formData.socios.every((s) => s.name.trim().length > 0 && s.email.trim().length > 0) &&
    isBalanced;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Socios de la empresa' : 'Company shareholders'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Añade a todos los socios y su porcentaje de participación. El total debe sumar 100%.'
            : 'Add all shareholders and their participation percentage. The total must equal 100%.'}
        </p>
      </div>

      {/* Socios list */}
      <div className="flex flex-col gap-4">
        {formData.socios.map((socio, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {language === 'es' ? `Socio ${i + 1}` : `Shareholder ${i + 1}`}
                {i === 0 && (
                  <span className="ml-2 text-xs font-normal text-gray-400">
                    ({language === 'es' ? 'tú' : 'you'})
                  </span>
                )}
              </span>
              {formData.socios.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSocio(i)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>

            {/* Name */}
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={language === 'es' ? 'Nombre completo' : 'Full name'}
                value={socio.name}
                onChange={(e) => updateSocioField(i, 'name', e.target.value)}
                className="h-10 pl-8 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
              />
            </div>

            {/* Email */}
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                placeholder={language === 'es' ? 'correo@ejemplo.com' : 'email@example.com'}
                value={socio.email}
                onChange={(e) => updateSocioField(i, 'email', e.target.value)}
                className="h-10 pl-8 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
              />
            </div>

            {/* Percentage + invite */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Percent size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.01}
                  placeholder="0"
                  value={socio.percentage || ''}
                  onChange={(e) => handlePercentageChange(i, e.target.value)}
                  className={[
                    'h-10 pl-8 pr-3.5 w-full rounded-lg border text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent',
                    pinned[i]
                      ? 'border-candosa-brand/40 bg-candosa-brand/5 dark:bg-candosa-brand/10 dark:border-candosa-brand/30'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900',
                  ].join(' ')}
                />
              </div>

              {i > 0 && inviteStates[i] !== 'sent' && (
                <button
                  type="button"
                  onClick={() => handleInvite(i)}
                  disabled={!socio.email || inviteStates[i] === 'sending'}
                  className="flex items-center gap-1.5 h-10 px-3 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-600 dark:text-gray-400 hover:border-candosa-brand hover:text-candosa-brand transition-all disabled:opacity-50"
                >
                  {inviteStates[i] === 'sending' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Send size={13} />
                  )}
                  {language === 'es' ? 'Invitar' : 'Invite'}
                </button>
              )}
              {i > 0 && inviteStates[i] === 'sent' && (
                <div className="flex items-center gap-1.5 h-10 px-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 size={13} />
                  {language === 'es' ? 'Enviado' : 'Sent'}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Total bar */}
      <div
        className={[
          'flex items-center justify-between px-4 py-2 rounded-lg text-sm font-medium',
          isBalanced
            ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400'
            : 'bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400',
        ].join(' ')}
      >
        <span>{language === 'es' ? 'Total participaciones' : 'Total shares'}</span>
        <span>{totalPercentage % 1 === 0 ? totalPercentage.toFixed(0) : totalPercentage.toFixed(2)}%</span>
      </div>

      {/* Add socio */}
      <button
        type="button"
        onClick={addSocio}
        className="flex items-center justify-center gap-2 h-10 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-sm text-gray-600 dark:text-gray-400 hover:border-candosa-brand hover:text-candosa-brand transition-all"
      >
        <Plus size={15} />
        {language === 'es' ? 'Añadir socio' : 'Add shareholder'}
      </button>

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
