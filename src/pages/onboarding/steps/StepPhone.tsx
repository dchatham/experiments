import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, MessageCircle } from 'lucide-react';
import { useOnboardingStore } from '../store';

const schema = z.object({
  phone: z
    .string()
    .min(9, 'Mínimo 9 dígitos / Minimum 9 digits')
    .regex(/^[+\d\s\-()]+$/, 'Número no válido / Invalid number'),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepPhone({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: formData.phone },
  });

  const onSubmit = (values: FormValues) => {
    updateFormData({ phone: values.phone });
    onValid?.();
  };

  return (
    <form id="step-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cuál es tu número de WhatsApp?' : 'What is your WhatsApp number?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Usaremos este número para enviarte notificaciones y documentos importantes por WhatsApp.'
            : 'We will use this number to send you important notifications and documents via WhatsApp.'}
        </p>
      </div>

      {/* WhatsApp context note */}
      <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800">
        <MessageCircle size={15} className="text-emerald-600 shrink-0 mt-0.5" />
        <p className="text-xs text-emerald-700 dark:text-emerald-400">
          {language === 'es'
            ? 'Asegúrate de que este número tiene WhatsApp activo. Es el canal principal que usa Candosa para comunicarse contigo.'
            : 'Make sure this number has an active WhatsApp. It is the main channel Candosa uses to communicate with you.'}
        </p>
      </div>

      {/* Phone input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Número de WhatsApp' : 'WhatsApp number'}
        </label>
        <div className="relative">
          <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="tel"
            autoComplete="tel"
            placeholder={language === 'es' ? '+34 600 000 000' : '+34 600 000 000'}
            {...register('phone')}
            className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent transition-shadow"
          />
        </div>
        {errors.phone && (
          <p className="text-xs text-red-600">{errors.phone.message}</p>
        )}
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {language === 'es'
            ? 'Incluye el prefijo internacional si es un número extranjero (ej. +44, +33).'
            : 'Include the international prefix if it is a foreign number (e.g. +44, +33).'}
        </p>
      </div>
    </form>
  );
}
