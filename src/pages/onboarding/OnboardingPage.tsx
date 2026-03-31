import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { OnboardingShell } from './OnboardingShell';
import { useOnboardingStore } from './store';
import { computeSteps, type StepId } from './computeSteps';

// Section 1-3 steps
import { Step01Auth } from './steps/Step01Auth';
import { Step02Name } from './steps/Step02Name';
import { StepPersonalData } from './steps/StepPersonalData';
import { StepPhone } from './steps/StepPhone';
import { Step03Region } from './steps/Step03Region';
import { Step04Plan } from './steps/Step04Plan';
import { Step05Payment } from './steps/Step05Payment';
import { Step06Hub } from './steps/Step06Hub';
import { Step07IdUpload } from './steps/Step07IdUpload';
import { Step08Iban } from './steps/Step08Iban';
import { Step09SocialSecurity } from './steps/Step09SocialSecurity';
import { Step10MaritalStatus } from './steps/Step10MaritalStatus';
import { StepRefused } from './steps/StepRefused';
import { StepSummary } from './steps/StepSummary';

// Shared Section 4 steps
import { StepActivity } from './steps/shared/StepActivity';
import { StepAddress } from './steps/shared/StepAddress';
import { StepEmployees } from './steps/shared/StepEmployees';
import { StepProvisions } from './steps/shared/StepProvisions';
import { StepDigitalCert } from './steps/shared/StepDigitalCert';
import { StepClientHistory } from './steps/shared/StepClientHistory';

// 4.A — Existing SL
import { StepSL_CompanyName } from './steps/sl/StepSL_CompanyName';
import { StepSL_CifUpload } from './steps/sl/StepSL_CifUpload';
import { StepSL_NotaryUpload } from './steps/sl/StepSL_NotaryUpload';

// 4.B — Creating SL
import { StepNewSL_CompanyNames } from './steps/new-sl/StepNewSL_CompanyNames';
import { StepNewSL_Socios } from './steps/new-sl/StepNewSL_Socios';
import { StepNewSL_Administrators } from './steps/new-sl/StepNewSL_Administrators';
import { StepNewSL_Capital } from './steps/new-sl/StepNewSL_Capital';

// 4.C/D — Autonomo
import { StepAuto_RegistrationDate } from './steps/auto/StepAuto_RegistrationDate';
import { StepAuto_PastActivity } from './steps/auto/StepAuto_PastActivity';
import { StepAuto_Benefits } from './steps/auto/StepAuto_Benefits';
import { StepAuto_Employer } from './steps/auto/StepAuto_Employer';


// Steps that trigger native form submit for validation
const FORM_STEPS: StepId[] = [
  'name',
  'personal-data',
  'phone',
  'iban',
  'social-security',
  'marital-status',
  'sl-company-name',
  'sl-cif-upload',
  'sl-notary-upload',
  'sl-owner-cert',
  'sl-company-cert',
  'sl-address',
  'sl-employees',
  'sl-provisions',
  'sl-client-history',
  'new-sl-company-names',
  'new-sl-activity',
  'new-sl-address',
  'new-sl-socios',
  'new-sl-administrators',
  'new-sl-capital',
  'new-sl-employees',
  'new-sl-provisions',
  'new-sl-digital-cert',
  'ea-registration-date',
  'ea-activity',
  'ea-address',
  'ea-benefits',
  'ea-employer',
  'ea-provisions',
  'ea-digital-cert',
  'ea-client-history',
  'ca-activity',
  'ca-past-activity',
  'ca-address',
  'ca-benefits',
  'ca-employer',
  'ca-provisions',
  'ca-digital-cert',
  'summary',
];

