import { useOnboardingStore, type Gender } from '../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

const GENDER_OPTIONS: { value: Gender; es: string; en: string }[] = [
  { value: 'male',   es: 'Hombre',      en: 'Male' },
  { value: 'female', es: 'Mujer',        en: 'Female' },
  { value: 'other',  es: 'Otro / N/A',   en: 'Other / N/A' },
];

export function StepPersonalData({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const inputCls =
    'h-11 px-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent';
  const labelCls = 'text-sm font-medium text-gray-700 dark:text-gray-300';

  const isValid =
    formData.dob.length > 0 &&
    formData.gender !== null &&
    formData.nationality.trim().length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Datos personales' : 'Personal details'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Necesitamos estos datos para gestionar tu alta correctamente.'
            : 'We need this information to process your registration correctly.'}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {/* Date of birth */}
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>
            {language === 'es' ? 'Fecha de nacimiento' : 'Date of birth'}
          </label>
          <input
            type="date"
            value={formData.dob}
            onChange={(e) => updateFormData({ dob: e.target.value })}
            className={inputCls}
          />
        </div>

        {/* Gender */}
        <div className="flex flex-col gap-2">
          <p className={labelCls}>
            {language === 'es' ? 'Género' : 'Gender'}
          </p>
          <div className="flex gap-2 flex-wrap">
            {GENDER_OPTIONS.map(({ value, es, en }) => (
              <button
                key={value}
                type="button"
                onClick={() => updateFormData({ gender: value })}
                className={[
                  'h-10 px-5 rounded-lg border text-sm font-medium transition-colors',
                  formData.gender === value
                    ? 'bg-candosa-brand border-candosa-brand text-white'
                    : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300',
                ].join(' ')}
              >
                {language === 'es' ? es : en}
              </button>
            ))}
          </div>
        </div>

        {/* Nationality */}
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>
            {language === 'es' ? 'Nacionalidad' : 'Nationality'}
          </label>
          <input
            type="text"
            value={formData.nationality}
            onChange={(e) => updateFormData({ nationality: e.target.value })}
            placeholder={language === 'es' ? 'Ej: Española' : 'E.g. Spanish'}
            className={inputCls}
          />
        </div>
      </div>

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
