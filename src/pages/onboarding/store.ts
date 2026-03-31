import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Region = 'comun' | 'canarias' | 'navarra' | 'pais-vasco' | null;
export type Plan =
  | 'alta-autonomo'
  | 'alta-sl'
  | 'existing-autonomo'
  | 'existing-sl'
  | null;
export type IdType = 'spanish' | 'eu' | 'outside-eu' | null;
export type MaritalRegime = 'separacion-bienes' | 'gananciales' | 'participacion' | null;
export type GovernanceType = 'sole' | 'solidary' | 'joint' | null;
export type ActivityType = 'goods' | 'services';
export type ClientType = 'b2b' | 'b2c';
export type ActivityArea = 'spain' | 'eu' | 'worldwide';

export interface Socio {
  name: string;
  email: string;
  percentage: number;
}

export type Gender = 'male' | 'female' | 'other' | null;

export interface FormData {
  // ── Auth ─────────────────────────────────────────────────────────────────
  email: string;
  phone: string;
  // ── Name ─────────────────────────────────────────────────────────────────
  firstName: string;
  lastName: string;
  // ── Personal data ─────────────────────────────────────────────────────────
  dob: string;
  gender: Gender;
  nationality: string;
  // ── Region / Plan ─────────────────────────────────────────────────────────
  region: Region;
  plan: Plan;
  // ── General: ID Upload ────────────────────────────────────────────────────
  idType: IdType;
  idExtracted: { name: string; dob: string; placeOfBirth: string; address: string };
  // ── General: IBAN ────────────────────────────────────────────────────────
  iban: string;
  ibanDirectDebit: boolean;
  ibanOwner: boolean;
  // ── General: Social Security ──────────────────────────────────────────────
  socialSecurity: string;
  noSocialSecurity: boolean;
  // ── General: Marital Status ───────────────────────────────────────────────
  isMarried: boolean;
  maritalRegime: MaritalRegime;
  spouseIdExtracted: { name: string; dob: string };
  // ── Hub ───────────────────────────────────────────────────────────────────
  callBooked: boolean;
  // ── Section 4: Company name ───────────────────────────────────────────────
  companyName: string;
  companyNameOptions: string[];
  // ── Section 4: CIF ────────────────────────────────────────────────────────
  cifExtracted: {
    cif: string;
    legalName: string;
    fiscalAddress: string;
    dateOfIssuance: string;
    status: 'provisional' | 'definitivo' | '';
  };
  // ── Section 4: Notary deed ────────────────────────────────────────────────
  notaryExtracted: {
    shareholders: string;
    corporatePurpose: string;
    shareCapital: string;
    governance: string;
    administrator: string;
  };
  // ── Section 4: Digital certificates ──────────────────────────────────────
  ownerCertPassword: string;
  companyCertPassword: string;
  hasDigitalCert: boolean;
  certPassword: string;
  // ── Section 4: Address ────────────────────────────────────────────────────
  homeSameAsFiscal: boolean;
  fiscalStreet: string;
  fiscalFloor: string;
  fiscalCP: string;
  fiscalCity: string;
  fiscalProvince: string;
  hasDifferentNotificationAddress: boolean;
  notificationAddress: string;
  hasOtherLocal: boolean;
  otherLocalAddress: string;
  needsOpeningLicence: boolean;
  // ── Section 4: Employees ──────────────────────────────────────────────────
  hasEmployees: boolean;
  employeeCount: string;
  planningEmployees: boolean;
  employeesFrom: string;
  needsPayroll: boolean;
  // ── Section 4: Activities ─────────────────────────────────────────────────
  activities: string[];
  hasPremises: boolean | null;
  premisesAddress: string;
  registrationDate: string;
  // ── Section 4: Past activity ──────────────────────────────────────────────
  wasAutonomoBefore: boolean | null;
  previousAutonomoDate: string;
  // ── Section 4: Benefits ───────────────────────────────────────────────────
  hasUnemploymentBenefits: boolean;
  hasOtherBenefits: boolean;
  otherBenefitsDescription: string;
  // ── Section 4: Employer ───────────────────────────────────────────────────
  hasEmployer: boolean;
  // ── Section 4: Provisions ─────────────────────────────────────────────────
  estimatedBenefit: string;
  activityType: ActivityType[];
  clientType: ClientType[];
  activityArea: ActivityArea[];
  // ── Section 4: Socios / Governance ───────────────────────────────────────
  socios: Socio[];
  governanceType: GovernanceType;
  administrators: string[];
  capitalAmount: string;
  // ── Section 4: Client history ─────────────────────────────────────────────
  oldGestorEmail: string;
  hasClientHistory: boolean;
}

