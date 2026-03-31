import { type FormData } from '../onboarding/store';
import { type StepId } from '../onboarding/computeSteps';

export type { StepId };
export type Lang = 'es' | 'en';

/* ─── Message model ─── */

export interface ChatMessage {
  id: string;
  sender: 'candosa' | 'user' | 'system';
  text: string;
  timestamp: string;
  /** If set, this message is rendered with a "TEMPLATE" badge */
  isTemplate?: boolean;
}

/* ─── Input types (legacy — kept for backward compat) ─── */

export interface ButtonOption {
  label: string;
  value: string;
}

export interface ListItem {
  label: string;
  sublabel?: string;
  value: string;
}

export interface FieldDef {
  key: string;
  label: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'password' | 'date';
  validation?: RegExp;
  errorMsg?: string;
}

export interface CheckboxItem {
  key: string;
  label: string;
}

export type WaInputDef =
  // ── Legacy inputs (kept for simulation backward compat) ──────────────────
  | { type: 'buttons'; options: ButtonOption[] }
  | { type: 'list'; title: string; items: ListItem[] }
  | { type: 'text'; placeholder: string; validation?: RegExp; errorMsg?: string }
  | { type: 'multi-text'; fields: FieldDef[] }
  | { type: 'file-upload'; label: string; mockResult?: Record<string, string> }
  | { type: 'payment'; planLabel: string; price: string }
  | { type: 'calendar' }
  | { type: 'checkbox-group'; items: CheckboxItem[] }
  | { type: 'info'; actionLabel: string }
  | { type: 'terminal'; actionLabel?: string }
  // ── WA-native inputs ──────────────────────────────────────────────────────
  /**
   * WhatsApp Flow — opens an in-app multi-screen form.
   * Defined in flowDefinitions.ts. Replaces multiple back-and-forth text inputs.
   */
  | { type: 'wa-flow'; flowId: string; ctaLabel: string }
  /**
   * Document photo request — user sends an image via WhatsApp.
   * No OCR: Candosa team reviews manually or user fills key details in the preceding Flow.
   */
  | { type: 'document-request'; docLabel: string; instructions: string[] }
  /**
   * Link CTA — a tappable URL button appended to a message.
   * Used for payment links, Calendly, help articles, etc.
   */
  | { type: 'link-cta'; label: string; url?: string }

/* ─── WA Flow schema ─────────────────────────────────────────────────────── */
/*
 * Mirrors the Meta WhatsApp Flows API schema (simplified for design tooling).
 * Actual submission to Meta requires the full JSON spec.
 */

export type WaFlowComponentType =
  | 'TextInput'
  | 'DatePicker'
  | 'RadioButtons'
  | 'Checkboxes'
  | 'Dropdown'
  | 'OptIn'
  | 'TextBody'
  | 'TextCaption';

export type WaFlowComponent =
  | {
      type: 'TextInput';
      name: string;
      label: string;
      required?: boolean;
      /** 'text' | 'email' | 'phone' | 'number' | 'passcode' */
      inputType?: string;
      helperText?: string;
      placeholder?: string;
    }
  | {
      type: 'DatePicker';
      name: string;
      label: string;
      required?: boolean;
      helperText?: string;
    }
  | {
      type: 'RadioButtons';
      name: string;
      label: string;
      required?: boolean;
      options: { id: string; title: string; description?: string }[];
      /** Conditional routing — when this field changes navigate to a different screen */
      routing?: { [value: string]: string };
    }
  | {
      type: 'Checkboxes';
      name: string;
      label: string;
      required?: boolean;
      options: { id: string; title: string }[];
    }
  | {
      type: 'Dropdown';
      name: string;
      label: string;
      required?: boolean;
      options: { id: string; title: string }[];
    }
  | {
      type: 'OptIn';
      name: string;
      label: string;
      required?: boolean;
    }
  | { type: 'TextBody'; text: string }
  | { type: 'TextCaption'; text: string };

export interface WaFlowScreen {
  id: string;
  /** Shown in the screen header bar */
  title: string;
  /** Terminal screens show "Submit" instead of "Next" */
  terminal?: boolean;
  components: WaFlowComponent[];
}

export interface WaFlowDef {
  id: string;
  /** Display name shown in script/map views */
  name: string;
  description?: string;
  screens: WaFlowScreen[];
}

/* ─── Exchange: one Candosa turn + one user response ────────────────────── */

export interface WaExchange {
  /** Candosa message(s) to display before the input */
  messages: string[];
  /** Input widget */
  input: WaInputDef;
  /** Persist the answer to the store */
  onAnswer: (answer: string, update: (d: Partial<FormData>) => void) => void;
  /** How to render the user's reply in the chat */
  formatAnswer?: (answer: string, lang: Lang) => string;
  /** Suppress this exchange if condition holds */
  shouldSkip?: (fd: Partial<FormData>) => boolean | undefined;
  /**
   * 'template' — message is initiated by Candosa outside the 24h session window.
   *   Must be a pre-approved Meta template. Renders with a TEMPLATE badge.
   * 'session' — free-form message within the 24h window (default).
   */
  messageType?: 'template' | 'session';
}

/* ─── Step definition ─── */

export interface WaStepDef {
  /** Legacy: accepts StepId */
  id: StepId;
  getExchanges: (fd: FormData, lang: Lang) => WaExchange[];
}

/** Generic step def — accepts any string ID (used for WA-specific step IDs) */
export interface WaStepDefG<T extends string = string> {
  id: T;
  getExchanges: (fd: Partial<FormData>, lang: Lang) => WaExchange[];
}
