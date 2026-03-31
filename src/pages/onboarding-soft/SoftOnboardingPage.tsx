import { useNavigate } from 'react-router-dom';
import { useSoftOnboardingStore, SoftStep } from './store';
import { SoftOnboardingShell } from './SoftOnboardingShell';
import { Step01Welcome } from './steps/Step01Welcome';
import { Step02WrongUser } from './steps/Step02WrongUser';
import { Step03PaymentSummary, Step03Footer } from './steps/Step03PaymentSummary';
import { Step04StripeRedirect } from './steps/Step04StripeRedirect';
import { Step05Success } from './steps/Step05Success';

// ── Progress map ──────────────────────────────────────────────────────────────
const PROGRESS: Record<SoftStep, number> = {
  welcome: 20,
  'wrong-user': 20,
  payment: 60,
  'stripe-redirect': 80,
  success: 100,
};

// ── Back navigation map (null = no back button) ────────────────────────────────
const BACK_MAP: Partial<Record<SoftStep, SoftStep>> = {
  'wrong-user': 'welcome',
  payment: 'welcome',
};

export function SoftOnboardingPage() {
  const navigate = useNavigate();
  const { currentStep, setStep, setBillingActive } = useSoftOnboardingStore();

  const handleBack = () => {
    const prev = BACK_MAP[currentStep];
    if (prev) setStep(prev);
  };

  // ── Render step content ────────────────────────────────────────────────────
  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <Step01Welcome
            onConfirm={() => setStep('payment')}
            onNotMe={() => setStep('wrong-user')}
          />
        );
      case 'wrong-user':
        return <Step02WrongUser />;
      case 'payment':
        return <Step03PaymentSummary onContinue={() => setStep('stripe-redirect')} />;
      case 'stripe-redirect':
        return <Step04StripeRedirect onComplete={() => setStep('success')} />;
      case 'success':
        return (
          <Step05Success
            onExplore={() => {
              setBillingActive();
              navigate('/customer-dashboard');
            }}
          />
        );
    }
  };

  // ── Render sticky footer CTA ───────────────────────────────────────────────
  const renderFooter = () => {
    switch (currentStep) {
      case 'payment':
        return <Step03Footer onContinue={() => setStep('stripe-redirect')} />;
      // All other steps have inline CTAs inside the card
      default:
        return null;
    }
  };

  const hasBack = currentStep in BACK_MAP;
  const hideHelp = currentStep === 'stripe-redirect' || currentStep === 'success';
  const hideCard = true;

  return (
    <SoftOnboardingShell
      progress={PROGRESS[currentStep]}
      onBack={hasBack ? handleBack : undefined}
      footer={renderFooter()}
      hideCard={hideCard}
      hideHelp={hideHelp}
    >
      {renderStep()}
    </SoftOnboardingShell>
  );
}
