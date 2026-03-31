import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOnboardingStore } from '../store';

// Spanish SS number: 12 digits
const ssRegex = /^\d{12}$/;

const schema = z.discriminatedUnion('noSocialSecurity', [
  z.object({
    noSocialSecurity: z.literal(false),
    socialSecurity: z
      .string()
      .min(1, 'Campo obligatorio')
      .refine((v) => ssRegex.test(v.replace(/\s/g, '')), {
        message: 'Número de Seguridad Social inválido (12 dígitos)',
      }),
  }),
  z.object({
    noSocialSecurity: z.literal(true),
    socialSecurity: z.string().optional(),
  }),
]);

type FormValues = z.infer<typeof schema>;

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function Step09SocialSecurity({ language = 'es', onValid }: Props) {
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
      socialSecurity: formData.socialSecurity,
      noSocialSecurity: formData.noSocialSecurity,
    } as FormValues,
  });

  const noSS = watch('noSocialSecurity');
  // noSS === undefined means no selection yet
  const knowsIt = noSS === false;
  const doesntKnow = noSS === true;

  const onSubmit = (values: FormValues) => {
    updateFormData({
      socialSecurity: values.socialSecurity ?? '',
      noSocialSecurity: values.noSocialSecurity,
    });
    onValid?.();
  };

  const radioClass = (selected: boolean) =>
    [
      'flex items-center gap-3 p-4 rounded-xl border text-left transition-all',
      selected
        ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10'
        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600',
    ].join(' ');

  const dotClass = (selected: boolean) =>
    [
      'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
      selected ? 'border-candosa-brand' : 'border-gray-300 dark:border-gray-600',
    ].join(' ');

  return (
    <form id="step-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es'
            ? '¿Conoces tu número de Seguridad Social?'
            : 'Do you know your Social Security number?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Necesitamos tu número de afiliación (NAF) para darte de alta. Si no lo recuerdas, puedes encontrarlo fácilmente en Import@ss.'
            : "We need your número de afiliación (NAF) to register you. If you don't remember it, you can find it easily in Import@ss."}
        </p>
      </div>

      {/* Radio options */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setValue('noSocialSecurity', false as unknown as false, { shouldValidate: true })}
          className={radioClass(knowsIt)}
        >
          <div className={dotClass(knowsIt)}>
            {knowsIt && <div className="w-2 h-2 rounded-full bg-candosa-brand" />}
          </div>
          <span className="text-sm text-gray-900 dark:text-white">
            <span className="font-semibold">{language === 'es' ? 'Sí,' : 'Yes,'}</span>
            {' '}
            {language === 'es' ? 'conozco mi número de Seguridad Social' : 'I know my Social Security number'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setValue('noSocialSecurity', true as unknown as true, { shouldValidate: true })}
          className={radioClass(doesntKnow)}
        >
          <div className={dotClass(doesntKnow)}>
            {doesntKnow && <div className="w-2 h-2 rounded-full bg-candosa-brand" />}
          </div>
          <span className="text-sm text-gray-900 dark:text-white">
            <span className="font-semibold">{language === 'es' ? 'No,' : 'No,'}</span>
            {' '}
            {language === 'es' ? 'no lo recuerdo ahora mismo' : "I don't remember it right now"}
          </span>
        </button>
      </div>

      {/* SS input — only when user knows it */}
      {knowsIt && (
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? 'Número de afiliación (NAF)' : 'Affiliation number (NAF)'}
          </label>
          <input
            type="text"
            placeholder="28 12345678 90"
            {...register('socialSecurity')}
            className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 font-mono focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent transition-shadow"
          />
          {errors && 'socialSecurity' in errors && errors.socialSecurity && (
            <p className="text-xs text-red-600">
              {(errors.socialSecurity as { message?: string }).message}
            </p>
          )}
        </div>
      )}

      {/* Hidden field */}
      <input type="hidden" {...register('noSocialSecurity')} value={String(noSS)} />
    </form>
  );
}
