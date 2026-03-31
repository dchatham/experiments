import { useState } from 'react';
import { ShieldCheck, Eye, EyeOff, Lock } from 'lucide-react';
import { useOnboardingStore } from '../../store';
import { UploadZone, type UploadState } from '../../components/UploadZone';

export type DigitalCertMode = 'mandatory' | 'optional';
export type DigitalCertTarget = 'owner' | 'company' | 'single';

interface Props {
  language?: 'es' | 'en';
  mode?: DigitalCertMode;
  target?: DigitalCertTarget;
  onValid?: () => void;
}

const COPY: Record<DigitalCertTarget, {
  badge?: { es: string; en: string };
  title: { es: string; en: string };
  subtitle: { es: string; en: string };
  fileLabel: { es: string; en: string };
  uploadLabel: { es: string; en: string };
  passwordLabel: { es: string; en: string };
}> = {
  owner: {
    badge: { es: 'Certificado Digital 1 de 2', en: 'Digital Certificate 1 of 2' },
    title: { es: 'Tu Certificado Digital Personal', en: 'Your Personal Digital Certificate' },
    subtitle: {
      es: 'Necesitamos tu Certificado Digital Personal como persona física para gestionar trámites con la Administración en tu nombre.',
      en: 'We need your Personal Digital Certificate as an individual to handle procedures with the Administration on your behalf.',
    },
    fileLabel: { es: 'Tu archivo .p12 o .pfx personal', en: 'Your personal .p12 or .pfx file' },
    uploadLabel: { es: 'Certificado Digital Personal', en: 'Personal Digital Certificate' },
    passwordLabel: { es: 'Contraseña de tu Certificado Digital Personal', en: 'Personal Digital Certificate password' },
  },
  company: {
    badge: { es: 'Certificado Digital 2 de 2', en: 'Digital Certificate 2 of 2' },
    title: { es: 'Certificado Digital de la S.L.', en: 'Company Digital Certificate' },
    subtitle: {
      es: 'El Certificado Digital de la S.L. está emitido a nombre de la empresa con su NIF. Lo usamos para actuar ante la AEAT y otros organismos en nombre de la sociedad.',
      en: "The Company Digital Certificate is issued in the company's name with its tax ID. We use it to act before the tax authority and other agencies on behalf of the company.",
    },
    fileLabel: { es: 'Archivo .p12 o .pfx de la S.L.', en: 'Company .p12 or .pfx file' },
    uploadLabel: { es: 'Certificado Digital de la S.L.', en: 'Company Digital Certificate' },
    passwordLabel: { es: 'Contraseña del Certificado Digital de la empresa', en: 'Company Digital Certificate password' },
  },
  single: {
    title: { es: 'Certificado Digital', en: 'Digital Certificate' },
    subtitle: {
      es: 'Necesitamos tu Certificado Digital para gestionar trámites con la Administración en tu nombre.',
      en: 'We need your Digital Certificate to handle procedures with the Administration on your behalf.',
    },
    fileLabel: { es: 'Archivo .p12 o .pfx', en: '.p12 or .pfx file' },
    uploadLabel: { es: 'Certificado Digital', en: 'Digital Certificate' },
    passwordLabel: { es: 'Contraseña del Certificado Digital', en: 'Digital Certificate password' },
  },
};

export function StepDigitalCert({ language = 'es', mode = 'mandatory', target = 'single', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();

  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [showPassword, setShowPassword] = useState(false);

  const hasCert = mode === 'optional' ? formData.hasDigitalCert : true;

  const password =
    target === 'owner'
      ? formData.ownerCertPassword
      : target === 'company'
      ? formData.companyCertPassword
      : formData.certPassword;

  const setPassword = (v: string) => {
    if (target === 'owner') updateFormData({ ownerCertPassword: v });
    else if (target === 'company') updateFormData({ companyCertPassword: v });
    else updateFormData({ certPassword: v });
  };

  const handleUpload = () => {
    setUploadState('scanning');
    setTimeout(() => setUploadState('done'), 2000);
  };

  const handleReset = () => setUploadState('idle');

  const isValid =
    mode === 'optional'
      ? !hasCert || (uploadState === 'done' && password.length >= 4)
      : uploadState === 'done' && password.length >= 4;

  const copy = COPY[target];
  const l = language;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        {/* Badge for dual-cert flow */}
        {copy.badge && (
          <span className="self-start px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400">
            {l === 'es' ? copy.badge.es : copy.badge.en}
          </span>
        )}
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {l === 'es' ? copy.title.es : copy.title.en}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {l === 'es' ? copy.subtitle.es : copy.subtitle.en}
        </p>
      </div>

      {/* Optional toggle */}
      {mode === 'optional' && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {l === 'es' ? '¿Tienes Certificado Digital?' : 'Do you have a Digital Certificate?'}
          </p>
          <div className="flex gap-2">
            {[
              { value: true, label: l === 'es' ? 'Sí' : 'Yes' },
              { value: false, label: l === 'es' ? 'No' : 'No' },
            ].map(({ value, label }) => {
              const selected = hasCert === value;
              return (
                <button
                  key={String(value)}
                  type="button"
                  onClick={() => {
                    updateFormData({ hasDigitalCert: value });
                    if (!value) setUploadState('idle');
                  }}
                  className={[
                    'flex-1 h-11 rounded-lg border text-sm font-medium transition-all',
                    selected
                      ? 'border-candosa-brand bg-candosa-brand/5 text-candosa-brand dark:bg-candosa-brand/10'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300',
                  ].join(' ')}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Upload + password */}
      {hasCert && (
        <>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {l === 'es' ? copy.fileLabel.es : copy.fileLabel.en}
            </label>
            <UploadZone
              label={l === 'es' ? copy.uploadLabel.es : copy.uploadLabel.en}
              state={uploadState}
              language={language}
              onUpload={handleUpload}
              onReset={handleReset}
            />
          </div>

          {uploadState === 'done' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {l === 'es' ? copy.passwordLabel.es : copy.passwordLabel.en}
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={l === 'es' ? 'Contraseña' : 'Password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 pl-9 pr-10 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {l === 'es'
                  ? 'Se almacena cifrada y solo se usa para tramitar en tu nombre.'
                  : 'Stored encrypted and only used to process on your behalf.'}
              </p>
            </div>
          )}

          <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800">
            <ShieldCheck size={16} className="text-blue-600 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700 dark:text-blue-400">
              {l === 'es'
                ? 'Tu Certificado Digital se transmite por conexión cifrada TLS y se guarda en bóveda segura. Candosa nunca comparte tu Certificado Digital con terceros.'
                : 'Your Digital Certificate is transmitted over TLS-encrypted connection and stored in a secure vault. Candosa never shares your Digital Certificate with third parties.'}
            </p>
          </div>
        </>
      )}

      {mode === 'optional' && !hasCert && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800">
          <ShieldCheck size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 dark:text-amber-400">
            {l === 'es'
              ? 'Sin Certificado Digital, algunos trámites requerirán tu firma manual. Podrás añadirlo más adelante desde tu panel.'
              : 'Without a Digital Certificate, some procedures will require your manual signature. You can add it later from your dashboard.'}
          </p>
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
