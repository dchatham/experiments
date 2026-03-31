import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { OnboardingShell } from './OnboardingShell';
import { useOnboardingStore } from './store';

import { Step01Auth } from './steps/Step01Auth';
import { StepPhone } from './steps/StepPhone';
import { Step07IdUpload } from './steps/Step07IdUpload';
import { Step08Iban } from './steps/Step08Iban';
import { Step09SocialSecurity } from './steps/Step09SocialSecurity';
import { Step10MaritalStatus } from './steps/Step10MaritalStatus';

type SocioStepId = 'auth' | 'phone' | 'id-upload' | 'iban' | 'social-security' | 'marital-status' | 'complete';

const SOCIO_STEPS: SocioStepId[] = ['auth', 'phone', 'id-upload', 'iban', 'social-security', 'marital-status', 'complete'];
const FORM_STEPS: SocioStepId[] = ['phone', 'iban', 'social-security', 'marital-status'];

export function SociosPage() {
  const { language } = useOnboardingStore();
  const { stepId: urlStepId } = useParams<{ stepId: string }>();
  const navigate = useNavigate();
  const [maritalCanAdvance, setMaritalCanAdvance] = useState(false);

  const stepId = (urlStepId ?? 'auth') as SocioStepId;
  const currentStepIndex = Math.max(0, SOCIO_STEPS.indexOf(stepId));
  const totalSteps = SOCIO_STEPS.filter((s) => s !== 'complete').length;
  const progress = Math.round((currentStepIndex / Math.max(totalSteps - 1, 1)) * 100);

  const isFormStep = FORM_STEPS.includes(stepId);

  // Redirect bare /socios to /socios/auth
  useEffect(() => {
    if (!urlStepId) {
      navigate('/socios/auth', { replace: true });
    }
  }, [urlStepId, navigate]);

  const goToNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < SOCIO_STEPS.length) {
      navigate(`/socios/${SOCIO_STEPS[nextIndex]}`);
    }
  };

  const goToPrev = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      navigate(`/socios/${SOCIO_STEPS[prevIndex]}`);
    }
  };

  const handleNext = () => {
    if (isFormStep) {
      const form = document.getElementById('step-form') as HTMLFormElement;
      form?.requestSubmit();
    } else {
      goToNext();
    }
  };

  const handleSaveExit = () => {
    alert(language === 'es' ? 'Progreso guardado.' : 'Progress saved.');
  };

  const canAdvance = stepId === 'marital-status' ? maritalCanAdvance : true;

  const ctaLabel = (() => {
    if (stepId === 'complete') return null;
    return language === 'es' ? 'Continuar' : 'Continue';
  })();

  // Auth step renders as standalone Auth0-style page (no shell)
  if (stepId === 'auth') {
    return <Step01Auth language={language} onValid={goToNext} />;
  }

  return (
    <OnboardingShell
      progress={progress}
      onBack={goToPrev}
      onSaveExit={handleSaveExit}
      footer={
        ctaLabel ? (
          <button
            onClick={handleNext}
            disabled={!canAdvance}
            className="flex items-center gap-2 h-11 px-6 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {ctaLabel}
            <ArrowRight size={16} />
          </button>
        ) : null
      }
    >
      {stepId === 'phone' && (
        <StepPhone language={language} onValid={goToNext} />
      )}
      {stepId === 'id-upload' && (
        <Step07IdUpload language={language} onValid={goToNext} />
      )}
      {stepId === 'iban' && (
        <Step08Iban language={language} onValid={goToNext} />
      )}
      {stepId === 'social-security' && (
        <Step09SocialSecurity language={language} onValid={goToNext} />
      )}
      {stepId === 'marital-status' && (
        <Step10MaritalStatus language={language} onValid={goToNext} onCanAdvance={setMaritalCanAdvance} />
      )}
      {stepId === 'complete' && (
        <SocioCompleteScreen language={language} />
      )}
    </OnboardingShell>
  );
}

function SocioCompleteScreen({ language }: { language: 'es' | 'en' }) {
  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
        <svg className="w-8 h-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {language === 'es' ? '¡Cuestionario de socio completado!' : 'Shareholder questionnaire complete!'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-[400px]">
          {language === 'es'
            ? 'Hemos recibido tu información. El administrador de la sociedad será notificado.'
            : 'We have received your information. The company administrator will be notified.'}
        </p>
      </div>
    </div>
  );
}
