import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { useOnboardingStore, MaritalRegime } from '../store';
import { UploadZone, OcrResult, type UploadState } from '../components/UploadZone';

type MaritalState = 'status' | 'regime' | 'spouse-id';

const REGIMES: { value: MaritalRegime; label: string; labelEs: string; desc: string; descEs: string }[] = [
  {
    value: 'separacion-bienes',
    label: 'Separation of assets',
    labelEs: 'Separación de bienes',
    desc: 'Each spouse keeps their own assets and debts',
    descEs: 'Cada cónyuge conserva sus propios bienes y deudas',
  },
  {
    value: 'gananciales',
    label: 'Community property',
    labelEs: 'Sociedad de gananciales',
    desc: 'Assets acquired during marriage are shared',
    descEs: 'Los bienes adquiridos durante el matrimonio son comunes',
  },
  {
    value: 'participacion',
    label: 'Participation regime',
    labelEs: 'Régimen de participación',
    desc: 'Each manages own assets, profit-sharing on dissolution',
    descEs: 'Gestión separada con participación en ganancias al disolverse',
  },
];

const MOCK_SPOUSE_OCR = { name: 'Carlos Martínez Ruiz', dob: '22/07/1985' };

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
  onCanAdvance?: (can: boolean) => void;
}

export function Step10MaritalStatus({ language = 'es', onValid, onCanAdvance }: Props) {
  const { formData, updateFormData } = useOnboardingStore();
  const [screen, setScreen] = useState<MaritalState>('status');
  const [spouseFront, setSpouseFront] = useState<UploadState>('idle');

  useEffect(() => {
    if (screen === 'status') onCanAdvance?.(formData.isMarried !== undefined);
    else if (screen === 'regime') onCanAdvance?.(!!formData.maritalRegime);
    else if (screen === 'spouse-id') onCanAdvance?.(spouseFront === 'done');
  }, [screen, formData.isMarried, formData.maritalRegime, spouseFront]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSpouseUpload = () => {
    setSpouseFront('scanning');
    setTimeout(() => {
      setSpouseFront('done');
      updateFormData({ spouseIdExtracted: MOCK_SPOUSE_OCR });
    }, 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (screen === 'status') {
      if (formData.isMarried === undefined) return;
      if (formData.isMarried) setScreen('regime');
      else onValid?.();
    } else if (screen === 'regime') {
      if (!formData.maritalRegime) return;
      if (formData.maritalRegime === 'gananciales') setScreen('spouse-id');
      else onValid?.();
    } else if (screen === 'spouse-id') {
      if (spouseFront !== 'done') return;
      onValid?.();
    }
  };

  // ── Screen: married or not ─────────────────────────────────────────────────
  const statusContent = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Estás casado/a?' : 'Are you married?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Esto afecta a la declaración de la renta y posibles deducciones.'
            : 'This affects your income tax return and potential deductions.'}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {([
          { value: true,  label: language === 'es' ? 'Sí, estoy casado/a' : 'Yes, I am married' },
          { value: false, label: language === 'es' ? 'No, estoy soltero/a o divorciado/a' : 'No, I am single or divorced' },
        ] as { value: boolean; label: string }[]).map(({ value, label }) => {
          const selected = formData.isMarried === value;
          return (
            <button
              key={String(value)}
              type="button"
              onClick={() => updateFormData({ isMarried: value })}
              className={[
                'flex items-center gap-3 p-4 rounded-xl border text-left transition-all',
                selected
                  ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600',
              ].join(' ')}
            >
              <div className={[
                'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                selected ? 'border-candosa-brand' : 'border-gray-300 dark:border-gray-600',
              ].join(' ')}>
                {selected && <div className="w-2 h-2 rounded-full bg-candosa-brand" />}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900 dark:text-white">{label}</span>
                {value && <Heart size={16} className="text-rose-400 shrink-0" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  // ── Screen: select regime ──────────────────────────────────────────────────
  const regimeContent = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cuál es tu régimen matrimonial?' : 'What is your marital regime?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Si no estás seguro, consulta tu escritura de capitulaciones o pregunta a nuestro equipo.'
            : "If you're unsure, check your marriage agreement or ask our team."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {REGIMES.map(({ value, label, labelEs, desc, descEs }) => {
          const selected = formData.maritalRegime === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => updateFormData({ maritalRegime: value })}
              className={[
                'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                selected
                  ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300',
              ].join(' ')}
            >
              <div className={[
                'mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                selected ? 'border-candosa-brand' : 'border-gray-300 dark:border-gray-600',
              ].join(' ')}>
                {selected && <div className="w-2 h-2 rounded-full bg-candosa-brand" />}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {language === 'es' ? labelEs : label}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {language === 'es' ? descEs : desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
        {language === 'es'
          ? '⚠️ Si tienes régimen de gananciales, necesitaremos el DNI de tu cónyuge.'
          : "⚠️ If you have community property, we will need your spouse's ID."}
      </p>
    </div>
  );

  // ── Screen: spouse ID upload ───────────────────────────────────────────────
  const spouseContent = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'DNI de tu cónyuge' : "Your spouse's ID"}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Con régimen de gananciales necesitamos identificar a tu cónyuge para la declaración conjunta.'
            : 'With community property we need to identify your spouse for the joint tax return.'}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Cara delantera del DNI' : 'Front of ID card'}
        </span>
        <UploadZone
          label={language === 'es' ? 'Cara delantera del DNI' : 'Front of ID card'}
          state={spouseFront}
          language={language}
          onUpload={handleSpouseUpload}
          onReset={() => {
            setSpouseFront('idle');
            updateFormData({ spouseIdExtracted: { name: '', dob: '' } });
          }}
        />
      </div>

      {spouseFront === 'done' && formData.spouseIdExtracted.name && (
        <OcrResult
          language={language}
          fields={formData.spouseIdExtracted}
          onChangeField={(key, val) =>
            updateFormData({ spouseIdExtracted: { ...formData.spouseIdExtracted, [key]: val } })
          }
        />
      )}
    </div>
  );

  return (
    <form id="step-form" onSubmit={handleSubmit}>
      {screen === 'status' && statusContent}
      {screen === 'regime' && regimeContent}
      {screen === 'spouse-id' && spouseContent}
    </form>
  );
}