interface OnboardingStore {
  currentStep: number;
  formData: FormData;
  isLoggedIn: boolean;
  language: 'es' | 'en';
  theme: 'light' | 'dark';
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateFormData: (data: Partial<FormData>) => void;
  setLoggedIn: (value: boolean) => void;
  setLanguage: (lang: 'es' | 'en') => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

const defaultFormData: FormData = {
  email: '',
  phone: '',
  firstName: '',
  lastName: '',
  dob: '',
  gender: null,
  nationality: '',
  region: null,
  plan: null,
  idType: null,
  idExtracted: { name: '', dob: '', placeOfBirth: '', address: '' },
  iban: '',
  ibanDirectDebit: false,
  ibanOwner: false,
  socialSecurity: '',
  noSocialSecurity: false,
  isMarried: false,
  maritalRegime: null,
  spouseIdExtracted: { name: '', dob: '' },
  callBooked: false,
  companyName: '',
  companyNameOptions: ['', '', '', '', ''],
  cifExtracted: { cif: '', legalName: '', fiscalAddress: '', dateOfIssuance: '', status: '' },
  notaryExtracted: { shareholders: '', corporatePurpose: '', shareCapital: '', governance: '', administrator: '' },
  ownerCertPassword: '',
  companyCertPassword: '',
  hasDigitalCert: false,
  certPassword: '',
  homeSameAsFiscal: true,
  fiscalStreet: '',
  fiscalFloor: '',
  fiscalCP: '',
  fiscalCity: '',
  fiscalProvince: '',
  hasDifferentNotificationAddress: false,
  notificationAddress: '',
  hasOtherLocal: false,
  otherLocalAddress: '',
  needsOpeningLicence: false,
  hasEmployees: false,
  employeeCount: '',
  planningEmployees: false,
  employeesFrom: '',
  needsPayroll: false,
  activities: [],
  hasPremises: null,
  premisesAddress: '',
  registrationDate: '',
  wasAutonomoBefore: null,
  previousAutonomoDate: '',
  hasUnemploymentBenefits: false,
  hasOtherBenefits: false,
  otherBenefitsDescription: '',
  hasEmployer: false,
  estimatedBenefit: '',
  activityType: [],
  clientType: [],
  activityArea: [],
  socios: [{ name: '', email: '', percentage: 100 }],
  governanceType: null,
  administrators: [''],
  capitalAmount: '3000',
  oldGestorEmail: '',
  hasClientHistory: false,
};

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
  currentStep: 0,
  formData: defaultFormData,
  isLoggedIn: false,
  language: 'es',
  theme: 'light',
  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
  prevStep: () => set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) })),
  updateFormData: (data) =>
    set((state) => ({ formData: { ...state.formData, ...data } })),
  setLoggedIn: (value) => set({ isLoggedIn: value }),
  setLanguage: (language) => set({ language }),
  setTheme: (theme) => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    set({ theme });
  },
}),
    { name: 'candosa-onboarding' },
  ),
);

export const isRegionRefused = (region: Region) => region === 'navarra';
export const isPlanRefused = (region: Region, plan: Plan) =>
  region === 'pais-vasco' && (plan === 'alta-sl' || plan === 'existing-sl');
