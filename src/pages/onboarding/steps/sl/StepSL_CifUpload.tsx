import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useOnboardingStore } from '../../store';
import { UploadZone, ExtractedField, type UploadState } from '../../components/UploadZone';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

const MOCK_CIF_DATA = {
  cif: 'B12345678',
  legalName: 'Acme Solutions S.L.',
  fiscalAddress: 'Calle Gran Vía 15, 28013 Madrid',
  dateOfIssuance: '15/03/2021',
  status: 'definitivo' as const,
};

export function StepSL_CifUpload({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();
  const [uploadState, setUploadState] = useState<UploadState>('idle');

  const handleUpload = () => {
    setUploadState('scanning');
    setTimeout(() => {
      setUploadState('done');
      updateFormData({ cifExtracted: MOCK_CIF_DATA });
    }, 2200);
  };

  const handleReset = () => setUploadState('idle');

  const isValid = uploadState === 'done';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Sube tu CIF' : 'Upload your CIF'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'El Código de Identificación Fiscal acredita la personalidad jurídica de tu empresa ante la AEAT.'
            : "The Tax Identification Code certifies your company's legal identity before the tax authority."}
        </p>
      </div>

      <UploadZone
        label={language === 'es' ? 'Tarjeta CIF' : 'CIF card'}
        state={uploadState}
        language={language}
        onUpload={handleUpload}
        onReset={handleReset}
      />

      {/* Extracted data */}
      {uploadState === 'done' && formData.cifExtracted.cif && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {language === 'es' ? 'Datos extraídos. Revisa y edita si es necesario.' : 'Data extracted. Review and edit if needed.'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(formData.cifExtracted) as (keyof typeof formData.cifExtracted)[]).map((key) => (
              <ExtractedField
                key={key}
                fieldKey={key}
                value={formData.cifExtracted[key]}
                language={language}
                onChange={(val) => updateFormData({ cifExtracted: { ...formData.cifExtracted, [key]: val } as typeof formData.cifExtracted })}
              />
            ))}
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
