import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { FileText, Building, Scale, Lock, Info } from 'lucide-react';

type ServiceCard = {
  id: string;
  icon: React.ElementType;
  titleEn: string;
  titleEs: string;
  descEn: string;
  descEs: string;
  price: string;
  deliveryEn: string;
  deliveryEs: string;
};

const services: ServiceCard[] = [
  {
    id: 's1',
    icon: FileText,
    titleEn: 'Income Tax Return (IRPF)',
    titleEs: 'Declaración de la Renta (IRPF)',
    descEn: 'Complete preparation and filing of the annual IRPF. Includes tax optimisation and deduction review.',
    descEs: 'Preparación y presentación completa del IRPF anual. Incluye optimización fiscal y revisión de deducciones.',
    price: '€89',
    deliveryEn: '3–5 business days',
    deliveryEs: '3–5 días laborables',
  },
  {
    id: 's2',
    icon: Building,
    titleEn: 'SL Company Incorporation',
    titleEs: 'Constitución de sociedad SL',
    descEn: 'Full incorporation of a Sociedad Limitada. Notary, commercial registry and AEAT registration included.',
    descEs: 'Tramitación completa de la constitución de una Sociedad Limitada. Notaría, registro mercantil y alta en AEAT.',
    price: '€349',
    deliveryEn: '2–3 weeks',
    deliveryEs: '2–3 semanas',
  },
  {
    id: 's3',
    icon: Scale,
    titleEn: 'AEAT Appeal',
    titleEs: 'Recurso ante AEAT',
    descEn: 'Drafting and filing of a reposition appeal or economic-administrative claim.',
    descEs: 'Redacción y presentación de recurso de reposición o reclamación económico-administrativa.',
    price: '€149',
    deliveryEn: 'Depends on urgency',
    deliveryEs: 'Según urgencia',
  },
];

export const AdhocPurchasePage = () => {
  const { lang } = useLang();
  const [selected, setSelected] = useState<string | null>(null);
  const service = services.find(s => s.id === selected);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <BackLink />
        <h1 className="text-2xl font-semibold text-[#1a1a18] dark:text-white mb-1">
          {lang === 'en' ? 'Request additional service' : 'Solicitar servicio adicional'}
        </h1>
        <p className="text-sm text-[#6b6b66] dark:text-gray-400 mb-6">
          {lang === 'en' ? 'One-off services outside your monthly plan' : 'Servicios puntuales fuera de tu plan mensual'}
        </p>

        <div className="flex flex-col md:flex-row md:gap-6 md:items-start">
          {/* Left: service cards */}
          <div className="flex-1 min-w-0 space-y-3 mb-6 md:mb-0">
            {services.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s.id === selected ? null : s.id)}
                className={`w-full text-left bg-white dark:bg-gray-900 rounded-xl border p-5 transition-all ${s.id === selected ? 'border-[#1a1a18] dark:border-white ring-1 ring-[#1a1a18] dark:ring-white' : 'border-black/[0.09] dark:border-gray-700 hover:border-black/20 dark:hover:border-gray-500'}`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#f5f4f0] dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                    <s.icon size={20} className="text-[#6b6b66] dark:text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-semibold text-[#1a1a18] dark:text-white">
                        {lang === 'en' ? s.titleEn : s.titleEs}
                      </p>
                      <span className="text-lg font-bold text-[#1a1a18] dark:text-white ml-4 flex-shrink-0">{s.price}</span>
                    </div>
                    <p className="text-xs text-[#6b6b66] dark:text-gray-400 mt-1">
                      {lang === 'en' ? s.descEn : s.descEs}
                    </p>
                    <p className="text-xs text-[#9c9a92] dark:text-gray-500 mt-1">
                      {lang === 'en' ? 'Delivery: ' : 'Entrega: '}{lang === 'en' ? s.deliveryEn : s.deliveryEs}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Right: sticky order summary */}
          <div className="md:w-64 flex-shrink-0 md:sticky md:top-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-4">
                {lang === 'en' ? 'Order summary' : 'Resumen del pedido'}
              </h3>
              {service ? (
                <>
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between text-[#6b6b66] dark:text-gray-400">
                      <span className="truncate pr-2">{lang === 'en' ? service.titleEn : service.titleEs}</span>
                      <span className="flex-shrink-0">{service.price}</span>
                    </div>
                    <div className="flex justify-between text-[#6b6b66] dark:text-gray-400">
                      <span>{lang === 'en' ? 'VAT 21%' : 'IVA 21%'}</span>
                      <span>€{(parseFloat(service.price.replace('€', '')) * 0.21).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-black/[0.09] dark:border-gray-700 pt-2 flex justify-between font-semibold text-[#1a1a18] dark:text-white">
                      <span>{lang === 'en' ? 'Total' : 'Total'}</span>
                      <span>€{(parseFloat(service.price.replace('€', '')) * 1.21).toFixed(2)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#9c9a92] dark:text-gray-500 mb-3">
                    {lang === 'en' ? 'Estimated delivery: ' : 'Entrega estimada: '}
                    {lang === 'en' ? service.deliveryEn : service.deliveryEs}
                  </p>
                  <button className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors">
                    <Lock size={14} />
                    {lang === 'en' ? 'Pay now' : 'Pagar ahora'}
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center text-center py-4 gap-2">
                  <div className="w-9 h-9 rounded-full bg-[#f5f4f0] dark:bg-gray-800 flex items-center justify-center">
                    <Info size={16} className="text-[#9c9a92] dark:text-gray-500" />
                  </div>
                  <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                    {lang === 'en'
                      ? 'Select a service to see the summary and proceed to payment.'
                      : 'Selecciona un servicio para ver el resumen y continuar con el pago.'}
                  </p>
                </div>
              )}
            </div>
            <p className="text-xs text-[#9c9a92] dark:text-gray-500 text-center mt-3 flex items-center justify-center gap-1">
              <Lock size={11} />
              {lang === 'en' ? 'Secure payment · Invoice included' : 'Pago seguro · Factura incluida'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
