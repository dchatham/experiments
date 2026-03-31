import { useOnboardingStore } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepAuto_Benefits({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  // Always valid — both are optional yes/no
  const isValid = true;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cobras alguna prestación?' : 'Are you receiving any benefits?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Algunas prestaciones son compatibles con la actividad autónoma. Necesitamos saberlo para asesorarte correctamente.'
            : 'Some benefits are compatible with self-employment. We need to know to advise you correctly.'}
        </p>
      </div>

      {/* Unemployment benefits */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? '¿Cobras el paro (prestación por desempleo)?' : 'Are you receiving unemployment benefit?'}
        </p>
        <div className="flex gap-2">
          {[
            { value: true, label: language === 'es' ? 'Sí' : 'Yes' },
            { value: false, label: language === 'es' ? 'No' : 'No' },
          ].map(({ value, label }) => {
            const selected = formData.hasUnemploymentBenefits === value;
            return (
              <button
                key={String(value)}
                type="button"
                onClick={() => updateFormData({ hasUnemploymentBenefits: value })}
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
        {formData.hasUnemploymentBenefits && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            {language === 'es'
              ? 'Puedes capitalizar tu prestación de paro para financiar tu actividad. Te informaremos de las opciones.'
              : 'You can capitalise your unemployment benefit to fund your activity. We will advise you on the options.'}
          </p>
        )}
      </div>

      {/* Other benefits */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? '¿Cobras otra prestación (incapacidad, maternidad, etc.)?' : 'Are you receiving any other benefit (disability, maternity, etc.)?'}
        </p>
        <div className="flex gap-2">
          {[
            { value: true, label: language === 'es' ? 'Sí' : 'Yes' },
            { value: false, label: language === 'es' ? 'No' : 'No' },
          ].map(({ value, label }) => {
            const selected = formData.hasOtherBenefits === value;
            return (
              <button
                key={String(value)}
                type="button"
                onClick={() => updateFormData({ hasOtherBenefits: value })}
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
        {formData.hasOtherBenefits && (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {language === 'es' ? '¿Cuál?' : 'Which one?'}
            </label>
            <input
              type="text"
              placeholder={language === 'es' ? 'Describe la prestación...' : 'Describe the benefit...'}
              value={formData.otherBenefitsDescription}
              onChange={(e) => updateFormData({ otherBenefitsDescription: e.target.value })}
              className="h-10 px-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
            />
          </div>
        )}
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
