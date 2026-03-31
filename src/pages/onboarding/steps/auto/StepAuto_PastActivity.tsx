import { Calendar } from 'lucide-react';
import { useOnboardingStore } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepAuto_PastActivity({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const isValid =
    formData.wasAutonomoBefore !== null &&
    (!formData.wasAutonomoBefore || formData.previousAutonomoDate.length > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Has sido autónomo antes?' : 'Have you been self-employed before?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Si ya has sido autónomo en el pasado, puede afectar a tu cuota y a las bonificaciones disponibles.'
            : 'If you have been self-employed before, it may affect your fee and available bonuses.'}
        </p>
      </div>

      {/* Yes / No */}
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          {[
            { value: true, label: language === 'es' ? 'Sí' : 'Yes' },
            { value: false, label: language === 'es' ? 'No' : 'No' },
          ].map(({ value, label }) => {
            const selected = formData.wasAutonomoBefore === value;
            return (
              <button
                key={String(value)}
                type="button"
                onClick={() => updateFormData({ wasAutonomoBefore: value })}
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
      </div>

      {/* Previous date (shown if yes) */}
      {formData.wasAutonomoBefore && (
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? '¿Cuándo fue tu última baja como autónomo?' : 'When was your last deregistration as self-employed?'}
          </label>
          <div className="relative">
            <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="date"
              value={formData.previousAutonomoDate}
              onChange={(e) => updateFormData({ previousAutonomoDate: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {language === 'es'
              ? 'Necesario para calcular si tienes derecho a la tarifa plana o bonificación.'
              : 'Needed to calculate if you qualify for the flat rate or bonus.'}
          </p>
        </div>
      )}

      {/* Info if no */}
      {formData.wasAutonomoBefore === false && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800">
          <p className="text-sm text-emerald-700 dark:text-emerald-400">
            {language === 'es'
              ? '¡Perfecto! Como es tu primera actividad, es posible que tengas acceso a bonificaciones en la cuota de autónomos.'
              : 'Great! Since this is your first activity, you may qualify for self-employment fee bonuses.'}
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
