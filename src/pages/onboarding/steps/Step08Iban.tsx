import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOnboardingStore } from '../store';

// Spanish IBAN: ES + 22 digits = 24 chars
const ibanRegex = /^ES\d{22}$/;

const schema = z.object({
  iban: z
    .string()
    .min(1, 'Campo obligatorio')
    .refine((v) => ibanRegex.test(v.replace(/\s/g, '').toUpperCase()), {
      message: 'IBAN español inválido (formato: ES + 22 dígitos)',
    }),
  ibanDirectDebit: z.boolean().refine((v) => v, {
    message: 'Debes autorizar el débito directo',
  }),
  ibanOwner: z.boolean().refine((v) => v, {
    message: 'Debes confirmar que eres el titular',
  }),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function Step08Iban({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      iban: formData.iban,
      ibanDirectDebit: formData.ibanDirectDebit,
      ibanOwner: formData.ibanOwner,
    },
  });

  const onSubmit = (values: FormValues) => {
    updateFormData(values);
    onValid?.();
  };

  // Format IBAN as user types (groups of 4)
  const handleIbanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\s/g, '').toUpperCase().slice(0, 24);
    const formatted = raw.match(/.{1,4}/g)?.join(' ') ?? raw;
    setValue('iban', raw);
    e.target.value = formatted;
  };

  return (
    <form id="step-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Tu cuenta bancaria' : 'Your bank account'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Usaremos esta cuenta para domiciliar tus cuotas de autónomo y gestiones fiscales.'
            : 'We will use this account to direct-debit your autónomo fees and tax payments.'}
        </p>
      </div>

      {/* IBAN input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">IBAN</label>
        <input
          type="text"
          defaultValue={formData.iban.match(/.{1,4}/g)?.join(' ') ?? formData.iban}
          placeholder="ES12 3456 7890 1234 5678 9012"
          onChange={handleIbanChange}
          className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
        />
        {/* Hidden real field for react-hook-form */}
        <input type="hidden" {...register('iban')} />
        {errors.iban && <p className="text-xs text-red-600">{errors.iban.message}</p>}
      </div>

      {/* Checkboxes */}
      <div className="flex flex-col gap-3">
        <Checkbox
          id="ibanDirectDebit"
          label={
            language === 'es'
              ? 'Acepto la domiciliación bancaria para la Seguridad Social y la Agencia Tributaria.'
              : 'I accept the banking domiciliation for Seguridad Social and Agencia Tributaria.'
          }
          checked={watch('ibanDirectDebit')}
          onChange={(v) => setValue('ibanDirectDebit', v, { shouldValidate: true })}
          error={errors.ibanDirectDebit?.message}
        />
        <Checkbox
          id="ibanOwner"
          label={
            language === 'es'
              ? 'Confirmo que soy el titular de esta cuenta bancaria.'
              : 'I confirm I am the owner of this bank account.'
          }
          checked={watch('ibanOwner')}
          onChange={(v) => setValue('ibanOwner', v, { shouldValidate: true })}
          error={errors.ibanOwner?.message}
        />
      </div>
    </form>
  );
}

function Checkbox({
  id,
  label,
  checked,
  onChange,
  error,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex items-start gap-3 cursor-pointer group">
        <div
          onClick={() => onChange(!checked)}
          className={[
            'mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer',
            checked
              ? 'bg-candosa-brand border-candosa-brand'
              : 'border-gray-300 dark:border-gray-600 group-hover:border-candosa-brand',
          ].join(' ')}
        >
          {checked && (
            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 10">
              <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
      </label>
      {error && <p className="text-xs text-red-600 ml-7">{error}</p>}
    </div>
  );
}
