import { Upload, Loader2, CheckCircle2, X } from 'lucide-react';

export type UploadState = 'idle' | 'scanning' | 'done';

// ─── Upload zone ──────────────────────────────────────────────────────────────
export function UploadZone({
  label,
  state,
  language,
  onUpload,
  onReset,
  onRemove,
}: {
  label: string;
  state: UploadState;
  language: 'es' | 'en';
  onUpload: () => void;
  onReset?: () => void;
  onRemove?: () => void;
}) {
  return (
    <div className="relative">
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute top-2 right-2 z-10 w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label={language === 'es' ? 'Eliminar' : 'Remove'}
        >
          <X size={14} />
        </button>
      )}
      <button
        type="button"
        onClick={state === 'idle' ? onUpload : state === 'done' ? onReset : undefined}
        disabled={state === 'scanning'}
        className={[
          'flex flex-col items-center justify-center gap-3 h-40 w-full rounded-xl border transition-all text-center px-6',
          state === 'done'
            ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10 hover:bg-candosa-brand/10 dark:hover:bg-candosa-brand/20 cursor-pointer'
            : state === 'scanning'
            ? 'border-candosa-brand/40 bg-candosa-brand/5 cursor-wait'
            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:border-candosa-brand/60 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer',
        ].join(' ')}
      >
        {state === 'idle' && (
          <>
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
              <Upload size={18} className="text-gray-600 dark:text-gray-400" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-semibold">
                  {language === 'es' ? 'Haz clic aquí para seleccionar' : 'Click here to select'}
                </span>
                {' '}
                {language === 'es' ? 'o arrastra aquí tu documento' : 'or drag your document here'}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {language === 'es' ? 'Formatos aceptados JPG, PNG o PDF' : 'Accepted formats JPG, PNG or PDF'}
              </span>
            </div>
          </>
        )}
        {state === 'scanning' && (
          <>
            <Loader2 size={22} className="text-candosa-brand animate-spin" />
            <span className="text-xs font-semibold text-candosa-brand">
              {language === 'es' ? 'Escaneando...' : 'Scanning...'}
            </span>
          </>
        )}
        {state === 'done' && (
          <>
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <CheckCircle2 size={18} className="text-emerald-600" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{label}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {language === 'es' ? 'Subido correctamente' : 'Uploaded successfully'}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {language === 'es' ? 'Clic para cambiar' : 'Click to change'}
              </span>
            </div>
          </>
        )}
      </button>
    </div>
  );
}

// ─── Extracted field ──────────────────────────────────────────────────────────
export function ExtractedField({
  fieldKey,
  value,
  language,
  onChange,
}: {
  fieldKey: string;
  value: string;
  language: 'es' | 'en';
  onChange: (val: string) => void;
}) {
  const labels: Record<string, { es: string; en: string }> = {
    // ID fields
    name: { es: 'Nombre completo', en: 'Full name' },
    dob: { es: 'Fecha de nacimiento', en: 'Date of birth' },
    placeOfBirth: { es: 'Lugar de nacimiento', en: 'Place of birth' },
    address: { es: 'Dirección', en: 'Address' },
    // CIF fields
    cif: { es: 'CIF', en: 'Tax ID (CIF)' },
    legalName: { es: 'Razón social', en: 'Legal name' },
    fiscalAddress: { es: 'Domicilio fiscal', en: 'Fiscal address' },
    dateOfIssuance: { es: 'Fecha de expedición', en: 'Date of issuance' },
    status: { es: 'Estado', en: 'Status' },
    // Notary deed fields
    shareholders: { es: 'Socios y participaciones', en: 'Shareholders & shares' },
    corporatePurpose: { es: 'Objeto social', en: 'Corporate purpose' },
    shareCapital: { es: 'Capital social', en: 'Share capital' },
    governance: { es: 'Tipo de gobierno', en: 'Governance type' },
    administrator: { es: 'Administrador/a', en: 'Administrator' },
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500 dark:text-gray-400">
        {labels[fieldKey]?.[language] ?? fieldKey}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent transition-shadow"
      />
    </div>
  );
}

// ─── OCR result block ─────────────────────────────────────────────────────────
export function OcrResult({
  language,
  fields,
  onChangeField,
}: {
  language: 'es' | 'en';
  fields: Record<string, string>;
  onChangeField: (key: string, val: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Datos extraídos. Revisa y edita si es necesario.'
            : 'Data extracted. Review and edit if needed.'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(fields).map(([key, value]) => (
          <ExtractedField
            key={key}
            fieldKey={key}
            value={value}
            language={language}
            onChange={(val) => onChangeField(key, val)}
          />
        ))}
      </div>
    </div>
  );
}
