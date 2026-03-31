import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { useOnboardingStore } from '../store';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function Step01Auth({ language = 'es', onValid }: Props) {
  const { formData, updateFormData, setLoggedIn } = useOnboardingStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: formData.email, password: '' },
  });

  const onSubmit = (values: FormValues) => {
    updateFormData({ email: values.email });
    setLoggedIn(true);
    onValid?.();
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 p-8 flex flex-col items-center">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 overflow-hidden shrink-0">
            <img
              src={new URL('../../../images/candosa_logo_dark.svg', import.meta.url).href}
              alt=""
              className="h-7 max-w-none dark:hidden"
            />
            <img
              src={new URL('../../../images/candosa_logo.svg', import.meta.url).href}
              alt=""
              className="h-7 max-w-none hidden dark:block"
            />
          </div>
          <span className="text-gray-900 dark:text-white font-semibold text-lg">Candosa</span>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mt-4">
          {language === 'es' ? 'Bienvenido' : 'Welcome'}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
          {language === 'es'
            ? 'Inicia sesión en Candosa para continuar.'
            : 'Log in to Candosa to continue.'}
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="w-full mt-6 flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
              {language === 'es' ? 'Correo electrónico' : 'Email address'}
            </label>
            <input
              type="email"
              autoComplete="email"
              placeholder="user@domain.com"
              {...register('email')}
              className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent transition-shadow"
            />
            {errors.email && (
              <p className="text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
              {language === 'es' ? 'Contraseña' : 'Password'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                placeholder={language === 'es' ? 'Contraseña' : 'Password'}
                {...register('password')}
                className="w-full h-11 px-3.5 pr-10 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent transition-shadow"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          {/* Forgot password */}
          {!isSignUp && (
            <a href="#" className="text-xs font-medium text-gray-700 dark:text-gray-300 underline underline-offset-2 hover:text-candosa-brand w-fit">
              {language === 'es' ? '¿Olvidaste tu contraseña?' : 'Forgot password?'}
            </a>
          )}

          {/* Continue button */}
          <button
            type="submit"
            className="w-full h-11 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm mt-1"
          >
            {language === 'es' ? 'Continuar' : 'Continue'}
          </button>
        </form>

        {/* Sign up / Log in toggle */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
          {isSignUp
            ? (language === 'es' ? '¿Ya tienes una cuenta? ' : 'Already have an account? ')
            : (language === 'es' ? '¿No tienes una cuenta? ' : "Don't have an account? ")}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="font-medium text-gray-900 dark:text-white underline underline-offset-2 hover:text-candosa-brand"
          >
            {isSignUp
              ? (language === 'es' ? 'Iniciar sesión' : 'Log in')
              : (language === 'es' ? 'Registrarse' : 'Sign up')}
          </button>
        </p>

        {/* OR divider */}
        <div className="flex items-center gap-3 w-full mt-5">
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          <span className="text-xs text-gray-400 dark:text-gray-500 uppercase">
            {language === 'es' ? 'O' : 'OR'}
          </span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
        </div>

        {/* Social login buttons */}
        <div className="w-full mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              updateFormData({ email: 'user@dropbox.com' });
              setLoggedIn(true);
              onValid?.();
            }}
            className="w-full h-11 flex items-center justify-center gap-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L6 5.5L12 9L18 5.5L12 2Z" fill="#0061FF" />
              <path d="M6 5.5L0 9L6 12.5L12 9L6 5.5Z" fill="#0061FF" />
              <path d="M12 9L6 12.5L12 16L18 12.5L12 9Z" fill="#0061FF" />
              <path d="M18 5.5L12 9L18 12.5L24 9L18 5.5Z" fill="#0061FF" />
              <path d="M6 14L0 17.5L6 21L12 17.5L6 14Z" fill="#0061FF" />
              <path d="M18 14L12 17.5L18 21L24 17.5L18 14Z" fill="#0061FF" />
            </svg>
            {language === 'es' ? 'Continuar con Dropbox' : 'Continue with Dropbox'}
          </button>

          <button
            type="button"
            onClick={() => {
              updateFormData({ email: 'user@google.com' });
              setLoggedIn(true);
              onValid?.();
            }}
            className="w-full h-11 flex items-center justify-center gap-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            {language === 'es' ? 'Continuar con Google' : 'Continue with Google'}
          </button>
        </div>
      </div>
    </div>
  );
}