// ─── Main page ────────────────────────────────────────────────────────────────
export function OnboardingPage() {
  const { formData, language } = useOnboardingStore();
  const { stepId: urlStepId } = useParams<{ stepId: string }>();
  const navigate = useNavigate();

  const [maritalCanAdvance, setMaritalCanAdvance] = useState(false);

  const steps = computeSteps(formData);
  const stepId = (urlStepId ?? 'auth') as StepId;
  const currentStepIndex = Math.max(0, steps.indexOf(stepId));

  const totalSteps = steps.filter((s) => !['region-refused', 'plan-refused', 'complete'].includes(s)).length;
  const isFormStep = FORM_STEPS.includes(stepId);
  const progress = Math.round((currentStepIndex / Math.max(totalSteps - 1, 1)) * 100);

  // Redirect bare /onboarding to /onboarding/auth
  useEffect(() => {
    if (!urlStepId) {
      navigate('/onboarding/auth', { replace: true });
    }
  }, [urlStepId, navigate]);

  const goToNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      navigate(`/onboarding/${steps[nextIndex]}`);
    }
  };

  const goToPrev = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      navigate(`/onboarding/${steps[prevIndex]}`);
    }
  };

  const handleSaveExit = () => {
    alert(language === 'es' ? 'Progreso guardado. Puedes continuar en cualquier momento.' : 'Progress saved. You can continue any time.');
  };

  const handleNext = () => {
    if (isFormStep) {
      const form = document.getElementById('step-form') as HTMLFormElement;
      form?.requestSubmit();
    } else {
      goToNext();
    }
  };

  // Footer CTA
  const ctaLabel = (() => {
    if (stepId === 'plan') return language === 'es' ? 'Proceder al pago' : 'Proceed to payment';
    if (stepId === 'payment') return null;
    if (stepId === 'hub') return null;

    if (stepId === 'summary') return language === 'es' ? 'Confirmar y enviar' : 'Confirm and submit';
    if (stepId === 'complete') return null;
    if (['region-refused', 'plan-refused'].includes(stepId)) return null;
    return language === 'es' ? 'Continuar' : 'Continue';
  })();

  const canAdvance = (() => {
    if (stepId === 'region') return !!formData.region;
    if (stepId === 'plan') return !!formData.plan;
    if (stepId === 'id-upload') return !!formData.idType && !!formData.idExtracted.name;

    if (stepId === 'marital-status') return maritalCanAdvance;
    if (['new-sl-activity', 'ea-activity', 'ca-activity'].includes(stepId)) return formData.activities.length > 0;
    if (stepId === 'ca-past-activity') return formData.wasAutonomoBefore !== null && (!formData.wasAutonomoBefore || formData.previousAutonomoDate.length > 0);
    if (stepId === 'new-sl-company-names') return formData.companyNameOptions.every((v) => v.trim().length > 0);
    return true;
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
      hideCard={stepId === 'hub'}
      footer={
        ctaLabel ? (
          <button
            onClick={handleNext}
            disabled={!canAdvance}
            className="flex items-center gap-2 h-11 px-6 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-400 dark:disabled:text-gray-500 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm"
          >
            {ctaLabel}
            <ArrowRight size={16} />
          </button>
        ) : null
      }
    >
      <StepContent
        stepId={stepId}
        language={language}
        onNext={goToNext}
        onBack={goToPrev}
        onMaritalCanAdvance={setMaritalCanAdvance}
      />
    </OnboardingShell>
  );
}

