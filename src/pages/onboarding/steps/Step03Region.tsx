import { useOnboardingStore, Region } from '../store';

const REGIONS: { value: Region; label: string; sublabel: string }[] = [
  { value: 'comun', label: 'Régimen común', sublabel: 'Resto de España' },
  { value: 'canarias', label: 'Islas Canarias', sublabel: 'IGIC' },
  { value: 'navarra', label: 'Navarra', sublabel: 'Hacienda Foral' },
  { value: 'pais-vasco', label: 'País Vasco', sublabel: 'Hacienda Foral' },
];

interface Props {
  language?: 'es' | 'en';
}

export function Step03Region({ language = 'es' }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es'
            ? '¿En qué región te encuentras?'
            : 'In which region are you based?'}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {REGIONS.map(({ value, label, sublabel }) => {
          const selected = formData.region === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => updateFormData({ region: value })}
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

              <div className="flex flex-col gap-0.5">
                <span
                  className={[
                    'text-sm font-medium',
                    selected
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-700 dark:text-gray-300',
                  ].join(' ')}
                >
                  {label}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {sublabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
