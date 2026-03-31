import { Calendar } from 'lucide-react';
import { useOnboardingStore } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepAuto_RegistrationDate({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const isValid = formData.registrationDate.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cuándo te diste de alta?' : 'When did you register as self-employed?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'La fecha de alta en el Censo de Empresarios (Modelo 036/037) ante la AEAT.'
            : 'The date of registration in the Entrepreneurs Registry (Form 036/037) with the tax authority.'}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Fecha de alta como autónomo' : 'Self-employment registration date'}
        </label>
        <div className="relative">
          <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="date"
            value={formData.registrationDate}
            onChange={(e) => updateFormData({ registrationDate: e.target.value })}
            max={new Date().toISOString().split('T')[0]}
            className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
          />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {language === 'es'
            ? 'La encontrarás en tu Modelo 036 o en el portal de la AEAT.'
            : 'You can find it in your Form 036 or on the tax authority portal.'}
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
