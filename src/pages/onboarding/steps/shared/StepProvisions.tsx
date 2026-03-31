import { Check, TrendingUp, ShoppingCart, Briefcase, Globe, MapPin, Users } from 'lucide-react';
import { useOnboardingStore, type ActivityType, type ClientType, type ActivityArea } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

function ChipGroup<T extends string>({
  question,
  hint,
  options,
  values,
  onToggle,
  language,
}: {
  question: string;
  hint: string;
  options: { value: T; label: string; labelEn: string; icon: React.ReactNode }[];
  values: T[];
  onToggle: (v: T) => void;
  language: 'es' | 'en';
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{question}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{hint}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value, label, labelEn, icon }) => {
          const selected = values.includes(value);
          return (
            <button
              key={value}
              type="button"
              onClick={() => onToggle(value)}
              className={[
                'flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-sm font-medium transition-all',
                selected
                  ? 'border-candosa-brand bg-candosa-brand text-white dark:border-candosa-brand dark:bg-candosa-brand'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600',
              ].join(' ')}
            >
              {selected
                ? <Check size={13} className="shrink-0" />
                : <span className={selected ? 'text-white' : 'text-gray-400 dark:text-gray-500'}>{icon}</span>
              }
              {language === 'es' ? label : labelEn}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StepProvisions({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const toggle = <T extends string>(field: 'activityType' | 'clientType' | 'activityArea', value: T) => {
    const current = formData[field] as T[];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    updateFormData({ [field]: next });
  };

  const activityOptions: { value: ActivityType; label: string; labelEn: string; icon: React.ReactNode }[] = [
    { value: 'goods', label: 'Venta de bienes / productos', labelEn: 'Sale of goods / products', icon: <ShoppingCart size={14} /> },
    { value: 'services', label: 'Prestación de servicios', labelEn: 'Provision of services', icon: <Briefcase size={14} /> },
  ];

  const clientOptions: { value: ClientType; label: string; labelEn: string; icon: React.ReactNode }[] = [
    { value: 'b2b', label: 'Empresas (B2B)', labelEn: 'Businesses (B2B)', icon: <Users size={14} /> },
    { value: 'b2c', label: 'Particulares (B2C)', labelEn: 'Consumers (B2C)', icon: <Users size={14} /> },
  ];

  const areaOptions: { value: ActivityArea; label: string; labelEn: string; icon: React.ReactNode }[] = [
    { value: 'spain', label: 'España', labelEn: 'Spain', icon: <MapPin size={14} /> },
    { value: 'eu', label: 'Unión Europea', labelEn: 'European Union', icon: <Globe size={14} /> },
    { value: 'worldwide', label: 'Internacional / Global', labelEn: 'International / Global', icon: <Globe size={14} /> },
  ];

  const isValid =
    formData.estimatedBenefit.length > 0 &&
    formData.activityType.length > 0 &&
    formData.clientType.length > 0 &&
    formData.activityArea.length > 0;

  const hint = language === 'es' ? 'Selecciona todo lo que aplique' : 'Select all that apply';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Tu actividad económica' : 'Your economic activity'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Esta información nos ayuda a preparar tus declaraciones fiscales correctamente.'
            : 'This information helps us prepare your tax filings correctly.'}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {/* Estimated benefit */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? 'Beneficio neto estimado (€/año)' : 'Estimated net benefit (€/year)'}
          </label>
          <div className="relative">
            <TrendingUp size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              inputMode="numeric"
              placeholder="30.000"
              value={formData.estimatedBenefit}
              onChange={(e) => updateFormData({ estimatedBenefit: e.target.value })}
              className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {language === 'es'
              ? 'Aproximado — se usará para calcular retenciones y pagos fraccionados.'
              : 'Approximate — used to calculate withholdings and instalment payments.'}
          </p>
        </div>

        <ChipGroup
          question={language === 'es' ? 'Tipo de actividad' : 'Activity type'}
          hint={hint}
          options={activityOptions}
          values={formData.activityType}
          onToggle={(v) => toggle('activityType', v)}
          language={language}
        />

        <ChipGroup
          question={language === 'es' ? 'Tipo de clientes' : 'Client type'}
          hint={hint}
          options={clientOptions}
          values={formData.clientType}
          onToggle={(v) => toggle('clientType', v)}
          language={language}
        />

        <ChipGroup
          question={language === 'es' ? 'Ámbito de actividad' : 'Area of activity'}
          hint={hint}
          options={areaOptions}
          values={formData.activityArea}
          onToggle={(v) => toggle('activityArea', v)}
          language={language}
        />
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