// ─── Step renderer ────────────────────────────────────────────────────────────
function StepContent({
  stepId,
  language,
  onNext,
  onBack,
  onMaritalCanAdvance,
}: {
  stepId: StepId;
  language: 'es' | 'en';
  onNext: () => void;
  onBack: () => void;
  onMaritalCanAdvance: (can: boolean) => void;
}) {
  switch (stepId) {
    // ── Sections 1–3 ────────────────────────────────────────────────────────
    case 'auth':
      return <Step01Auth language={language} onValid={onNext} />;
    case 'name':
      return <Step02Name language={language} onValid={onNext} />;
    case 'personal-data':
      return <StepPersonalData language={language} onValid={onNext} />;
    case 'phone':
      return <StepPhone language={language} onValid={onNext} />;
    case 'region':
      return <Step03Region language={language} />;
    case 'region-refused':
      return <StepRefused reason="navarra" language={language} onBack={onBack} />;
    case 'plan':
      return <Step04Plan language={language} />;
    case 'plan-refused':
      return <StepRefused reason="pais-vasco-sl" language={language} onBack={onBack} />;
    case 'payment':
      return <Step05Payment language={language} onPaid={onNext} />;
    case 'hub':
      return <Step06Hub language={language} onContinue={onNext} />;
    case 'id-upload':
      return <Step07IdUpload language={language} />;
    case 'iban':
      return <Step08Iban language={language} onValid={onNext} />;
    case 'social-security':
      return <Step09SocialSecurity language={language} onValid={onNext} />;
    case 'marital-status':
      return <Step10MaritalStatus language={language} onValid={onNext} onCanAdvance={onMaritalCanAdvance} />;

    // ── 4.A Existing SL ─────────────────────────────────────────────────────
    case 'sl-company-name':
      return <StepSL_CompanyName language={language} onValid={onNext} />;
    case 'sl-cif-upload':
      return <StepSL_CifUpload language={language} onValid={onNext} />;
    case 'sl-notary-upload':
      return <StepSL_NotaryUpload language={language} onValid={onNext} />;
    case 'sl-owner-cert':
      return <StepDigitalCert language={language} mode="mandatory" target="owner" onValid={onNext} />;
    case 'sl-company-cert':
      return <StepDigitalCert language={language} mode="mandatory" target="company" onValid={onNext} />;
    case 'sl-address':
      return <StepAddress language={language} mode="existing-company" onValid={onNext} />;
    case 'sl-employees':
      return <StepEmployees language={language} mode="existing" onValid={onNext} />;
    case 'sl-provisions':
      return <StepProvisions language={language} onValid={onNext} />;
    case 'sl-client-history':
      return <StepClientHistory language={language} onValid={onNext} />;

    // ── 4.B Creating SL ──────────────────────────────────────────────────────
    case 'new-sl-company-names':
      return <StepNewSL_CompanyNames language={language} onValid={onNext} />;
    case 'new-sl-activity':
      return <StepActivity language={language} onValid={onNext} />;
    case 'new-sl-address':
      return <StepAddress language={language} mode="creating" onValid={onNext} />;
    case 'new-sl-socios':
      return <StepNewSL_Socios language={language} onValid={onNext} />;
    case 'new-sl-administrators':
      return <StepNewSL_Administrators language={language} onValid={onNext} />;
    case 'new-sl-capital':
      return <StepNewSL_Capital language={language} onValid={onNext} />;
    case 'new-sl-employees':
      return <StepEmployees language={language} mode="creating" onValid={onNext} />;
    case 'new-sl-provisions':
      return <StepProvisions language={language} onValid={onNext} />;
    case 'new-sl-digital-cert':
      return <StepDigitalCert language={language} mode="optional" target="single" onValid={onNext} />;

    // ── 4.C Existing Autonomo ────────────────────────────────────────────────
    case 'ea-registration-date':
      return <StepAuto_RegistrationDate language={language} onValid={onNext} />;
    case 'ea-activity':
      return <StepActivity language={language} onValid={onNext} />;
    case 'ea-address':
      return <StepAddress language={language} mode="creating" onValid={onNext} />;
    case 'ea-benefits':
      return <StepAuto_Benefits language={language} onValid={onNext} />;
    case 'ea-employer':
      return <StepAuto_Employer language={language} onValid={onNext} />;
    case 'ea-provisions':
      return <StepProvisions language={language} onValid={onNext} />;
    case 'ea-digital-cert':
      return <StepDigitalCert language={language} mode="mandatory" target="single" onValid={onNext} />;
    case 'ea-client-history':
      return <StepClientHistory language={language} onValid={onNext} />;

    // ── 4.D Creating Autonomo ────────────────────────────────────────────────
    case 'ca-activity':
      return <StepActivity language={language} onValid={onNext} />;
    case 'ca-past-activity':
      return <StepAuto_PastActivity language={language} onValid={onNext} />;
    case 'ca-address':
      return <StepAddress language={language} mode="creating" onValid={onNext} />;
    case 'ca-benefits':
      return <StepAuto_Benefits language={language} onValid={onNext} />;
    case 'ca-employer':
      return <StepAuto_Employer language={language} onValid={onNext} />;
    case 'ca-provisions':
      return <StepProvisions language={language} onValid={onNext} />;
    case 'ca-digital-cert':
      return <StepDigitalCert language={language} mode="optional" target="single" onValid={onNext} />;

    // ── Summary ──────────────────────────────────────────────────────────────
    case 'summary':
      return <StepSummary language={language} onValid={onNext} />;

    // ── Terminal ─────────────────────────────────────────────────────────────
    case 'complete':
      return <CompletionScreen language={language} />;

    default:
      return null;
  }
}

function CompletionScreen({ language }: { language: 'es' | 'en' }) {
  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
        <svg className="w-8 h-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {language === 'es' ? '¡Cuestionario completado!' : 'Questionnaire complete!'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-[400px]">
          {language === 'es'
            ? 'Nuestro equipo revisará tu información y se pondrá en contacto contigo pronto.'
            : 'Our team will review your information and get in touch with you soon.'}
        </p>
      </div>
      <a
        href="/customer-dashboard"
        className="flex items-center gap-2 h-11 px-6 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm"
      >
        {language === 'es' ? 'Ir al panel de cliente' : 'Go to customer dashboard'}
        <ArrowRight size={14} />
      </a>
    </div>
  );
}
