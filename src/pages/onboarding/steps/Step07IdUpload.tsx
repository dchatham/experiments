import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useOnboardingStore, IdType } from '../store';
import { UploadZone, ExtractedField, type UploadState } from '../components/UploadZone';

const MOCK_OCR_DATA = {
  name: 'María García López',
  dob: '15/03/1988',
  placeOfBirth: 'Madrid, España',
  address: 'Calle Mayor 42, 28013 Madrid',
};

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

// ─── Document config per nationality ─────────────────────────────────────────
const DOC_CONFIG: Record<
  NonNullable<IdType>,
  { doc1: { es: string; en: string }; doc2: { es: string; en: string } }
> = {
  spanish: {
    doc1: { es: 'DNI — cara delantera', en: 'DNI — front side' },
    doc2: { es: 'DNI — cara trasera', en: 'DNI — back side' },
  },
  eu: {
    doc1: { es: 'NIE', en: 'NIE' },
    doc2: { es: 'Pasaporte — cara principal', en: 'Passport — photo page' },
  },
  'outside-eu': {
    doc1: { es: 'TIE — cara delantera', en: 'TIE — front side' },
    doc2: { es: 'TIE — cara trasera', en: 'TIE — back side' },
  },
};

// ─── Main component ───────────────────────────────────────────────────────────
export function Step07IdUpload({ language = 'es' }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const [doc1State, setDoc1State] = useState<UploadState>('idle');
  const [doc2State, setDoc2State] = useState<UploadState>('idle');
  const [extraDocs, setExtraDocs] = useState<UploadState[]>([]);
  const [showAddExtra, setShowAddExtra] = useState(false);

  const handleSelectNationality = (value: IdType) => {
    if (value !== formData.idType) {
      // Reset upload states when switching nationality
      setDoc1State('idle');
      setDoc2State('idle');
      setExtraDocs([]);
      setShowAddExtra(false);
      updateFormData({ idType: value, idExtracted: { name: '', dob: '', placeOfBirth: '', address: '' } });
    }
  };

  const handleDoc1Upload = () => {
    setDoc1State('scanning');
    setTimeout(() => {
      setDoc1State('done');
      updateFormData({ idExtracted: MOCK_OCR_DATA });
    }, 2000);
  };

  const handleDoc1Reset = () => {
    setDoc1State('idle');
    updateFormData({ idExtracted: { name: '', dob: '', placeOfBirth: '', address: '' } });
  };

  const handleDoc2Upload = () => {
    setDoc2State('scanning');
    setTimeout(() => setDoc2State('done'), 2000);
  };

  const handleDoc2Reset = () => setDoc2State('idle');

  const handleAddExtra = () => {
    setExtraDocs((prev) => [...prev, 'idle']);
    setShowAddExtra(false);
  };

  const handleExtraUpload = (index: number) => {
    setExtraDocs((prev) => {
      const next = [...prev];
      next[index] = 'scanning';
      return next;
    });
    setTimeout(() => {
      setExtraDocs((prev) => {
        const next = [...prev];
        next[index] = 'done';
        return next;
      });
    }, 2000);
  };

  const handleRemoveExtra = (index: number) => {
    setExtraDocs((prev) => prev.filter((_, i) => i !== index));
  };

  const docConfig = formData.idType ? DOC_CONFIG[formData.idType] : null;

  const NATIONALITY_OPTIONS: { value: IdType; es: string; en: string }[] = [
    { value: 'spanish', es: 'Soy español/a', en: 'I am Spanish' },
    { value: 'eu', es: 'Soy ciudadano/a de la UE (no español/a)', en: 'I am an EU citizen (non-Spanish)' },
    { value: 'outside-eu', es: 'Soy de fuera de la UE', en: 'I am from outside the EU' },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cuál es tu situación?' : 'What is your situation?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'Selecciona tu situación para saber qué documentos necesitamos.'
            : 'Select your situation so we know which documents we need.'}
        </p>
      </div>

      {/* Nationality selection */}
      <div className="flex flex-col gap-2">
        {NATIONALITY_OPTIONS.map(({ value, es, en }) => {
          const selected = formData.idType === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => handleSelectNationality(value)}
              className={[
                'flex items-center gap-3 p-4 rounded-xl border text-left transition-all',
                selected
                  ? 'border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600',
              ].join(' ')}
            >
              <div
                className={[
                  'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                  selected ? 'border-candosa-brand' : 'border-gray-300 dark:border-gray-600',
                ].join(' ')}
              >
                {selected && <div className="w-2 h-2 rounded-full bg-candosa-brand" />}
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {language === 'es' ? es : en}
              </span>
            </button>
          );
        })}
      </div>

      {/* Document upload — revealed after nationality selection */}
      {formData.idType && docConfig && (
        <div className="flex flex-col gap-4">
          {/* Section divider */}
          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Upload label */}
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {language === 'es' ? 'Sube tus documentos' : 'Upload your documents'}
          </p>

          {/* Two upload zones stacked */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {language === 'es' ? docConfig.doc1.es : docConfig.doc1.en}
              </span>
              <UploadZone
                label={language === 'es' ? docConfig.doc1.es : docConfig.doc1.en}
                state={doc1State}
                language={language}
                onUpload={handleDoc1Upload}
                onReset={handleDoc1Reset}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {language === 'es' ? docConfig.doc2.es : docConfig.doc2.en}
              </span>
              <UploadZone
                label={language === 'es' ? docConfig.doc2.es : docConfig.doc2.en}
                state={doc2State}
                language={language}
                onUpload={handleDoc2Upload}
                onReset={handleDoc2Reset}
              />
            </div>
          </div>

          {/* Extra documents */}
          {extraDocs.map((state, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {language === 'es' ? `Documento adicional ${i + 1}` : `Additional document ${i + 1}`}
              </span>
              <UploadZone
                label={language === 'es' ? `Documento adicional ${i + 1}` : `Additional document ${i + 1}`}
                state={state}
                language={language}
                onUpload={() => handleExtraUpload(i)}
                onRemove={state !== 'scanning' ? () => handleRemoveExtra(i) : undefined}
              />
            </div>
          ))}

          {/* Secondary CTA — add additional documents */}
          {!showAddExtra && (
            <button
              type="button"
              onClick={handleAddExtra}
              className="flex items-center justify-center h-12 w-full bg-white dark:bg-transparent border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl text-sm font-semibold transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
            >
              {language === 'es' ? 'Añadir un documento adicional' : 'Add an additional document'}
            </button>
          )}

          {/* OCR extracted data — always at bottom */}
          {doc1State === 'done' && formData.idExtracted.name && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {language === 'es' ? 'Datos extraídos. Revisa y edita si es necesario.' : 'Data extracted. Review and edit if needed.'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(formData.idExtracted).map(([key, value]) => (
                  <ExtractedField
                    key={key}
                    fieldKey={key}
                    value={value}
                    language={language}
                    onChange={(val) => updateFormData({ idExtracted: { ...formData.idExtracted, [key]: val } })}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
