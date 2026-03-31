import { Briefcase, Building2, UserCheck, Building } from 'lucide-react';
import { useOnboardingStore, Plan } from '../store';

const PLANS: {
  value: Plan;
  icon: React.ReactNode;
  label: string;
  labelEs: string;
  description: string;
  descriptionEs: string;
}[] = [
  {
    value: 'alta-autonomo',
    icon: <UserCheck size={20} />,
    label: 'Alta de Autónomo',
    labelEs: 'Alta de Autónomo',
    description: 'I want to register as self-employed',
    descriptionEs: 'Quiero darme de alta como autónomo',
  },
  {
    value: 'alta-sl',
    icon: <Building2 size={20} />,
    label: 'Alta de SL',
    labelEs: 'Alta de SL',
    description: 'I want to register a company',
    descriptionEs: 'Quiero constituir una Sociedad Limitada',
  },
  {
    value: 'existing-autonomo',
    icon: <Briefcase size={20} />,
    label: 'Existing Autónomo',
    labelEs: 'Autónomo existente',
    description: "I'm already self-employed and want to change gestor",
    descriptionEs: 'Ya soy autónomo y quiero cambiar de gestor',
  },
  {
    value: 'existing-sl',
    icon: <Building size={20} />,
    label: 'Existing SL',
    labelEs: 'SL existente',
    description: 'I already have an SL and want to change gestor',
    descriptionEs: 'Ya tengo una SL y quiero cambiar de gestor',
  },
];

interface Props {
  language?: 'es' | 'en';
}

export function Step04Plan({ language = 'es' }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Qué quieres hacer?' : 'What do you want to do?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Cuéntanos cuál es tu situación.'
            : 'Tell us what your situation is.'}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {PLANS.map(({ value, icon, label, labelEs, description, descriptionEs }) => {
          const selected = formData.plan === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => updateFormData({ plan: value })}
              className={[
                'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                selected
                  ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600',
              ].join(' ')}
            >
              {/* Radio circle */}
              <div
                className={[
                  'mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors',
                  selected
                    ? 'border-candosa-brand'
                    : 'border-gray-300 dark:border-gray-600',
                ].join(' ')}
              >
                {selected && (
                  <div className="w-2 h-2 rounded-full bg-candosa-brand" />
                )}
              </div>

              {/* Icon */}
              <div
                className={[
                  'mt-0.5 shrink-0 transition-colors',
                  selected ? 'text-candosa-brand' : 'text-gray-400 dark:text-gray-500',
                ].join(' ')}
              >
                {icon}
              </div>

              <div className="flex flex-col gap-0.5">
                <span
                  className={[
                    'text-sm font-medium',
                    selected
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-700 dark:text-gray-300',
                  ].join(' ')}
                >
                  {language === 'es' ? labelEs : label}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {language === 'es' ? descriptionEs : description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
