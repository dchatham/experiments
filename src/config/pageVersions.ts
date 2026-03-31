// Page version registry - tracks all pages and their versions

export const SECTION_ORDER = ['home', 'funnel', 'consumer', 'admin', 'onboarding', 'general'] as const;

export const SECTION_CONFIG: Record<string, { label: string; emoji: string }> = {
  home:        { label: 'Home Pages',         emoji: '🏠' },
  funnel:      { label: 'WhatsApp Flow',      emoji: '📲' },
  consumer:    { label: 'Consumer Dashboard', emoji: '👤' },
  admin:       { label: 'Admin',              emoji: '🛠️' },
  onboarding:  { label: 'Onboarding',         emoji: '🚀' },
  general:     { label: 'General',            emoji: '🌐' },
};

export const JIRA_BASE = 'https://candosa.atlassian.net/browse/';

export interface PageVersion {
  id: string;
  path: string;
  label: string;
  description?: string;
  version: string;
  component: string; // Component name for display purposes
  category?: 'home' | 'funnel' | 'consumer' | 'admin' | 'general' | 'onboarding';
  jiraTickets?: string[]; // e.g. ['CPD-2764']
}

export const pageVersions: PageVersion[] = [

  // ── Home Pages ─────────────────────────────────────────────────────────────
  {
    id: 'landing-page',
    path: '/landingpageWhatsapp',
    label: 'Landing Page — WhatsApp',
    description: 'Verifactu / Spanish tax compliance — WhatsApp hero, regulatory focus',
    version: 'v1',
    component: 'LandingPage',
    category: 'home',
  },
  {
    id: 'landing-page-whatsapp-v2',
    path: '/landingpageWhatsapp-v2',
    label: 'Landing Page — WhatsApp',
    description: 'Social proof-first layout — logo ticker, before/after split, video placeholder',
    version: 'v2',
    component: 'LandingPageWhatsappV2',
    category: 'home',
  },
  {
    id: 'landing-page-whatsapp-v3',
    path: '/landingpageWhatsapp-v3',
    label: 'Landing Page — WhatsApp',
    description: 'Story-driven narrative scroll — always-dark hero, timeline, single testimonial carousel',
    version: 'v3',
    component: 'LandingPageWhatsappV3',
    category: 'home',
  },
  {
    id: 'landing-page-whatsapp-v4',
    path: '/landingpageWhatsapp-v4',
    label: 'Landing Page — WhatsApp',
    description: 'Clone of v2 — social proof-first layout for iteration',
    version: 'v4',
    component: 'LandingPageWhatsappV4',
    category: 'home',
  },
  {
    id: 'landing-page-v2',
    path: '/homepage_spain',
    label: 'Homepage Spain',
    description: 'Spain homepage — empathy-led, segment cards, testimonials',
    version: 'v2',
    component: 'LandingPageV2',
    category: 'home',
  },
  {
    id: 'marketing-page',
    path: '/marketing',
    label: 'Marketing Homepage',
    description: 'Company formation marketing page (candosa.com rebuild)',
    version: 'v1',
    component: 'CandosaHomePage',
    category: 'home',
  },

  // ── WhatsApp Flow (mobile funnel) ──────────────────────────────────────────
  {
    id: 'mobile-tiktok-ad',
    path: '/tiktok-ad',
    label: 'TikTok Ad',
    description: 'Phone frame: TikTok LIVE mockup with Candosa sponsored video',
    version: 'v1',
    component: 'TikTokAdPage',
    category: 'funnel',
  },
  {
    id: 'mobile-landing-whatsapp',
    path: '/landingpageWhatsapp',
    label: 'WhatsApp Demo',
    description: 'Phone frame: WhatsApp conversation → signup → dashboard flow',
    version: 'v1',
    component: 'LandingPage',
    category: 'funnel',
  },
  {
    id: 'mobile-signup',
    path: '/signup',
    label: 'Sign In / Create Account',
    description: 'Mobile-first onboarding and authentication page',
    version: 'v1',
    component: 'SignInPage',
    category: 'funnel',
    jiraTickets: ['CPD-2645'],
  },
  {
    id: 'whatsapp-onboarding',
    path: '/whatsapp-onboarding',
    label: 'WhatsApp Business Onboarding',
    description: 'WhatsApp chat: register as autónomo → collect NIF → Stripe payment',
    version: 'v1',
    component: 'WhatsAppOnboardingPage',
    category: 'funnel',
    jiraTickets: ['CPD-2873'],
  },
  {
    id: 'whatsapp-seamless',
    path: '/whatsapp-seamless',
    label: 'WhatsApp Seamless Onboarding',
    description: 'WhatsApp chat: gig driver Juan → AI validation → human expert handoff',
    version: 'v1',
    component: 'WhatsAppSeamlessPage',
    category: 'funnel',
  },

  // ── Consumer Dashboard ─────────────────────────────────────────────────────
  {
    id: 'client-invoice-upload',
    path: '/client/client-65/upload',
    label: 'Client — Invoice Upload',
    description: 'Client-facing upload page with per-activity document discrimination and upload status tracking',
    version: 'v1',
    component: 'ClientInvoiceUpload',
    category: 'consumer',
  },
  {
    id: 'customer-detail-v2',
    path: '/customer/client-65/v2',
    label: 'Invoice Pipeline — Panel View',
    description: 'v2: pipeline status + activity tabs + project sub-filter. Narrow list on left, detail on right.',
    version: 'v2',
    component: 'CustomerDetailV2',
    category: 'admin',
  },
  {
    id: 'customer-detail-v3',
    path: '/customer/client-65/v3',
    label: 'Invoice Pipeline — Table View',
    description: 'v3: full-width sortable invoice table with activity/project/status filters + compact detail panel',
    version: 'v3',
    component: 'CustomerDetailV3',
    category: 'admin',
  },
  {
    id: 'customer-dashboard',
    path: '/customer-dashboard',
    label: 'Customer Dashboard',
    description: 'Post-formation customer landing page with services',
    version: 'v1',
    component: 'CustomerDashboard',
    category: 'consumer',
  },
  {
    id: 'business-profile',
    path: '/business-profile',
    label: 'Business Profile',
    description: 'Company information and account settings',
    version: 'v1',
    component: 'BusinessProfile',
    category: 'consumer',
  },
  {
    id: 'account-settings',
    path: '/account-settings',
    label: 'Account Settings',
    description: 'User preferences, notifications, and security',
    version: 'v1',
    component: 'AccountSettings',
    category: 'consumer',
  },
  {
    id: 'compliance-service',
    path: '/services/compliance',
    label: 'Compliance & Annual Reports',
    description: 'Annual filings and compliance tracking',
    version: 'v1',
    component: 'ComplianceService',
    category: 'consumer',
  },
  {
    id: 'accounting-service',
    path: '/services/accounting',
    label: 'Accounting for Compliance',
    description: 'Mandatory bookkeeping for Spanish entities',
    version: 'v1',
    component: 'AccountingService',
    category: 'consumer',
  },
  {
    id: 'insurance-service',
    path: '/services/insurance',
    label: 'Business Insurance',
    description: 'Liability and property coverage',
    version: 'v1',
    component: 'InsuranceService',
    category: 'consumer',
  },
  {
    id: 'affiliates-service',
    path: '/services/affiliates',
    label: 'Business Services',
    description: 'Partner services and business tools',
    version: 'v1',
    component: 'AffiliatesService',
    category: 'consumer',
  },
  {
    id: 'einvoicing-service',
    path: '/services/einvoicing',
    label: 'E-Invoicing Platform',
    description: 'Digital invoicing and workflow management',
    version: 'v1',
    component: 'EInvoicingService',
    category: 'consumer',
  },
  {
    id: 'customer-quarterly',
    path: '/customer-quarterly',
    label: 'My Tax Filings',
    description: 'Customer quarterly filing status, document checklist, and upload',
    version: 'v1',
    component: 'CustomerQuarterlyPortal',
    category: 'consumer',
    jiraTickets: ['CPD-2798'],
  },
  {
    id: 'tax-filing',
    path: '/tax-filing',
    label: 'Tax Filing',
    description: 'Tax filing form',
    version: 'v1',
    component: 'TaxFilingPage',
    category: 'consumer',
    jiraTickets: ['CPD-2796'],
  },
  {
    id: 'tax-filing-review',
    path: '/tax-filing/review',
    label: 'Tax Filing Review',
    description: 'Review and submit tax filing',
    version: 'v1',
    component: 'TaxFilingReviewPage',
    category: 'consumer',
    jiraTickets: ['CPD-2794'],
  },

  {
    id: 'quarterly-notif-sim',
    path: '/quarterly-notif',
    label: 'Quarterly Notification Simulator',
    description: 'WhatsApp timer simulation — all 4 notification phases for quarterly filings',
    version: 'v1',
    component: 'QuarterlyNotifSimPage',
    category: 'admin',
  },

  // ── Admin ──────────────────────────────────────────────────────────────────
  {
    id: 'manager-dashboard',
    path: '/dashboard',
    label: 'Manager Dashboard',
    description: 'Table layout with sortable columns',
    version: 'v2',
    component: 'ManagerDashboardV2',
    category: 'admin',
  },
  {
    id: 'manager-dashboard-v3',
    path: '/dashboard-v3',
    label: 'Manager Dashboard',
    description: 'User-centered: greeting, attention queue, smart sections',
    version: 'v3',
    component: 'ManagerDashboardV3',
    category: 'admin',
  },
  {
    id: 'messages',
    path: '/messages',
    label: 'Messages',
    description: 'Customer messaging interface',
    version: 'v1',
    component: 'Messages',
    category: 'admin',
    jiraTickets: ['CPD-2707', 'CPD-2718', 'CPD-2719', 'CPD-2720', 'CPD-2745', 'CPD-2746', 'CPD-2747', 'CPD-2748', 'CPD-2750'],
  },
  {
    id: 'quarterly-workflow',
    path: '/quarterly',
    label: 'Quarterly Filing Workflow',
    description: 'Gestor pipeline: Collecting → AI Processing → Review → Filed per quarter',
    version: 'v1',
    component: 'QuarterlyWorkflow',
    category: 'admin',
    jiraTickets: ['CPD-2902'],
  },
  {
    id: 'whatsapp-simulator',
    path: '/whatsapp',
    label: 'WhatsApp Simulator',
    description: 'WhatsApp conversation simulation and messaging UI',
    version: 'v1',
    component: 'WhatsAppSimPage',
    category: 'admin',
  },
  {
    id: 'tax-obligations',
    path: '/tax-obligations',
    label: 'Tax Obligations',
    description: 'Tax obligation templates and compliance rules by activity type',
    version: 'v1',
    component: 'TaxObligations',
    category: 'admin',
    jiraTickets: ['CPD-2826'],
  },
  {
    id: 'client-profile',
    path: '/client-profile',
    label: 'Client Profile',
    description: 'Admin client profile with info, documents, accounting, tax obligations, billing, and activity tabs',
    version: 'v1',
    component: 'ClientProfile',
    category: 'admin',
    jiraTickets: ['CPD-2739', 'CPD-2748'],
  },
  {
    id: 'bank-reconciliation',
    path: '/customer/client-133/bank-reconciliation',
    label: 'Bank Reconciliation',
    description: 'Invoice-to-bank matching view — matched, partial, and unmatched payments for Quantum Systems Q1 2026',
    version: 'v1',
    component: 'BankReconciliation',
    category: 'admin',
    jiraTickets: ['CPD-2710', 'CPD-2759'],
  },

  // ── Onboarding ────────────────────────────────────────────────────────────
  {
    id: 'onboarding',
    path: '/onboarding',
    label: 'Onboarding Flow',
    description: 'Full client registration flow — auth, region, plan, payment, questionnaire',
    version: 'v1',
    component: 'OnboardingPage',
    category: 'onboarding',
    jiraTickets: ['CPD-2704', 'CPD-2728', 'CPD-2730', 'CPD-2731', 'CPD-2732', 'CPD-2733', 'CPD-2737'],
  },
  {
    id: 'socios',
    path: '/socios',
    label: 'Socios Questionnaire',
    description: 'Shareholder onboarding sub-flow — ID, IBAN, SS, marital status',
    version: 'v1',
    component: 'SociosPage',
    category: 'onboarding',
  },
  {
    id: 'onboarding-soft',
    path: '/onboarding-soft',
    label: 'Soft Onboarding — Liberfy Migration',
    description: 'Mandatory billing gate for legacy Liberfy clients: identity confirmation → Stripe card capture → unlock platform',
    version: 'v1',
    component: 'SoftOnboardingPage',
    category: 'onboarding',
    jiraTickets: ['CPD-2817', 'CPD-2875', 'CPD-2879', 'CPD-2880'],
  },
  {
    id: 'onboarding-map',
    path: '/onboarding-map',
    label: 'Onboarding Route Map',
    description: 'Developer reference — all onboarding URLs and branching logic',
    version: 'v1',
    component: 'OnboardingMapPage',
    category: 'onboarding',
  },
  {
    id: 'onboarding-whatsapp',
    path: '/onboarding-whatsapp',
    label: 'Onboarding — WhatsApp',
    description: 'Interactive WhatsApp-style onboarding — same flow, chat UI',
    version: 'v1',
    component: 'OnboardingWhatsAppPage',
    category: 'onboarding',
  },
  {
    id: 'activity-ai',
    path: '/activity-ai',
    label: 'Activity AI',
    description: 'Conversational AI tool for IAE activity selection during onboarding',
    version: 'v1',
    component: 'ActivityAI',
    category: 'onboarding',
  },

  // ── Missing pages — now built ──────────────────────────────────────────────
  // Auth / Funnel
  { id: 'magic-link',          path: '/magic-link',          label: 'Magic Link — Check Email',       description: 'Post email-entry holding screen with resend flow', version: 'v1', component: 'MagicLinkPage',          category: 'funnel' },
  { id: 'magic-link-error',    path: '/magic-link-error',    label: 'Magic Link — Expired / Error',   description: 'Link expired or invalid — re-request flow',         version: 'v1', component: 'MagicLinkErrorPage',      category: 'funnel' },
  // Onboarding
  { id: 'contract-sign',       path: '/contract-sign',       label: 'Contract Signing',               description: 'YouSign iframe embedded signing step',              version: 'v1', component: 'ContractSignPage',        category: 'funnel',    jiraTickets: ['CPD-2708', 'CPD-2741', 'CPD-2744'] },
  { id: 'onboarding-payment',  path: '/onboarding-payment',  label: 'Onboarding — Payment Step',      description: 'Stripe Elements card capture + plan selection',      version: 'v1', component: 'OnboardingPaymentPage',   category: 'funnel',    jiraTickets: ['CPD-2705', 'CPD-2876'] },
  { id: 'onboarding-done',     path: '/onboarding-done',     label: 'Onboarding — Complete',          description: 'Welcome screen + assigned gestor + next steps',      version: 'v1', component: 'OnboardingDonePage',      category: 'funnel',    jiraTickets: ['CPD-2744'] },
  // Marketing
  { id: 'pricing',             path: '/pricing',             label: 'Pricing Page',                   description: 'Autónomo vs SL plan cards, FAQ accordion',           version: 'v1', component: 'PricingPage',             category: 'home'   },
  // Consumer
  { id: 'notif-prefs',         path: '/notif-prefs',         label: 'Notification Preferences',       description: 'WhatsApp vs email channel toggle per notification type', version: 'v1', component: 'NotifPrefsPage',      category: 'consumer', jiraTickets: ['CPD-2900'] },
  { id: 'doc-portal',          path: '/doc-portal',          label: 'Document Portal',                description: 'Upload / view / status for invoices, expenses, SS receipts', version: 'v1', component: 'DocPortalPage',  category: 'consumer', jiraTickets: ['CPD-2711', 'CPD-2761', 'CPD-2808', 'CPD-2814'] },
  { id: 'doc-upload',          path: '/doc-upload',          label: 'Document Upload Flow',           description: 'Drag-drop, type selection, period, confirmation',    version: 'v1', component: 'DocUploadPage',          category: 'consumer', jiraTickets: ['CPD-2868'] },
  { id: 'doc-replace',         path: '/doc-replace',         label: 'Replace Excluded Document',      description: 'Client responds to gestor exclusion with replacement', version: 'v1', component: 'DocReplacePage',       category: 'consumer', jiraTickets: ['CPD-2886', 'CPD-2895', 'CPD-2897'] },
  { id: 'client-tasks',        path: '/client-tasks',        label: 'My Tasks Inbox',                 description: 'Client-facing task queue: uploads, sign, payments',  version: 'v1', component: 'ClientTasksPage',        category: 'consumer', jiraTickets: ['CPD-2791', 'CPD-2814'] },
  { id: '555-client',          path: '/555-client',          label: '555 — Identify Payments',        description: 'Client responds to unmatched bank transactions',      version: 'v1', component: 'FiveHundredClientPage',  category: 'consumer' },
  { id: 'gov-notifs',          path: '/gov-notifs',          label: 'Gov Notifications Inbox',        description: 'DEHú / AEAT alerts readable per client',             version: 'v1', component: 'GovNotifsPage',          category: 'consumer' },
  { id: 'failed-payment-client', path: '/failed-payment-client', label: 'Failed Payment — Fix Now', description: 'Banner + update card flow for failed subscription',  version: 'v1', component: 'FailedPaymentClientPage', category: 'consumer', jiraTickets: ['CPD-2772', 'CPD-2810'] },
  { id: 'adhoc-purchase',      path: '/adhoc-purchase',      label: 'Ad Hoc Service Purchase',        description: 'One-off service checkout (grant search, advisory)',   version: 'v1', component: 'AdhocPurchasePage',      category: 'consumer' },
  // Backoffice
  { id: 'gestor-home',         path: '/gestor-home',         label: 'Gestor Home — Attention Queue',  description: 'Unified: urgent tasks, blocked clients, payment failures', version: 'v1', component: 'GestorHomePage',   category: 'admin', jiraTickets: ['CPD-2724', 'CPD-2727'] },
  { id: 'client-list',         path: '/client-list',         label: 'Client List — Filtered View',    description: 'Status, gestor, type, payment state filters',        version: 'v1', component: 'ClientListPage',         category: 'admin', jiraTickets: ['CPD-2893'] },
  { id: 'assignation',         path: '/assignation',         label: 'Client Assignation Rules',       description: 'Round-robin config + manual override',               version: 'v1', component: 'AssignationPage',        category: 'admin', jiraTickets: ['CPD-2721', 'CPD-2722', 'CPD-2723', 'CPD-2738'] },
  { id: 'doc-queue',           path: '/doc-queue',           label: 'Document Queue',                 description: 'All docs across clients — filter by status, type',   version: 'v1', component: 'DocQueuePage',           category: 'admin', jiraTickets: ['CPD-2764', 'CPD-2765'] },
  { id: 'ocr-review',          path: '/ocr-review',          label: 'OCR Review Panel',               description: 'Extracted fields + confidence + inline edit + approve', version: 'v1', component: 'OcrReviewPage',      category: 'admin', jiraTickets: ['CPD-2764', 'CPD-2871'] },
  { id: 'exclude-doc',         path: '/exclude-doc',         label: 'Exclude Document Flow',          description: 'Single + bulk exclude with message to client',       version: 'v1', component: 'ExcludeDocPage',         category: 'admin', jiraTickets: ['CPD-2765', 'CPD-2886'] },
  { id: 'task-inbox',          path: '/task-inbox',          label: 'Task Inbox — Backoffice',        description: 'All tasks, unassigned queue, per-type actions',       version: 'v1', component: 'TaskInboxPage',          category: 'admin', jiraTickets: ['CPD-2791', 'CPD-2901'] },
  { id: '303-audit',           path: '/303-audit',           label: '303 Audit / Pre-flight View',    description: 'Ledger vs draft comparison before filing',            version: 'v1', component: 'AuditPage',              category: 'admin', jiraTickets: ['CPD-2799', 'CPD-2883'] },
  { id: 'grants',              path: '/grants',              label: 'Grant Broadcast Inbox',          description: 'Parsed grants, approve to broadcast, per-client',    version: 'v1', component: 'GrantsPage',             category: 'admin' },
  { id: '555-backoffice',      path: '/555-backoffice',      label: '555 — Unmatched Items Review',   description: 'Backoffice view after client response to transactions', version: 'v1', component: 'FiveHundredBackofficePage', category: 'admin', jiraTickets: ['CPD-2759'] },
  { id: 'failed-payments-admin', path: '/failed-payments-admin', label: 'Failed Payments — Admin View', description: 'All non-paying accounts, retry, contact, suspend', version: 'v1', component: 'FailedPaymentsAdminPage', category: 'admin', jiraTickets: ['CPD-2772', 'CPD-2810', 'CPD-2812'] },

  // ── General ────────────────────────────────────────────────────────────────
  {
    id: 'flows',
    path: '/',
    label: 'Flows — Page Inventory',
    description: 'All pages and flows index',
    version: 'v1',
    component: 'FlowsPage',
    category: 'general',
    jiraTickets: ['CPD-2729', 'CPD-2867'],
  },
  {
    id: 'design-system',
    path: '/designSystem',
    label: 'Design System',
    description: 'Component showcase',
    version: 'v1',
    component: 'DesignSystem',
    category: 'general',
  },
  {
    id: 'vapi-call',
    path: '/call',
    label: 'Vapi Call',
    description: 'AI voice call interface',
    version: 'v1',
    component: 'VapiCallPage',
    category: 'general',
  },
];

// Helper to get all versions of a specific page
export const getPageVersions = (componentName: string): PageVersion[] => {
  return pageVersions.filter((pv) => pv.component.startsWith(componentName));
};

// Helper to search pages
export const searchPages = (query: string): PageVersion[] => {
  const lowerQuery = query.toLowerCase();
  return pageVersions.filter(
    (pv) =>
      pv.label.toLowerCase().includes(lowerQuery) ||
      pv.description?.toLowerCase().includes(lowerQuery) ||
      pv.component.toLowerCase().includes(lowerQuery)
  );
};
