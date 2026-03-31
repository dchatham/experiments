import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

const plans = [
  {
    name: 'Autónomo',
    price: '29',
    descEn: 'For freelancers and independent workers',
    descEs: 'Para freelancers y trabajadores independientes',
    features: [
      { en: 'Form 303 (quarterly VAT)', es: 'Modelo 303 (IVA trimestral)' },
      { en: 'Form 130 (fractional income tax)', es: 'Modelo 130 (IRPF fraccionado)' },
      { en: 'Invoice and expense management', es: 'Gestión de facturas y gastos' },
      { en: 'Chat with your gestor', es: 'Chat con tu gestor' },
      { en: 'Client dashboard', es: 'Panel de cliente' },
      { en: 'Deadline notifications', es: 'Notificaciones de plazos' },
    ],
    ctaEn: 'Get started',
    ctaEs: 'Empezar ahora',
    popular: false,
  },
  {
    name: 'PYME',
    price: '79',
    descEn: 'For small businesses and limited companies',
    descEs: 'Para pequeñas empresas y sociedades limitadas',
    features: [
      { en: 'Everything in Autónomo', es: 'Todo lo de Autónomo' },
      { en: 'Form 200 (Corporate Tax)', es: 'Modelo 200 (Impuesto de Sociedades)' },
      { en: 'Full accounting', es: 'Contabilidad completa' },
      { en: 'Payroll and social security', es: 'Nóminas y seguridad social' },
      { en: 'AEAT representation', es: 'Representación ante AEAT' },
      { en: 'Dedicated exclusive gestor', es: 'Gestor dedicado exclusivo' },
      { en: 'Grants and subsidies', es: 'Subvenciones y ayudas' },
      { en: 'Annual audit included', es: 'Auditoría anual incluida' },
    ],
    ctaEn: 'Talk to sales',
    ctaEs: 'Hablar con ventas',
    popular: true,
  },
];

const faqs = [
  {
    qEn: 'Can I change plans later?',
    qEs: '¿Puedo cambiar de plan más adelante?',
    aEn: 'Yes, you can upgrade or downgrade at any time from your account settings. Changes apply at the start of the next billing period.',
    aEs: 'Sí, puedes subir o bajar de plan en cualquier momento desde la configuración de tu cuenta. Los cambios se aplican al inicio del siguiente período de facturación.',
  },
  {
    qEn: 'What does "AEAT representation" include?',
    qEs: '¿Qué incluye "representación ante la AEAT"?',
    aEn: 'Your gestor can act on your behalf before the Tax Agency: respond to notifications, request deferrals, manage inspections and administrative appeals.',
    aEs: 'Tu gestor puede actuar en tu nombre ante la Agencia Tributaria: responder notificaciones, solicitar aplazamientos, gestionar inspecciones y recursos administrativos.',
  },
  {
    qEn: 'Is there a lock-in period or cancellation penalty?',
    qEs: '¿Hay permanencia o penalización por cancelar?',
    aEn: 'There is no lock-in period. You can cancel at any time and keep access until the end of the month you have paid for.',
    aEs: 'No existe ningún tipo de permanencia. Puedes cancelar en cualquier momento y tendrás acceso hasta el final del mes que hayas pagado.',
  },
  {
    qEn: 'How does the free first month work?',
    qEs: '¿Cómo funciona el primer mes gratis?',
    aEn: 'When you sign up with the code BIENVENIDA, the first month is free. From the second month, the normal rate of the chosen plan applies.',
    aEs: 'Al registrarte con el código BIENVENIDA, el primer mes no se te cobra. A partir del segundo mes, se aplica la tarifa normal del plan elegido.',
  },
];

export const PricingPage = () => {
  const { lang } = useLang();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <BackLink />

        <div className="text-center mb-12">
          <h1 className="text-3xl font-semibold text-[#1a1a18] dark:text-white mb-3">
            {lang === 'en' ? 'Simple, transparent pricing' : 'Precios simples, sin sorpresas'}
          </h1>
          <p className="text-[#6b6b66] dark:text-gray-400">
            {lang === 'en'
              ? '14-day free trial. Chat with us on WhatsApp to get started.'
              : 'Paga solo lo que necesitas. Sin letra pequeña.'}
          </p>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {plans.map((plan) => (
            <div key={plan.name} className={`bg-white dark:bg-gray-900 rounded-xl border p-6 relative ${plan.popular ? 'border-[#1a1a18] dark:border-white shadow-lg' : 'border-black/[0.09] dark:border-gray-700'}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 text-xs font-semibold px-3 py-1 rounded-full">
                  {lang === 'en' ? 'Most popular' : 'Más popular'}
                </div>
              )}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-[#1a1a18] dark:text-white">{plan.name}</h3>
                <p className="text-sm text-[#6b6b66] dark:text-gray-400 mb-3">{lang === 'en' ? plan.descEn : plan.descEs}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-[#1a1a18] dark:text-white">€{plan.price}</span>
                  <span className="text-[#6b6b66] dark:text-gray-400">{lang === 'en' ? '/month' : '/mes'}</span>
                </div>
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-[#6b6b66] dark:text-gray-400">
                    <Check size={14} className="text-[#3B6D11] dark:text-green-400 flex-shrink-0" />
                    {lang === 'en' ? f.en : f.es}
                  </li>
                ))}
              </ul>
              <button className={`w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium transition-colors ${plan.popular ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800' : 'border border-black/[0.09] dark:border-gray-600 text-[#1a1a18] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                {lang === 'en' ? 'Get started on WhatsApp' : plan.ctaEs}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-lg font-semibold text-[#1a1a18] dark:text-white mb-4 text-center">
            {lang === 'en' ? 'Frequently asked questions' : 'Preguntas frecuentes'}
          </h2>
          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <span className="text-sm font-medium text-[#1a1a18] dark:text-white">{lang === 'en' ? faq.qEn : faq.qEs}</span>
                  {openFaq === i ? <ChevronUp size={16} className="text-[#6b6b66] dark:text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-[#6b6b66] dark:text-gray-400 flex-shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-[#6b6b66] dark:text-gray-400">{lang === 'en' ? faq.aEn : faq.aEs}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
