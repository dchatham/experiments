import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
import { ExternalLink, Sun, Moon, Smartphone, X } from 'lucide-react';
import { ToolsNav } from '../components/ToolsNav';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

const JIRA_BASE = 'https://candosa.atlassian.net/browse/';
import { useTheme } from '../contexts/ThemeContext';
import { useLang } from '../contexts/LanguageContext';

type Status = 'exists' | 'extend' | 'missing';
type Device = 'mobile' | 'desktop' | 'whatsapp';

type PageItem = {
  label: string;
  description?: string;
  status: Status;
  path?: string;
  addedDate?: string;
  device?: Device[];
  jiraTickets?: string[];
};

type Section = {
  title: string;
  icon: string;
  items: PageItem[];
};

type Column = {
  title: string;
  sections: Section[];
};

const STATUS_STYLES: Record<Status, { badge: string; row: string }> = {
  exists:  { badge: 'bg-emerald-100 text-emerald-700',  row: '' },
  extend:  { badge: 'bg-amber-100 text-amber-700',      row: '' },
  missing: { badge: 'bg-red-100 text-red-500',          row: 'opacity-60' },
};

const STATUS_LABEL: Record<Status, string> = {
  exists:  'exists',
  extend:  'extend',
  missing: 'missing',
};

const ALL_DEVICES: Device[] = ['mobile', 'desktop', 'whatsapp'];

