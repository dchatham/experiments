import { Building2, Info } from 'lucide-react';
import { useOnboardingStore } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepNewSL_CompanyNames({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const updateOption = (index: number, value: string) => {
    const updated = [...formData.companyNameOptions];
    updated[index] = value;
    updateFormData({ companyNameOptions: updated });
  };

  const isValid = formData.companyNameOptions.every((v) => v.trim().length > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Elige el nombre de tu S.L.' : 'Choose your company name'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Indica 5 opciones por orden de preferencia. El Registro Mercantil comprobará la disponibilidad.'
            : 'Provide 5 options in order of preference. The Companies Registry will check availability.'}
        </p>
      </div>

      {/* Info box */}
      <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800">
        <Info size={15} className="text-blue-600 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700 dark:text-blue-400">
          {language === 'es'
            ? 'El nombre debe incluir "S.L." o "Sociedad Limitada" al final. No uses marcas registradas de terceros.'
            : 'The name must end with "S.L." or "Sociedad Limitada". Do not use third-party registered trademarks.'}
        </p>
      </div>

      {/* 5 name inputs */}
      <div className="flex flex-col gap-3">
        {formData.companyNameOptions.map((value, i) => (
          <div key={i} className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
              {language === 'es' ? `Opción ${i + 1}${i === 0 ? ' (preferida)' : ''}` : `Option ${i + 1}${i === 0 ? ' (preferred)' : ''}`}
            </label>
            <div className="relative">
              <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={i === 0 ? (language === 'es' ? 'Mi Empresa S.L.' : 'My Company S.L.') : ''}
                value={value}
                onChange={(e) => updateOption(i, e.target.value)}
                className="h-10 pl-8 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
              />
            </div>
          </div>
        ))}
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
