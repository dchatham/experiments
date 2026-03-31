import { useState } from 'react';
import { CreditCard, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import { useOnboardingStore } from '../store';

const PLAN_PRICES: Record<string, { label: string; labelEs: string; price: string; desc: string; descEs: string }> = {
  'alta-autonomo': {
    label: 'Alta de Autónomo',
    labelEs: 'Alta de Autónomo',
    price: '149',
    desc: 'One-time registration fee',
    descEs: 'Tarifa de alta única',
  },
  'alta-sl': {
    label: 'Alta de SL',
    labelEs: 'Alta de SL',
    price: '499',
    desc: 'Company formation fee',
    descEs: 'Tarifa de constitución',
  },
  'existing-autonomo': {
    label: 'Existing Autónomo',
    labelEs: 'Autónomo existente',
    price: '49',
    desc: 'Monthly management fee',
    descEs: 'Tarifa mensual de gestión',
  },
  'existing-sl': {
    label: 'Existing SL',
    labelEs: 'SL existente',
    price: '99',
    desc: 'Monthly management fee',
    descEs: 'Tarifa mensual de gestión',
  },
};

type PaymentState = 'idle' | 'processing' | 'success';

interface Props {
  language?: 'es' | 'en';
  onPaid: () => void;
}

export function Step05Payment({ language = 'es', onPaid }: Props) {
  const { formData } = useOnboardingStore();
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [state, setState] = useState<PaymentState>('idle');

  const plan = formData.plan ?? 'existing-autonomo';
  const planInfo = PLAN_PRICES[plan];

  const handlePay = () => {
    if (!cardNumber || !expiry || !cvc) return;
    setState('processing');
    setTimeout(() => {
      setState('success');
      setTimeout(onPaid, 1200);
    }, 2000);
  };

  if (state === 'success') {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
          <CheckCircle2 size={28} className="text-emerald-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          {language === 'es' ? '¡Pago completado!' : 'Payment complete!'}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {language === 'es' ? 'Redirigiendo...' : 'Redirecting...'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Completa tu pago' : 'Complete your payment'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Pago seguro procesado por Stripe.'
            : 'Secure payment processed by Stripe.'}
        </p>
      </div>

      {/* Order summary */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700">
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {language === 'es' ? planInfo.labelEs : planInfo.label}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {language === 'es' ? planInfo.descEs : planInfo.desc}
          </p>
        </div>
        <p className="text-lg font-semibold text-gray-900 dark:text-white">
          €{planInfo.price}
        </p>
      </div>

      {/* Mock Stripe card form */}
      <div className="flex flex-col gap-4 p-5 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-1">
          <CreditCard size={16} className="text-gray-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? 'Datos de tarjeta' : 'Card details'}
          </span>
          <Lock size={12} className="text-gray-400 ml-auto" />
        </div>

        {/* Card number */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            {language === 'es' ? 'Número de tarjeta' : 'Card number'}
          </label>
          <input
            type="text"
            maxLength={19}
            placeholder="1234 5678 9012 3456"
            value={cardNumber}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, 16);
              setCardNumber(v.replace(/(.{4})/g, '$1 ').trim());
            }}
            className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent font-mono"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Expiry */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              MM / AA
            </label>
            <input
              type="text"
              maxLength={5}
              placeholder="12 / 26"
              value={expiry}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                setExpiry(v.length > 2 ? `${v.slice(0, 2)} / ${v.slice(2)}` : v);
              }}
              className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent font-mono"
            />
          </div>
          {/* CVC */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              CVC
            </label>
            <input
              type="text"
              maxLength={3}
              placeholder="123"
              value={cvc}
              onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
              className="h-11 px-3.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent font-mono"
            />
          </div>
        </div>
      </div>

      {/* Pay button — also acts as the primary CTA here */}
      <button
        onClick={handlePay}
        disabled={state === 'processing' || !cardNumber || !expiry || !cvc}
        className="h-12 flex items-center justify-center gap-2 w-full bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 disabled:bg-gray-200 dark:disabled:bg-gray-700 text-white dark:text-gray-900 disabled:text-gray-400 font-semibold rounded-lg transition-colors text-sm"
      >
        {state === 'processing' ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {language === 'es' ? 'Procesando...' : 'Processing...'}
          </>
        ) : (
          <>
            <Lock size={14} />
            {language === 'es' ? `Pagar €${planInfo.price}` : `Pay €${planInfo.price}`}
          </>
        )}
      </button>

      <p className="text-xs text-center text-gray-400 dark:text-gray-500">
        {language === 'es'
          ? 'Pago simulado — no se cargará ningún importe real.'
          : 'Simulated payment — no real charge will be made.'}
      </p>
    </div>
  );
}
