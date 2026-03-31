import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { Check, CreditCard, Lock, Tag } from 'lucide-react';

const featuresEn = [
  'Personal tax advisor assigned',
  'Automatic filing of Form 303 and 130',
  'Invoice and expense management',
  'Representation before AEAT',
  'Direct WhatsApp with your gestor',
];

const featuresEs = [
  'Asesor fiscal personal asignado',
  'Presentación automática de Modelo 303 y 130',
  'Gestión de facturas y gastos',
  'Representación ante la AEAT',
  'WhatsApp directo con tu gestor',
];

const USD_RATE = 1.1973;

export const OnboardingPaymentPage = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const features = lang === 'en' ? featuresEn : featuresEs;

  const [currency, setCurrency] = useState<'EUR' | 'USD'>('EUR');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Spain');
  const [saveInfo, setSaveInfo] = useState(true);
  const [phone, setPhone] = useState('');

  const fmt = (eur: number) =>
    currency === 'EUR'
      ? `€${eur.toFixed(2).replace('.', ',')}`
      : `$${(eur * USD_RATE).toFixed(2)}`;

  const priceEur = 162.83;
  const discountEur = 43.10;
  const totalEur = priceEur - discountEur;

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <BackLink />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* ── Left: Plan summary ──────────────────────────────────── */}
          <div className="space-y-4">

            {/* Plan card */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <div className="flex items-start justify-between mb-1">
                <div>
                  <h3 className="text-lg font-semibold text-[#1a1a18] dark:text-white">
                    {lang === 'en' ? 'Autónomo Plan' : 'Plan Autónomo'}
                  </h3>
                  <p className="text-xs text-[#9c9a92] dark:text-gray-400">
                    {lang === 'en' ? 'Billed monthly · until coupon expires' : 'Facturación mensual · hasta que expire el cupón'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-[#1a1a18] dark:text-white">{fmt(totalEur)}</span>
                  <span className="text-sm text-[#6b6b66] dark:text-gray-400">/{lang === 'en' ? 'mo' : 'mes'}</span>
                </div>
              </div>

              {/* Currency toggle */}
              <div className="flex rounded-lg overflow-hidden border border-black/[0.09] dark:border-gray-600 mb-4 mt-3 w-fit">
                {(['EUR', 'USD'] as const).map(c => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`px-4 py-1.5 text-xs font-medium flex items-center gap-1 transition-colors ${
                      currency === c
                        ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900'
                        : 'bg-transparent text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {c === 'EUR' ? '🇪🇺' : '🇺🇸'} {c}
                  </button>
                ))}
              </div>

              {currency === 'USD' && (
                <p className="text-[11px] text-[#9c9a92] dark:text-gray-500 mb-3 leading-relaxed">
                  1 EUR = {USD_RATE} USD (includes 3.75% conversion fee). Charges will vary based on exchange rates.
                </p>
              )}

              <ul className="space-y-2 mb-4">
                {features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-[#6b6b66] dark:text-gray-400">
                    <Check size={14} className="text-[#3B6D11] dark:text-green-400 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              {/* Coupon applied */}
              <div className="flex items-center gap-2 bg-[#EAF3DE] dark:bg-green-900/20 border border-[#3B6D11]/20 dark:border-green-700 rounded-lg p-2.5">
                <Tag size={13} className="text-[#3B6D11] dark:text-green-400 flex-shrink-0" />
                <p className="text-xs text-[#3B6D11] dark:text-green-400 font-medium font-mono">
                  WELCOMEAUTONOMO
                </p>
                <p className="text-xs text-[#3B6D11] dark:text-green-400">
                  — {lang === 'en' ? '€36.00 off for 3 months' : '€36,00 de descuento 3 meses'}
                </p>
              </div>
            </div>

            {/* Order summary */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-3">
                {lang === 'en' ? 'Order summary' : 'Resumen del pedido'}
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#6b6b66] dark:text-gray-400">
                  <span>{lang === 'en' ? 'Autónomo · billed monthly' : 'Autónomo · mensual'}</span>
                  <span>{fmt(priceEur)}</span>
                </div>
                <div className="flex justify-between text-[#6b6b66] dark:text-gray-400">
                  <span>{lang === 'en' ? 'Subtotal' : 'Subtotal'}</span>
                  <span>{fmt(priceEur)}</span>
                </div>
                <div className="flex justify-between text-[#3B6D11] dark:text-green-400">
                  <span>WELCOMEAUTONOMO</span>
                  <span>−{fmt(discountEur)}</span>
                </div>
                <div className="flex justify-between text-[#6b6b66] dark:text-gray-400 items-center">
                  <span className="flex items-center gap-1">
                    {lang === 'en' ? 'Tax' : 'IVA'}
                    <span className="w-3.5 h-3.5 rounded-full border border-current text-[8px] flex items-center justify-center cursor-help" title="Calculated at checkout">ℹ</span>
                  </span>
                  <span className="text-xs italic text-[#9c9a92]">
                    {lang === 'en' ? 'Enter address to calculate' : 'Añade dirección'}
                  </span>
                </div>
                <div className="border-t border-black/[0.09] dark:border-gray-700 pt-2 flex justify-between font-semibold text-[#1a1a18] dark:text-white">
                  <span>{lang === 'en' ? 'Total due today' : 'Total hoy'}</span>
                  <span>{fmt(totalEur)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right: Payment form ─────────────────────────────────── */}
          <div className="space-y-4">

            {/* Contact info */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-3">
                {lang === 'en' ? 'Contact information' : 'Información de contacto'}
              </h3>
              <div className="border border-black/[0.09] dark:border-gray-600 rounded-lg px-4 py-3 flex items-center gap-4">
                <span className="text-xs text-[#9c9a92] dark:text-gray-400 w-10">Email</span>
                <span className="text-sm text-[#1a1a18] dark:text-white">dennis@candosa.com</span>
              </div>
            </div>

            {/* Card fields */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-4">
                {lang === 'en' ? 'Payment method' : 'Método de pago'}
              </h3>

              <div className="space-y-3">
                {/* Card number */}
                <div>
                  <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
                    {lang === 'en' ? 'Card information' : 'Datos de la tarjeta'}
                  </label>
                  <div className="border border-black/[0.09] dark:border-gray-600 rounded-t-lg px-3 py-[10px] flex items-center gap-2 bg-gray-50 dark:bg-gray-800 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                    <CreditCard size={14} className="text-[#9c9a92] dark:text-gray-500 shrink-0" />
                    <input
                      type="text"
                      placeholder="1234 1234 1234 1234"
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value)}
                      className="flex-1 text-[13px] bg-transparent outline-none text-[#1a1a18] dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500"
                    />
                    <div className="flex items-center gap-0.5 shrink-0">
                      {['VISA', 'MC', 'AMEX', 'JCB'].map(b => (
                        <span key={b} className="text-[8px] font-bold text-gray-400 border border-gray-200 dark:border-gray-600 rounded px-0.5 leading-tight">{b}</span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 border-l border-r border-b border-black/[0.09] dark:border-gray-600 rounded-b-lg overflow-hidden">
                    <div className="border-r border-black/[0.09] dark:border-gray-600 px-3 py-[10px] bg-gray-50 dark:bg-gray-800">
                      <input
                        type="text"
                        placeholder="MM / YY"
                        value={expiry}
                        onChange={e => setExpiry(e.target.value)}
                        className="w-full text-[13px] bg-transparent outline-none text-[#1a1a18] dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500"
                      />
                    </div>
                    <div className="flex items-center gap-2 px-3 py-[10px] bg-gray-50 dark:bg-gray-800">
                      <input
                        type="text"
                        placeholder="CVC"
                        value={cvc}
                        onChange={e => setCvc(e.target.value)}
                        className="flex-1 text-[13px] bg-transparent outline-none text-[#1a1a18] dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500"
                      />
                      <span className="text-[10px] text-[#9c9a92] dark:text-gray-500 border border-gray-200 dark:border-gray-600 rounded px-1 py-0.5">123</span>
                    </div>
                  </div>
                </div>

                {/* Cardholder name */}
                <div>
                  <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
                    {lang === 'en' ? 'Cardholder name' : 'Nombre del titular'}
                  </label>
                  <input
                    type="text"
                    placeholder={lang === 'en' ? 'Full name on card' : 'Nombre completo'}
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-gray-50 dark:bg-gray-800 text-[#1a1a18] dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Billing address */}
                <div>
                  <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
                    {lang === 'en' ? 'Billing address' : 'Dirección de facturación'}
                  </label>
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-t-lg text-[13px] bg-gray-50 dark:bg-gray-800 text-[#1a1a18] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 border-b-0"
                  >
                    {['Spain', 'France', 'Germany', 'Italy', 'Portugal', 'United Kingdom', 'United States'].map(c => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder={lang === 'en' ? 'Address' : 'Dirección'}
                    className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-b-lg text-[13px] bg-gray-50 dark:bg-gray-800 text-[#1a1a18] dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button className="mt-1 text-xs text-blue-600 hover:underline">
                    {lang === 'en' ? 'Enter address manually' : 'Introducir manualmente'}
                  </button>
                </div>
              </div>
            </div>

            {/* Save info */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer" onClick={() => setSaveInfo(!saveInfo)}>
                <div className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${saveInfo ? 'bg-blue-600 border-blue-600' : 'border-gray-300 dark:border-gray-600'}`}>
                  {saveInfo && <Check size={10} className="text-white" strokeWidth={3} />}
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1a1a18] dark:text-white">
                    {lang === 'en' ? 'Save my information for faster checkout' : 'Guardar mis datos para pagar más rápido'}
                  </p>
                  <p className="text-xs text-[#9c9a92] dark:text-gray-400 mt-0.5">
                    {lang === 'en'
                      ? 'Pay securely at Candosa and everywhere Link is accepted.'
                      : 'Paga de forma segura en Candosa y donde se acepte Link.'}
                  </p>
                </div>
              </label>

              {saveInfo && (
                <div>
                  <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
                    {lang === 'en' ? 'Phone number' : 'Número de teléfono'}
                  </label>
                  <div className="flex items-center gap-2 px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 focus-within:ring-2 focus-within:ring-blue-500">
                    <span className="text-sm">🇪🇸</span>
                    <input
                      type="tel"
                      placeholder="+34 600 000 000"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="flex-1 text-[13px] bg-transparent outline-none text-[#1a1a18] dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              onClick={() => navigate('/onboarding-done')}
              className="w-full px-[18px] py-3 rounded-lg text-[13px] font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 transition-colors"
            >
              <Lock size={14} />
              {lang === 'en' ? 'Subscribe' : 'Suscribirse'}
            </button>

            <p className="text-center text-[11px] text-[#9c9a92] dark:text-gray-500 leading-relaxed">
              {lang === 'en'
                ? 'By subscribing, you authorize Candosa to charge you at the displayed rate according to the terms until you cancel.'
                : 'Al suscribirte, autorizas a Candosa a cobrarte a la tarifa indicada según los términos hasta que canceles.'}
            </p>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#9c9a92] dark:text-gray-500">
              <span>{lang === 'en' ? 'Powered by' : 'Desarrollado por'}</span>
              <span className="font-bold text-gray-500 dark:text-gray-400 tracking-tight">stripe</span>
              <span>·</span>
              <a href="#" className="hover:underline">{lang === 'en' ? 'Terms' : 'Condiciones'}</a>
              <span>|</span>
              <a href="#" className="hover:underline">{lang === 'en' ? 'Privacy' : 'Privacidad'}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
