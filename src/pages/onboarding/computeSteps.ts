import { type FormData, isRegionRefused, isPlanRefused } from './store';

export type StepId =
  // Sections 1–3
  | 'auth'
  | 'name'
  | 'personal-data'
  | 'phone'
  | 'region'
  | 'region-refused'
  | 'plan'
  | 'plan-refused'
  | 'payment'
  | 'hub'
  | 'id-upload'
  | 'iban'
  | 'social-security'
  | 'marital-status'
  // 4.A — Existing SL
  | 'sl-company-name'
  | 'sl-cif-upload'
  | 'sl-notary-upload'
  | 'sl-owner-cert'
  | 'sl-company-cert'
  | 'sl-address'
  | 'sl-employees'
  | 'sl-provisions'
  | 'sl-client-history'
  // 4.B — Creating SL
  | 'new-sl-company-names'
  | 'new-sl-activity'
  | 'new-sl-address'
  | 'new-sl-socios'
  | 'new-sl-administrators'
  | 'new-sl-capital'
  | 'new-sl-employees'
  | 'new-sl-provisions'
  | 'new-sl-digital-cert'
  // 4.C — Existing Autonomo
  | 'ea-registration-date'
  | 'ea-activity'
  | 'ea-address'
  | 'ea-benefits'
  | 'ea-employer'
  | 'ea-provisions'
  | 'ea-digital-cert'
  | 'ea-client-history'
  // 4.D — Creating Autonomo
  | 'ca-activity'
  | 'ca-past-activity'
  | 'ca-address'
  | 'ca-benefits'
  | 'ca-employer'
  | 'ca-provisions'
  | 'ca-digital-cert'
  // Summary + Terminal
  | 'summary'
  | 'complete';

export function computeSteps(formData: FormData): StepId[] {
  const steps: StepId[] = ['auth', 'name', 'personal-data', 'phone', 'region'];

  if (isRegionRefused(formData.region)) {
    steps.push('region-refused');
    return steps;
  }

  steps.push('plan');

  if (formData.plan && isPlanRefused(formData.region, formData.plan)) {
    steps.push('plan-refused');
    return steps;
  }

  steps.push('payment', 'hub', 'id-upload', 'iban', 'social-security', 'marital-status');

  switch (formData.plan) {
    case 'existing-sl':
      steps.push(
        'sl-company-name', 'sl-cif-upload', 'sl-notary-upload',
        'sl-owner-cert', 'sl-company-cert', 'sl-address',
        'sl-employees', 'sl-provisions', 'sl-client-history',
      );
      break;
    case 'alta-sl':
      steps.push(
        'new-sl-company-names', 'new-sl-activity', 'new-sl-address',
        'new-sl-socios', 'new-sl-administrators', 'new-sl-capital',
        'new-sl-employees', 'new-sl-provisions', 'new-sl-digital-cert',
      );
      break;
    case 'existing-autonomo':
      steps.push(
        'ea-registration-date', 'ea-activity', 'ea-address',
        'ea-benefits', 'ea-employer', 'ea-provisions',
        'ea-digital-cert', 'ea-client-history',
      );
      break;
    case 'alta-autonomo':
      steps.push(
        'ca-activity', 'ca-past-activity', 'ca-address',
        'ca-benefits', 'ca-employer', 'ca-provisions',
        'ca-digital-cert',
      );
      break;
    default:
      steps.push('summary', 'complete');
      return steps;
  }

  steps.push('summary', 'complete');
  return steps;
}
