import { useOnboardingStore } from '../../store';

type EmployeesMode = 'existing' | 'creating';

interface Props {
  language?: 'es' | 'en';
  mode?: EmployeesMode;
  onValid?: () => void;
}

function YesNo({ question, value, onChange }: { question: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{question}</p>
      <div className="flex gap-2">
        {(['Sí', 'No'] as const).map((label) => {
          const v = label === 'Sí';
          return (
            <button
              key={label}
              type="button"
              onClick={() => onChange(v)}
              className={[
                'h-9 px-5 rounded-lg border text-sm font-medium transition-colors',
                value === v
                  ? 'bg-candosa-brand border-candosa-brand text-white'
                  : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300',
              ].join(' ')}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StepEmployees({ language = 'es', mode = 'existing', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const isCreating = mode === 'creating';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Empleados' : 'Employees'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? isCreating
              ? 'Cuéntanos si planeas tener empleados en tu empresa.'
              : 'Cuéntanos sobre los empleados de tu empresa.'
            : isCreating
            ? 'Tell us if you plan to have employees in your company.'
            : 'Tell us about your company employees.'}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {isCreating ? (
          <>
            <YesNo
              question={language === 'es' ? '¿Planeas tener empleados?' : 'Do you plan to have employees?'}
              value={formData.planningEmployees}
              onChange={(v) => updateFormData({ planningEmployees: v })}
            />
            {formData.planningEmployees && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === 'es' ? '¿Cuántos empleados?' : 'How many employees?'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="1"
                    value={formData.employeeCount}
                    onChange={(e) => updateFormData({ employeeCount: e.target.value })}
                    className="h-11 px-3.5 w-32 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === 'es' ? '¿A partir de cuándo?' : 'From when?'}
                  </label>
                  <input
                    type="date"
                    value={formData.employeesFrom}
                    onChange={(e) => updateFormData({ employeesFrom: e.target.value })}
                    className="h-11 px-3.5 w-48 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
                  />
                </div>

                <YesNo
                  question={language === 'es' ? '¿Los necesitas en nómina?' : 'Do you need them on payroll?'}
                  value={formData.needsPayroll}
                  onChange={(v) => updateFormData({ needsPayroll: v })}
                />
              </>
            )}
          </>
        ) : (
          <>
            <YesNo
              question={language === 'es' ? '¿Tienes empleados?' : 'Do you have employees?'}
              value={formData.hasEmployees}
              onChange={(v) => updateFormData({ hasEmployees: v })}
            />
            {formData.hasEmployees && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {language === 'es' ? '¿Cuántos empleados tienes?' : 'How many employees do you have?'}
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="1"
                  value={formData.employeeCount}
                  onChange={(e) => updateFormData({ employeeCount: e.target.value })}
                  className="h-11 px-3.5 w-32 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
                />
              </div>
            )}
          </>
        )}
      </div>

      <form id="step-form" onSubmit={(e) => { e.preventDefault(); onValid?.(); }} />
    </div>
  );
}