const COLUMNS: Column[] = [
  {
    title: 'MARKETING & AUTH',
    sections: [
      {
        title: 'Marketing',
        icon: '🏠',
        items: [
          { label: 'Landing Page — WhatsApp v1', status: 'exists',  path: '/landingpageWhatsapp',     device: ['mobile', 'desktop'] },
          { label: 'Landing Page — WhatsApp v2', status: 'exists',  path: '/landingpageWhatsapp-v2', device: ['mobile', 'desktop'], addedDate: 'Mar 30' },
          { label: 'Landing Page — WhatsApp v3', status: 'exists',  path: '/landingpageWhatsapp-v3', device: ['mobile', 'desktop'], addedDate: 'Mar 30' },
          { label: 'Landing Page — WhatsApp v4', status: 'exists',  path: '/landingpageWhatsapp-v4', device: ['mobile', 'desktop'], addedDate: 'Mar 31' },
        ],
      },
      {
        title: 'Auth & Sign-up',
        icon: '🔐',
        items: [
          { label: 'Sign In / Create Account',      status: 'exists',  path: '/signup',             device: ['mobile', 'desktop'], jiraTickets: ['CPD-2645'] },
          { label: 'WhatsApp Business Onboarding',  status: 'exists',  path: '/whatsapp-onboarding', device: ['whatsapp'], jiraTickets: ['CPD-2873'] },
          { label: 'WhatsApp Seamless Onboarding',  status: 'exists',  path: '/whatsapp-seamless',   device: ['whatsapp'] },
          { label: 'TikTok Ad',                     status: 'exists',  path: '/tiktok-ad',           device: ['mobile', 'desktop'] },
          { label: 'Magic link — check email',      status: 'exists',  path: '/magic-link',          device: ['mobile', 'desktop'], addedDate: 'Mar 16' },
          { label: 'Magic link — expired / error',  status: 'exists',  path: '/magic-link-error',    device: ['mobile', 'desktop'], addedDate: 'Mar 16' },
        ],
      },
      {
        title: 'Onboarding flow',
        icon: '📋',
        items: [
          { label: 'Onboarding — data collection',      status: 'extend', path: '/onboarding-soft',   device: ['mobile', 'desktop'], description: 'YouSign iframe step not yet embedded', jiraTickets: ['CPD-2704', 'CPD-2728', 'CPD-2730', 'CPD-2731', 'CPD-2732', 'CPD-2733', 'CPD-2737'] },
          { label: 'Contract signing (YouSign iframe)', status: 'exists', path: '/contract-sign',      device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2708', 'CPD-2741', 'CPD-2744'] },
          { label: 'Onboarding — payment step',         status: 'exists', path: '/onboarding-payment', device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2705'] },
          { label: 'Onboarding — complete / welcome',   status: 'exists', path: '/onboarding-done',    device: ['mobile', 'desktop'], addedDate: 'Mar 16' },
          { label: 'Soft onboarding — migrated clients (A52)', status: 'missing', path: '/billing-gate', device: ['mobile', 'desktop'], description: 'Billing gate + payment for existing Liberfy clients bypassing wizard', jiraTickets: ['CPD-2875', 'CPD-2876', 'CPD-2879', 'CPD-2880'] },
        ],
      },
    ],
  },
  {
    title: 'CLIENT APP',
    sections: [
      {
        title: 'Dashboard',
        icon: '🏠',
        items: [
          { label: 'Customer Dashboard',       status: 'extend', path: '/customer-dashboard', device: ['mobile', 'desktop'], description: 'Missing: task queue, quarter status widget, blocked state' },
          { label: 'Business Profile',         status: 'exists', path: '/business-profile',   device: ['mobile', 'desktop'] },
          { label: 'Account Settings',         status: 'exists', path: '/account-settings',   device: ['mobile', 'desktop'] },
          { label: 'Notification preferences', status: 'exists', path: '/notif-prefs',         device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2900'] },
        ],
      },
      {
        title: 'Documents',
        icon: '📄',
        items: [
          { label: 'Document portal — all docs', status: 'exists', path: '/doc-portal',  device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2711', 'CPD-2761', 'CPD-2808', 'CPD-2814'] },
          { label: 'Document upload flow',       status: 'exists', path: '/doc-upload',  device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2868'] },
          { label: 'Replace excluded document',  status: 'exists', path: '/doc-replace', device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2886', 'CPD-2895', 'CPD-2897'] },
        ],
      },
      {
        title: 'Tax & Tasks',
        icon: '✅',
        items: [
          { label: 'Tax Filing',                  status: 'exists', path: '/tax-filing',          device: ['mobile', 'desktop'], jiraTickets: ['CPD-2796'] },
          { label: 'Tax Filing Review',           status: 'exists', path: '/tax-filing/review',   device: ['mobile', 'desktop'], jiraTickets: ['CPD-2794'] },
          { label: 'Compliance & Annual Reports', status: 'exists', path: '/services/compliance',  device: ['mobile', 'desktop'] },
          { label: 'My Tasks inbox',              status: 'exists', path: '/client-tasks',         device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2791', 'CPD-2814'] },
          { label: '555 — identify payments',     status: 'exists', path: '/555-client',           device: ['mobile', 'desktop'], addedDate: 'Mar 16' },
          { label: 'Gov notifications inbox',     status: 'exists', path: '/gov-notifs',           device: ['mobile', 'desktop'], addedDate: 'Mar 16' },
        ],
      },
      {
        title: 'Billing',
        icon: '💳',
        items: [
          { label: 'Failed payment — fix now',       status: 'exists', path: '/failed-payment-client', device: ['mobile', 'desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2772', 'CPD-2810'] },
          { label: 'Ad hoc service purchase',        status: 'exists', path: '/adhoc-purchase',        device: ['mobile', 'desktop'], addedDate: 'Mar 16' },
        ],
      },
    ],
  },
  {
    title: 'BACKOFFICE (GESTOR)',
    sections: [
      {
        title: 'Dashboard',
        icon: '🗂️',
        items: [
          { label: 'Manager Dashboard v2',          status: 'exists', path: '/dashboard',    device: ['desktop'] },
          { label: 'Manager Dashboard v3',          status: 'exists', path: '/dashboard-v3', device: ['desktop'] },
          { label: 'Gestor home — attention queue', status: 'exists', path: '/gestor-home',  device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2724', 'CPD-2727'] },
        ],
      },
      {
        title: 'Clients',
        icon: '👤',
        items: [
          { label: 'Client Profile',             status: 'exists',  path: '/client-profile', device: ['desktop'], jiraTickets: ['CPD-2739', 'CPD-2748'] },
          { label: 'Messages',                   status: 'extend',  path: '/messages',        device: ['desktop'], description: 'Missing: DEHú alerts tab, notification prefs view', jiraTickets: ['CPD-2707', 'CPD-2718', 'CPD-2719', 'CPD-2720', 'CPD-2745', 'CPD-2746', 'CPD-2747', 'CPD-2748', 'CPD-2750'] },
          { label: 'Client list — with filters', status: 'exists',  path: '/client-list',     device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2893'] },
          { label: 'Client assignation rules',   status: 'exists',  path: '/assignation',     device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2721', 'CPD-2722', 'CPD-2723', 'CPD-2738'] },
        ],
      },
      {
        title: 'Documents & OCR',
        icon: '📋',
        items: [
          { label: 'Document queue',        status: 'exists', path: '/doc-queue',   device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2764', 'CPD-2765'] },
          { label: 'OCR review panel',      status: 'exists', path: '/ocr-review',  device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2764', 'CPD-2871'] },
          { label: 'Exclude document flow', status: 'exists', path: '/exclude-doc', device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2765', 'CPD-2886'] },
        ],
      },
      {
        title: 'Tasks & Tax',
        icon: '✅',
        items: [
          { label: 'Quarterly Filing Workflow',        status: 'exists', path: '/quarterly',       device: ['desktop'], jiraTickets: ['CPD-2902'] },
          { label: 'Tax Obligations',                  status: 'exists', path: '/tax-obligations',  device: ['desktop'], jiraTickets: ['CPD-2826'] },
          { label: 'Quarterly Notification Simulator', status: 'exists', path: '/quarterly-notif',  device: ['desktop'] },
          { label: 'Task inbox — backoffice',          status: 'exists', path: '/task-inbox',       device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2791', 'CPD-2901'] },
          { label: '303 audit / pre-flight view',      status: 'exists', path: '/303-audit',        device: ['desktop'], addedDate: 'Mar 16', jiraTickets: ['CPD-2799', 'CPD-2883'] },
          { label: 'Grant broadcast inbox',            status: 'exists', path: '/grants',           device: ['desktop'], addedDate: 'Mar 16' },
        ],
      },
    ],
  },
];


const MobilePreviewModal = ({ path, onClose }: { path: string; onClose: () => void }) => {
  const src = window.location.origin + path;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col items-center"
        onClick={e => e.stopPropagation()}
      >
        {/* Phone shell */}
        <div className="relative bg-gray-900 rounded-[44px] p-3 shadow-2xl border-4 border-gray-800"
          style={{ width: 400, height: 820 }}>
          {/* Notch */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-gray-900 rounded-full z-10" />
          {/* Screen */}
          <div className="w-full h-full rounded-[34px] overflow-hidden bg-white">
            <iframe
              src={src}
              title="Mobile preview"
              className="w-full h-full border-0"
              style={{ width: '100%', height: '100%' }}
            />
          </div>
          {/* Home bar */}
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 w-24 h-1 bg-gray-600 rounded-full" />
        </div>

        {/* Close + label */}
        <div className="flex items-center gap-3 mt-4">
          <span className="text-xs text-gray-400 font-mono">{path}</span>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
          >
            <X size={12} /> Close
          </button>
        </div>
      </div>
    </div>
  );
};

export const PageTracker = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const [mobilePreview, setMobilePreview] = useState<string | null>(null);

  const handleClick = (item: PageItem) => {
    if (item.path) navigate(item.path);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {mobilePreview && (
        <MobilePreviewModal path={mobilePreview} onClose={() => setMobilePreview(null)} />
      )}
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1920px] mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">tracker</h1>
              <ToolsNav />
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button onClick={() => lang !== 'en' && toggleLang()} className={`text-sm font-medium ${lang === 'en' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>EN</button>
              <span className="text-gray-300 dark:text-gray-600">|</span>
              <button onClick={() => lang !== 'es' && toggleLang()} className={`text-sm font-medium ${lang === 'es' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>ES</button>
            </div>
          </div>
        </div>
      </header>

      {/* Columns */}
      <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {COLUMNS.map(col => (
          <div key={col.title}>
            <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-widest uppercase mb-3">{col.title}</div>
            <div className="flex flex-col gap-4">
              {col.sections.map(section => {
                const visibleItems = section.items;
                if (visibleItems.length === 0) return null;
                return (
                <div key={section.title} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
                    <span>{section.icon}</span>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{section.title}</span>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {visibleItems.map(item => (
                      <div
                        key={item.label}
                        onClick={() => handleClick(item)}
                        className={`flex items-start gap-3 px-4 py-3 group ${item.path ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800' : 'cursor-default'} ${STATUS_STYLES[item.status].row}`}
                      >
                        <span className={`mt-0.5 shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[item.status].badge}`}>
                          {item.addedDate ? `added ${item.addedDate}` : STATUS_LABEL[item.status]}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm text-gray-800 dark:text-gray-200">{item.label}</span>
                            {item.path && (
                              <div className="ml-auto flex items-center gap-1 shrink-0">
                                <button
                                  title="Mobile preview"
                                  onClick={e => { e.stopPropagation(); setMobilePreview(item.path!); }}
                                  className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Smartphone size={12} className="text-gray-400" />
                                </button>
                                <ExternalLink size={12} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{item.description}</p>
                          )}
                          {item.device && (
                            <div className="flex items-center gap-3 mt-1">
                              {ALL_DEVICES.map(d => {
                                const active = item.device!.includes(d);
                                return (
                                  <span key={d} className={`text-xs ${active ? 'text-gray-700 dark:text-gray-300' : 'text-gray-300 dark:text-gray-600'}`}>
                                    {active ? '✓' : '–'} {d}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                          {item.jiraTickets && item.jiraTickets.length > 0 && (
                            <div className="flex items-center gap-1 mt-1 flex-wrap">
                              {item.jiraTickets.map(ticket => (
                                <a
                                  key={ticket}
                                  href={`${JIRA_BASE}${ticket}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={e => e.stopPropagation()}
                                  className="px-1.5 py-0.5 text-[9px] font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded hover:bg-blue-100 dark:hover:bg-blue-900/40 hover:underline transition-colors"
                                >
                                  {ticket}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
