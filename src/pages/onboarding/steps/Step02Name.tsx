import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOnboardingStore } from '../store';

const schema = z.object({
  firstName: z.string().min(1, 'Campo obligatorio'),
  lastName: z.string().min(1, 'Campo obligatorio'),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function Step02Name({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: formData.firstName, lastName: formData.lastName },
  });

  const onSubmit = (values: FormValues) => {
    updateFormData(values);
    onValid?.();
  };

  return (
    <form id="step-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cómo te llamas?' : 'What is your name?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Dinos cómo debemos llamarte.'
            : 'Tell us how we should call you.'}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {/* First name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? 'Nombre' : 'First name'}
          </label>
          <input
            type="text"
            autoComplete="given-name"
            placeholder={language === 'es' ? 'Nombre' : 'First name'}
            {...register('firstName')}
            className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent transition-shadow"
          />
          {errors.firstName && (
            <p className="text-xs text-red-600">{errors.firstName.message}</p>
          )}
        </div>

        {/* Last name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? 'Apellido(s)' : 'Last name'}
          </label>
          <input
            type="text"
            autoComplete="family-name"
            placeholder={language === 'es' ? 'Apellido(s)' : 'Last name'}
            {...register('lastName')}
            className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent transition-shadow"
          />
          {errors.lastName && (
            <p className="text-xs text-red-600">{errors.lastName.message}</p>
          )}
        </div>
      </div>
    </form>
  );
}
