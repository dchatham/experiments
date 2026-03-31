import { MapPin, Plus } from 'lucide-react';
import { useOnboardingStore } from '../../store';

export type AddressMode =
  | 'existing-company'   // 4.A: skip home=fiscal question, just notification + local
  | 'creating';          // 4.B, 4.C, 4.D: full flow with home=fiscal question

interface Props {
  language?: 'es' | 'en';
  mode?: AddressMode;
  onValid?: () => void;
  title?: string;
}

function AddressInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <div className="relative">
        <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? 'Calle, número, piso, CP, ciudad'}
          className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
        />
      </div>
    </div>
  );
}

function YesNoToggle({
  question,
  value,
  onChange,
}: {
  question: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{question}</p>
      <div className="flex gap-2">
        {[
          { label: 'Sí', v: true },
          { label: 'No', v: false },
        ].map(({ label, v }) => (
          <button
            key={label}
            type="button"
            onClick={() => onChange(v)}
            className={[
              'h-9 px-5 rounded-lg border text-sm font-medium transition-colors',
              value === v
                ? 'bg-candosa-brand border-candosa-brand text-white'
                : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300',
            ].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function StepAddress({ language = 'es', mode = 'creating', onValid, title }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const defaultTitle =
    language === 'es' ? 'Tus direcciones' : 'Your addresses';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {title ?? defaultTitle}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Una empresa puede tener distintas direcciones según su uso.'
            : 'A company can have different addresses depending on their use.'}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {/* Home = Fiscal? Only for creating flows */}
        {mode === 'creating' && (
          <>
            <YesNoToggle
              question={
                language === 'es'
                  ? '¿Tu dirección particular coincide con tu domicilio fiscal?'
                  : 'Is your home address the same as your fiscal address?'
              }
              value={formData.homeSameAsFiscal}
              onChange={(v) => updateFormData({ homeSameAsFiscal: v })}
            />
            {!formData.homeSameAsFiscal && (
              <div className="flex flex-col gap-3">
                <AddressInput
                  label={language === 'es' ? 'Calle y número' : 'Street and number'}
                  value={formData.fiscalStreet}
                  onChange={(v) => updateFormData({ fiscalStreet: v })}
                  placeholder={language === 'es' ? 'Ej: Calle Mayor 12, 3ºA' : 'E.g. Main Street 12, 3A'}
                />
                <div className="grid grid-cols-2 gap-3">
                  <AddressInput
                    label={language === 'es' ? 'Piso / puerta' : 'Floor / door'}
                    value={formData.fiscalFloor}
                    onChange={(v) => updateFormData({ fiscalFloor: v })}
                    placeholder={language === 'es' ? 'Ej: 3º A' : 'E.g. 3rd A'}
                  />
                  <AddressInput
                    label={language === 'es' ? 'Código postal' : 'Postal code'}
                    value={formData.fiscalCP}
                    onChange={(v) => updateFormData({ fiscalCP: v })}
                    placeholder="28001"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <AddressInput
                    label={language === 'es' ? 'Ciudad' : 'City'}
                    value={formData.fiscalCity}
                    onChange={(v) => updateFormData({ fiscalCity: v })}
                    placeholder={language === 'es' ? 'Ej: Madrid' : 'E.g. Madrid'}
                  />
                  <AddressInput
                    label={language === 'es' ? 'Provincia' : 'Province'}
                    value={formData.fiscalProvince}
                    onChange={(v) => updateFormData({ fiscalProvince: v })}
                    placeholder={language === 'es' ? 'Ej: Madrid' : 'E.g. Madrid'}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {/* Notification address */}
        <YesNoToggle
          question={
            language === 'es'
              ? '¿Usarás una dirección diferente a la fiscal para recibir notificaciones?'
              : 'Will you use a different address from your fiscal address for notifications?'
          }
          value={formData.hasDifferentNotificationAddress}
          onChange={(v) => updateFormData({ hasDifferentNotificationAddress: v })}
        />
        {formData.hasDifferentNotificationAddress && (
          <AddressInput
            label={language === 'es' ? 'Dirección de notificaciones (domicilio social)' : 'Notification address (social address)'}
            value={formData.notificationAddress}
            onChange={(v) => updateFormData({ notificationAddress: v })}
          />
        )}

        {/* Other local / shop */}
        <YesNoToggle
          question={
            language === 'es'
              ? '¿Tienes otro domicilio como un local, tienda u oficina?'
              : 'Do you have another address such as a shop, office or premises?'
          }
          value={formData.hasOtherLocal}
          onChange={(v) => updateFormData({ hasOtherLocal: v })}
        />
        {formData.hasOtherLocal && (
          <>
            <AddressInput
              label={language === 'es' ? 'Dirección del local / tienda' : 'Business premises address'}
              value={formData.otherLocalAddress}
              onChange={(v) => updateFormData({ otherLocalAddress: v })}
            />
            <YesNoToggle
              question={
                language === 'es'
                  ? '¿Necesitarás una licencia de apertura?'
                  : 'Will you need an opening licence?'
              }
              value={formData.needsOpeningLicence}
              onChange={(v) => updateFormData({ needsOpeningLicence: v })}
            />
            {formData.needsOpeningLicence && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800">
                <Plus size={14} className="text-blue-600 mt-0.5 shrink-0" />
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  {language === 'es'
                    ? 'Nuestro equipo te acompañará en el proceso de obtención de la licencia de apertura.'
                    : 'Our team will guide you through the process of obtaining the opening licence.'}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Hidden submit trigger */}
      <form
        id="step-form"
        onSubmit={(e) => {
          e.preventDefault();
          onValid?.();
        }}
      />
    </div>
  );
}
