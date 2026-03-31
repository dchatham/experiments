import { Briefcase, Info } from 'lucide-react';
import { useOnboardingStore } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepAuto_Employer({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  // Always valid (yes/no required)
  const isValid = formData.hasEmployer !== undefined;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es'
            ? '¿Trabajas también por cuenta ajena?'
            : 'Do you also work as an employee?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Es frecuente ser autónomo y tener también un empleo. Esto afecta a tu cotización en la Seguridad Social.'
            : 'It is common to be self-employed and also have a job. This affects your Social Security contributions.'}
        </p>
      </div>

      {/* Yes / No */}
      <div className="flex gap-2">
        {[
          { value: true, label: language === 'es' ? 'Sí, tengo un empleo' : 'Yes, I have a job' },
          { value: false, label: language === 'es' ? 'No, solo autónomo' : 'No, self-employed only' },
        ].map(({ value, label }) => {
          const selected = formData.hasEmployer === value;
          return (
            <button
              key={String(value)}
              type="button"
              onClick={() => updateFormData({ hasEmployer: value })}
              className={[
                'flex-1 flex items-center justify-center gap-2 h-11 rounded-lg border text-sm font-medium transition-all',
                selected
                  ? 'border-candosa-brand bg-candosa-brand/5 text-candosa-brand dark:bg-candosa-brand/10'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300',
              ].join(' ')}
            >
              {value && <Briefcase size={14} />}
              {label}
            </button>
          );
        })}
      </div>

      {/* Info block depending on answer */}
      {formData.hasEmployer === true && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800">
          <Info size={15} className="text-blue-600 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 dark:text-blue-400">
            {language === 'es'
              ? 'Si tu base de cotización como empleado ya cubre la base mínima, puedes aplicar una reducción en la cuota de autónomos. Nuestro equipo lo gestionará por ti.'
              : 'If your employee contribution base already covers the minimum, you may apply a reduction to the self-employment fee. Our team will handle this for you.'}
          </p>
        </div>
      )}

      {formData.hasEmployer === false && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
          <Info size={15} className="text-gray-500 shrink-0 mt-0.5" />
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {language === 'es'
              ? 'Tu cotización a la Seguridad Social se gestionará íntegramente a través de tu actividad autónoma.'
              : 'Your Social Security contributions will be managed entirely through your self-employed activity.'}
          </p>
        </div>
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
