import { create } from 'zustand';

export type SoftStep =
  | 'welcome'        // Screen 2: identity confirmation
  | 'wrong-user'     // Screen 2.1: not me fallback
  | 'payment'        // Screen 3: payment summary
  | 'stripe-redirect'// Screen 4: stripe loading
  | 'success';       // Screen 5: success

export type BillingStatus = 'pending' | 'active';

export interface SoftUser {
  name: string;
  email: string;
  accountType: string;
  clientSince: string;
}

interface SoftOnboardingStore {
  currentStep: SoftStep;
  billingStatus: BillingStatus;
  user: SoftUser;
  language: 'es' | 'en';
  theme: 'light' | 'dark';
  nextPaymentDate: string;

  setStep: (step: SoftStep) => void;
  setBillingActive: () => void;
  setLanguage: (lang: 'es' | 'en') => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useSoftOnboardingStore = create<SoftOnboardingStore>((set) => ({
  currentStep: 'welcome',
  billingStatus: 'pending',
  user: {
    name: 'Fernando Ramirez',
    email: 'fernando@example.com',
    accountType: 'Autónomo',
    clientSince: '02/08/2021',
  },
  language: 'es',
  theme: 'light',
  nextPaymentDate: '01/04/2026',

  setStep: (step) => set({ currentStep: step }),
  setBillingActive: () => set({ billingStatus: 'active' }),
  setLanguage: (language) => set({ language }),
  setTheme: (theme) => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    set({ theme });
  },
}));
