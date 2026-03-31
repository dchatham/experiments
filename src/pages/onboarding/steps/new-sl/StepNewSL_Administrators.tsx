import { Plus, Trash2, User, Users, UserCheck } from 'lucide-react';
import { useOnboardingStore, GovernanceType } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

const GOVERNANCE_OPTIONS: { value: GovernanceType; label: string; labelEn: string; desc: string; descEn: string; icon: React.ReactNode }[] = [
  {
    value: 'sole',
    label: 'Administrador único',
    labelEn: 'Sole administrator',
    desc: 'Una persona toma todas las decisiones.',
    descEn: 'One person makes all decisions.',
    icon: <UserCheck size={16} />,
  },
  {
    value: 'solidary',
    label: 'Administradores solidarios',
    labelEn: 'Joint and several administrators',
    desc: 'Cada administrador puede actuar de forma independiente.',
    descEn: 'Each administrator can act independently.',
    icon: <Users size={16} />,
  },
  {
    value: 'joint',
    label: 'Administradores mancomunados',
    labelEn: 'Joint administrators',
    desc: 'Todos los administradores deben actuar conjuntamente.',
    descEn: 'All administrators must act jointly.',
    icon: <Users size={16} />,
  },
];

export function StepNewSL_Administrators({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const updateAdmin = (index: number, value: string) => {
    const updated = [...formData.administrators];
    updated[index] = value;
    updateFormData({ administrators: updated });
  };

  const addAdmin = () => {
    updateFormData({ administrators: [...formData.administrators, ''] });
  };

  const removeAdmin = (index: number) => {
    if (formData.administrators.length === 1) return;
    updateFormData({ administrators: formData.administrators.filter((_, i) => i !== index) });
  };

  const isValid =
    formData.governanceType !== null &&
    formData.administrators.every((a) => a.trim().length > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Administración de la sociedad' : 'Company administration'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Define cómo se gestionará la empresa y quiénes son los administradores.'
            : 'Define how the company will be managed and who the administrators are.'}
        </p>
      </div>

      {/* Governance type */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Tipo de administración' : 'Administration type'}
        </p>
        <div className="flex flex-col gap-2">
          {GOVERNANCE_OPTIONS.map(({ value, label, labelEn, desc, descEn, icon }) => {
            const selected = formData.governanceType === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  updateFormData({ governanceType: value });
                  // Sole admin: keep only 1 entry
                  if (value === 'sole') {
                    updateFormData({ administrators: [formData.administrators[0] ?? ''] });
                  }
                }}
                className={[
                  'flex items-start gap-3 p-3 rounded-xl border text-left transition-all',
                  selected
                    ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300',
                ].join(' ')}
              >
                <div
                  className={[
                    'mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                    selected ? 'border-candosa-brand' : 'border-gray-300 dark:border-gray-500',
                  ].join(' ')}
                >
                  {selected && <div className="w-2 h-2 rounded-full bg-candosa-brand" />}
                </div>
                <span className={selected ? 'text-candosa-brand' : 'text-gray-400 dark:text-gray-500'}>{icon}</span>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === 'es' ? label : labelEn}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    {language === 'es' ? desc : descEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Admin names */}
      {formData.governanceType && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? 'Nombre(s) del/los administrador(es)' : 'Administrator name(s)'}
          </p>
          <div className="flex flex-col gap-2">
            {formData.administrators.map((admin, i) => (
              <div key={i} className="flex gap-2">
                <div className="relative flex-1">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder={language === 'es' ? `Administrador ${i + 1}` : `Administrator ${i + 1}`}
                    value={admin}
                    onChange={(e) => updateAdmin(i, e.target.value)}
                    className="h-10 pl-8 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
                  />
                </div>
                {formData.governanceType !== 'sole' && formData.administrators.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAdmin(i)}
                    className="text-gray-400 hover:text-red-500 transition-colors px-2"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {formData.governanceType !== 'sole' && (
            <button
              type="button"
              onClick={addAdmin}
              className="flex items-center gap-1.5 mt-1 text-sm text-gray-500 hover:text-candosa-brand transition-colors"
            >
              <Plus size={14} />
              {language === 'es' ? 'Añadir administrador' : 'Add administrator'}
            </button>
          )}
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
