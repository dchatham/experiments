import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useOnboardingStore } from '../../store';
import { UploadZone, ExtractedField, type UploadState } from '../../components/UploadZone';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

const MOCK_NOTARY_DATA = {
  shareholders: 'María García López (60%), Carlos Martínez Ruiz (40%)',
  corporatePurpose: 'Desarrollo y comercialización de software y servicios tecnológicos',
  shareCapital: '3.000,00 €',
  governance: 'Administrador único',
  administrator: 'María García López',
};

export function StepSL_NotaryUpload({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();
  const [uploadState, setUploadState] = useState<UploadState>('idle');

  const handleUpload = () => {
    setUploadState('scanning');
    setTimeout(() => {
      setUploadState('done');
      updateFormData({ notaryExtracted: MOCK_NOTARY_DATA });
    }, 2500);
  };

  const handleReset = () => setUploadState('idle');

  const isValid = uploadState === 'done';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? 'Sube tu escritura notarial' : 'Upload your notary deed'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'es'
            ? 'La escritura de constitución contiene la información societaria clave que necesitamos para gestionar tu empresa.'
            : 'The deed of incorporation contains the key corporate information we need to manage your company.'}
        </p>
      </div>

      <UploadZone
        label={language === 'es' ? 'Escritura notarial' : 'Notary deed'}
        state={uploadState}
        language={language}
        onUpload={handleUpload}
        onReset={handleReset}
      />

      {/* Extracted data */}
      {uploadState === 'done' && formData.notaryExtracted.administrator && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {language === 'es' ? 'Datos extraídos. Revisa y edita si es necesario.' : 'Data extracted. Review and edit if needed.'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(formData.notaryExtracted) as (keyof typeof formData.notaryExtracted)[]).map((key) => (
              <ExtractedField
                key={key}
                fieldKey={key}
                value={formData.notaryExtracted[key]}
                language={language}
                onChange={(val) => updateFormData({ notaryExtracted: { ...formData.notaryExtracted, [key]: val } })}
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
