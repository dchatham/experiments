import { Building2 } from 'lucide-react';
import { useOnboardingStore } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepSL_CompanyName({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const isValid = formData.companyName.trim().length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cuál es el nombre de tu empresa?' : 'What is your company name?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Introduce la denominación social registrada de tu sociedad.'
            : 'Enter the registered corporate name of your company.'}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Denominación social' : 'Corporate name'}
        </label>
        <div className="relative">
          <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={language === 'es' ? 'Acme Solutions S.L.' : 'Acme Solutions S.L.'}
            value={formData.companyName}
            onChange={(e) => updateFormData({ companyName: e.target.value })}
            className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
          />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {language === 'es'
            ? 'Tal y como figura en tu escritura de constitución o CIF.'
            : 'As it appears in your deed of incorporation or tax ID.'}
        </p>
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
