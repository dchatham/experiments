/**
 * WA step sequence computation — separate from the card-based onboarding.
 *
 * Three independent conversation flows:
 *  - Main onboarding (all new + existing clients)
 *  - Socios (shareholders invited after main SL registration)
 *  - Soft onboarding (Liberfy migration)
 */
import { type FormData, isRegionRefused, isPlanRefused } from '../onboarding/store';

/* ─── Step ID unions ─────────────────────────────────────────────────────── */

export type WaMainStepId =
  | 'wa-welcome'          // TEMPLATE: open convo, explains Candosa, Start button
  | 'wa-region'           // LIST: fiscal region selection
  | 'wa-region-refused'   // TEMPLATE: Navarra not supported
  | 'wa-plan'             // LIST: plan selection (4 options)
  | 'wa-plan-refused'     // TEMPLATE: PaisVasco + SL not supported
  | 'wa-payment'          // TEMPLATE: payment link CTA
  | 'wa-hub'              // SESSION: manager intro + call booking
  | 'wa-personal-info'    // SESSION: WA Flow — identity, address, banking, SS, marital
  | 'wa-doc-id'           // SESSION: document-request — ID photo for verification
  | 'wa-spouse-doc'       // SESSION: document-request — spouse ID (gananciales only)
  | 'wa-plan-data'        // SESSION: WA Flow — plan-specific questions
  | 'wa-summary'          // SESSION: confirmation before submit
  | 'wa-complete';        // SESSION: completion message

export type WaSociosStepId =
  | 'ws-welcome'          // TEMPLATE: invitation from company
  | 'ws-intro'            // SESSION: brief explanation
  | 'ws-personal-info'    // SESSION: WA Flow — identity, address, banking, SS, marital
  | 'ws-doc-id'           // SESSION: document-request — ID photo
  | 'ws-spouse-doc'       // SESSION: document-request — spouse ID (gananciales)
  | 'ws-complete';        // SESSION: completion

export type WaSoftStepId =
  | 'wsft-welcome'             // TEMPLATE: migration notification
  | 'wsft-migration-summary'   // SESSION: what was migrated
  | 'wsft-payment'             // SESSION: payment CTA (new billing)
  | 'wsft-update-data'         // SESSION: WA Flow — confirm/update details
  | 'wsft-digital-cert'        // SESSION: digital cert check
  | 'wsft-complete';           // SESSION: activation confirmation

/* ─── Compute functions ──────────────────────────────────────────────────── */

export function computeWaMainSteps(fd: Partial<FormData>): WaMainStepId[] {
  const steps: WaMainStepId[] = ['wa-welcome', 'wa-region'];

  if (isRegionRefused(fd.region as FormData['region'])) {
    steps.push('wa-region-refused');
    return steps;
  }

  steps.push('wa-plan');

  if (fd.plan && isPlanRefused(fd.region as FormData['region'], fd.plan as FormData['plan'])) {
    steps.push('wa-plan-refused');
    return steps;
  }

  steps.push('wa-payment', 'wa-hub', 'wa-personal-info', 'wa-doc-id');

  // Gananciales requires spouse ID document
  if (fd.isMarried && fd.maritalRegime === 'gananciales') {
    steps.push('wa-spouse-doc');
  }

  // Plan-specific data Flow (only if a plan is selected)
  if (fd.plan) {
    steps.push('wa-plan-data');
  }

  steps.push('wa-summary', 'wa-complete');
  return steps;
}

export function computeWaSociosSteps(fd: Partial<FormData>): WaSociosStepId[] {
  const steps: WaSociosStepId[] = ['ws-welcome', 'ws-intro', 'ws-personal-info', 'ws-doc-id'];

  if (fd.isMarried && fd.maritalRegime === 'gananciales') {
    steps.push('ws-spouse-doc');
  }

  steps.push('ws-complete');
  return steps;
}

export function computeWaSoftSteps(_fd: Partial<FormData>): WaSoftStepId[] {
  return [
    'wsft-welcome',
    'wsft-migration-summary',
    'wsft-payment',
    'wsft-update-data',
    'wsft-digital-cert',
    'wsft-complete',
  ];
}
