import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Check, Shield, Lock } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeToggle } from '../components';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

type Lang = 'en' | 'es';
type Mode = 'signup' | 'signin';

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [lang, setLang] = useState<Lang>('en');
  const [mode, setMode] = useState<Mode>('signup');
  const [showPass, setShowPass] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', password: '' });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') {
      navigate('/onboarding-payment');
    } else {
      navigate('/customer-dashboard');
    }
  };

  const T = {
    back:          lang === 'en' ? 'Back'                          : 'Volver',
    tagline:       lang === 'en' ? 'Your Spanish taxes, handled.'  : 'Tus impuestos en España, gestionados.',
    createTab:     lang === 'en' ? 'Create account'                : 'Crear cuenta',
    signinTab:     lang === 'en' ? 'Sign in'                       : 'Iniciar sesión',
    name:          lang === 'en' ? 'Full name'                     : 'Nombre completo',
    email:         lang === 'en' ? 'Work email'                    : 'Email de trabajo',
    company:       lang === 'en' ? 'Company / CIF (optional)'      : 'Empresa / CIF (opcional)',
    password:      lang === 'en' ? 'Password'                      : 'Contraseña',
    submitSignup:  lang === 'en' ? 'Create my account'             : 'Crear mi cuenta',
    submitSignin:  lang === 'en' ? 'Sign in'                       : 'Iniciar sesión',
    switchSignin:  lang === 'en' ? 'Already have an account? Sign in'   : '¿Ya tienes cuenta? Inicia sesión',
    switchSignup:  lang === 'en' ? "Don't have an account? Create one"  : '¿No tienes cuenta? Créala',
    successTitle:  lang === 'en' ? 'Welcome to Candosa! 🎉'        : '¡Bienvenido a Candosa! 🎉',
    successBody:   lang === 'en' ? "Your account is being set up. We'll send a confirmation shortly."
                                  : 'Tu cuenta está siendo configurada. Te enviaremos una confirmación pronto.',
    successBtn:    lang === 'en' ? 'Go to dashboard'               : 'Ir al panel',
    trust1:        lang === 'en' ? '256-bit encrypted'             : 'Cifrado 256 bits',
    trust2:        lang === 'en' ? 'GDPR compliant'                : 'Conforme al RGPD',
    trust3:        lang === 'en' ? 'Veri*factu certified'          : 'Certificado Veri*factu',
  };

  const inputCls = 'w-full px-3.5 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-candosa-orange/40 focus:border-candosa-orange transition';
  const labelCls = 'block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5';

  /* ── Success state ─────────────────────────────────────────────────────── */
  if (success) {
    return (
      <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-5">
            <Check size={32} className="text-emerald-600" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{T.successTitle}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-6">{T.successBody}</p>
          <button
            onClick={() => navigate('/customer-dashboard')}
            className="w-full py-3 rounded-xl bg-candosa-orange hover:bg-candosa-orange/90 text-white font-bold text-sm transition-colors"
          >
            {T.successBtn} →
          </button>
        </div>
      </div>
    );
  }

  /* ── Main page ─────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col">

      {/* Top bar */}
      <div className="flex items-center justify-between px-4 pt-5 pb-2">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={15} />
          {T.back}
        </button>
        <div className="flex items-center gap-1">
          {(['en', 'es'] as Lang[]).map(l => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-2 py-0.5 text-xs font-bold rounded-md transition-colors ${
                lang === l
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                  : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
          <div className="ml-1">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Logo + tagline */}
      <div className="flex flex-col items-center pt-6 pb-5 px-4">
        <img
          src={theme === 'dark' ? candosaLogoDark : candosaLogo}
          alt="Candosa"
          className="h-9 mb-3"
        />
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">{T.tagline}</p>
      </div>


      {/* Card */}
      <div className="flex-1 flex flex-col items-center px-4 pb-10">
        <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">

          {/* Mode tabs */}
          <div className="flex border-b border-gray-100 dark:border-gray-700">
            {(['signup', 'signin'] as Mode[]).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-3.5 text-sm font-semibold transition-colors relative ${
                  mode === m
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                {m === 'signup' ? T.createTab : T.signinTab}
                {mode === m && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-candosa-orange rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">

            {mode === 'signup' && (
              <div>
                <label className={labelCls}>{T.name}</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={set('name')}
                  required
                  placeholder="María García"
                  className={inputCls}
                />
              </div>
            )}

            <div>
              <label className={labelCls}>{T.email}</label>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                required
                placeholder="maria@empresa.es"
                className={inputCls}
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label className={labelCls}>{T.company}</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={set('company')}
                  placeholder="TechStart SL / B-12345678"
                  className={inputCls}
                />
              </div>
            )}

            <div>
              <label className={labelCls}>{T.password}</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  required
                  placeholder="••••••••"
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-candosa-orange hover:bg-candosa-orange/90 active:scale-[0.98] text-white font-bold text-sm transition-all mt-1"
            >
              {mode === 'signup' ? T.submitSignup : T.submitSignin} →
            </button>
          </form>

          {/* Switch mode */}
          <div className="px-6 pb-5 text-center">
            <button
              onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
              className="text-xs text-gray-400 hover:text-candosa-orange transition-colors"
            >
              {mode === 'signup' ? T.switchSignin : T.switchSignup}
            </button>
          </div>
        </div>

        {/* Trust badges */}
        <div className="flex items-center gap-5 mt-5 flex-wrap justify-center">
          {([
            [Lock,   T.trust1],
            [Shield, T.trust2],
            [Check,  T.trust3],
          ] as [React.ElementType, string][]).map(([Icon, label]) => (
            <div key={label} className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
              <Icon size={12} />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
