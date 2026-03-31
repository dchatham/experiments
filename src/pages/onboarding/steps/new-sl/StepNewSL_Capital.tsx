import { Euro, Info } from 'lucide-react';
import { useOnboardingStore } from '../../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

const CAPITAL_PRESETS = ['3.000', '6.000', '10.000', '25.000'];

export function StepNewSL_Capital({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const numericValue = parseFloat(formData.capitalAmount.replace(/\./g, '').replace(',', '.')) || 0;
  const isValid = numericValue >= 1;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Capital social' : 'Share capital'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'El capital social mínimo para una S.L. es de 1 €. El importe se deposita en cuenta antes de la firma notarial.'
            : 'The minimum share capital for an S.L. is €1. The amount is deposited in an account before notarisation.'}
        </p>
      </div>

      {/* Info box */}
      <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800">
        <Info size={15} className="text-blue-600 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700 dark:text-blue-400">
          {language === 'es'
            ? 'Lo más habitual es 3.000 €. Un capital mayor puede dar más credibilidad ante proveedores y clientes.'
            : 'The most common amount is €3,000. A higher capital can increase credibility with suppliers and customers.'}
        </p>
      </div>

      {/* Preset buttons */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Importes habituales' : 'Common amounts'}
        </label>
        <div className="flex gap-2 flex-wrap">
          {CAPITAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => updateFormData({ capitalAmount: preset })}
              className={[
                'px-4 py-2 rounded-lg border text-sm font-medium transition-all',
                formData.capitalAmount === preset
                  ? 'border-candosa-brand bg-candosa-brand/5 text-candosa-brand dark:bg-candosa-brand/10'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300',
              ].join(' ')}
            >
              {preset} €
            </button>
          ))}
        </div>
      </div>

      {/* Custom amount input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {language === 'es' ? 'Importe personalizado (€)' : 'Custom amount (€)'}
        </label>
        <div className="relative">
          <Euro size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            inputMode="numeric"
            placeholder="3.000"
            value={formData.capitalAmount}
            onChange={(e) => updateFormData({ capitalAmount: e.target.value })}
            className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
          />
        </div>
      </div>

      {/* Share split info */}
      {formData.socios.length > 1 && (
        <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
            {language === 'es' ? 'Reparto por socio' : 'Per shareholder split'}
          </p>
          <div className="flex flex-col gap-2">
            {formData.socios.map((socio, i) => {
              const amount = ((socio.percentage / 100) * numericValue).toFixed(2);
              return (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-300">{socio.name || `Socio ${i + 1}`}</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {socio.percentage}% → {parseFloat(amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })} €
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <form
        id="step-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (isValid) onValid?.();
        }}
      />
    </div>
  );
}
