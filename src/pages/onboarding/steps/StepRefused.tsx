import { XCircle, MessageCircle } from 'lucide-react';

interface Props {
  reason: 'navarra' | 'pais-vasco-sl';
  language?: 'es' | 'en';
  onBack: () => void;
}

const CONTENT = {
  navarra: {
    es: {
      title: 'No prestamos servicios en Navarra',
      description:
        'Actualmente no operamos en el régimen foral de Navarra. Nuestros servicios están disponibles en el Régimen General, Islas Canarias y País Vasco (solo autónomos).',
      hint: '¿Tienes una empresa en Régimen Común? Puedes volver y seleccionar otra región.',
    },
    en: {
      title: "We don't operate in Navarra",
      description:
        'We currently do not operate under the Navarra foral regime. Our services are available in the General Regime, Canary Islands, and País Vasco (self-employed only).',
      hint: 'Do you have a company in the General Regime? Go back and select another region.',
    },
  },
  'pais-vasco-sl': {
    es: {
      title: 'No admitimos SL en País Vasco',
      description:
        'En País Vasco solo podemos gestionar autónomos. Si tienes o quieres crear una SL, deberás operar bajo el Régimen Común.',
      hint: '¿Eres autónomo en País Vasco? Vuelve y selecciona "Alta de Autónomo" o "Autónomo existente".',
    },
    en: {
      title: "We don't accept SL companies in País Vasco",
      description:
        'In País Vasco we can only manage self-employed (autónomo) professionals. For SL companies, you must operate under the General Regime.',
      hint: 'Are you self-employed in País Vasco? Go back and select "Alta de Autónomo" or "Existing Autónomo".',
    },
  },
};

export function StepRefused({ reason, language = 'es', onBack }: Props) {
  const content = CONTENT[reason][language];

  return (
    <div className="flex flex-col items-center gap-6 py-4 text-center">
      <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
        <XCircle size={28} className="text-red-500" />
      </div>

      <div className="flex flex-col gap-3 max-w-[480px]">
        <h2 className="text-[24px] font-semibold text-gray-900 dark:text-white leading-tight">
          {content.title}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          {content.description}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500 italic">
          {content.hint}
        </p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={onBack}
          className="h-11 px-6 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm"
        >
          {language === 'es' ? 'Volver y cambiar selección' : 'Go back and change selection'}
        </button>

        <a
          href="#"
          className="flex items-center justify-center gap-2 h-11 px-6 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm"
        >
          <MessageCircle size={16} />
          {language === 'es' ? 'Hablar con soporte' : 'Talk to support'}
        </a>
      </div>
    </div>
  );
}
