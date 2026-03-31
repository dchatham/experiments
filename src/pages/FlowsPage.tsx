import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { pageVersions, searchPages, PageVersion, SECTION_ORDER, SECTION_CONFIG, JIRA_BASE } from '../config/pageVersions';

type Device = 'mobile' | 'desktop' | 'whatsapp';

const getDevices = (page: PageVersion): Device[] => {
  const id = page.id.toLowerCase();
  if (id.includes('whatsapp') || page.category === 'funnel' && (id.includes('whatsapp') || id.includes('mobile-landing') || id.includes('mobile-tiktok')))
    return ['whatsapp'];
  if (page.category === 'admin') return ['desktop'];
  if (id.includes('whatsapp')) return ['whatsapp'];
  return ['mobile', 'desktop'];
};

const DEVICE_ICON: Record<Device, string> = {
  mobile: '📱',
  desktop: '🖥',
  whatsapp: '💬',
};

const DEVICE_LABEL: Record<Device, string> = {
  mobile: 'mobile',
  desktop: 'desktop',
  whatsapp: 'whatsapp',
};
import { ThemeToggle } from '../components';
import { ToolsNav } from '../components/ToolsNav';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

type Tab = 'list';

// Generate mock dates for display
const getMockDate = (id: string, type: 'created' | 'modified'): string => {
  const dates: Record<string, { created: string; modified: string }> = {
    'manager-dashboard': { created: 'Feb 1, 2023', modified: 'Feb 1, 2026' },
    'customer-dashboard': { created: 'Feb 12, 2026', modified: 'Feb 12, 2026' },
    'flows': { created: 'Feb 5, 2026', modified: 'Feb 5, 2026' },
    'landing-page': { created: 'Sep 1, 2025', modified: 'Jan 29, 2026' },
    'landing-page-v2': { created: 'Feb 23, 2026', modified: 'Feb 23, 2026' },
    'marketing-page': { created: 'Feb 1, 2026', modified: 'Feb 23, 2026' },
    'tax-filing': { created: 'Jan 14, 2026', modified: 'Feb 1, 2026' },
    'tax-filing-review': { created: 'Jan 16, 2026', modified: 'Feb 1, 2026' },
    'messages': { created: 'Feb 1, 2026', modified: 'Feb 1, 2026' },
    'design-system': { created: 'Sep 1, 2025', modified: 'Sep 1, 2025' },
    'mobile-tiktok-ad': { created: 'Jan 25, 2026', modified: 'Feb 1, 2026' },
    'mobile-landing-whatsapp': { created: 'Sep 1, 2025', modified: 'Jan 29, 2026' },
    'mobile-signup': { created: 'Jan 20, 2026', modified: 'Feb 1, 2026' },
    // Added Mar 16
    'magic-link':            { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'magic-link-error':      { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'contract-sign':         { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'onboarding-payment':    { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'onboarding-done':       { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'pricing':               { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'notif-prefs':           { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'doc-portal':            { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'doc-upload':            { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'doc-replace':           { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'client-tasks':          { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    '555-client':            { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'gov-notifs':            { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'failed-payment-client': { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'adhoc-purchase':        { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'gestor-home':           { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'client-list':           { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'assignation':           { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'doc-queue':             { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'ocr-review':            { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'exclude-doc':           { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'task-inbox':            { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    '303-audit':             { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'grants':                { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    '555-backoffice':        { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
    'failed-payments-admin': { created: 'Mar 16, 2026', modified: 'Mar 16, 2026' },
  };
  return dates[id]?.[type] || 'Feb 1, 2026';
};


interface HoverState {
  pageId: string;
  x: number;
  y: number;
}

export const FlowsPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [tab] = useState<Tab>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [hovered, setHovered] = useState<HoverState | null>(null);
  const [failedThumbs, setFailedThumbs] = useState<Set<string>>(new Set());
  const [hoveredBadgeId, setHoveredBadgeId] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const filteredPages = searchQuery.trim() ? searchPages(searchQuery) : pageVersions;

  // Group pages by category when not searching
  const groupedPages = SECTION_ORDER.reduce<Record<string, PageVersion[]>>((acc, cat) => {
    const pages = filteredPages.filter(p => (p.category ?? 'general') === cat);
    if (pages.length > 0) acc[cat] = pages;
    return acc;
  }, {});

  const handleRowMouseEnter = (e: React.MouseEvent<HTMLButtonElement>, pageId: string) => {
    if (failedThumbs.has(pageId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setHovered({
      pageId,
      x: rect.right - 416,
      y: rect.top + rect.height / 2 - 200,
    });
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1920px] mx-auto px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">flows</h1>
              <ToolsNav />
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <button className="text-sm font-medium text-gray-900 dark:text-white">EN</button>
              <span className="text-gray-300 dark:text-gray-600">|</span>
              <button className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">ES</button>
            </div>
          </div>

          {/* Search — list tab only */}
          {tab === 'list' && (
            <div className="relative max-w-md">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search pages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
              />
            </div>
          )}
        </div>
      </header>

      {tab === 'list' && <div className="max-w-[1920px] mx-auto px-8 py-8">
        {/* Command-K Info Banner */}
        <div className="mb-4 bg-candosa-orange/5 dark:bg-candosa-orange/10 border border-candosa-orange/10 dark:border-candosa-orange/20 rounded-lg px-4 py-2.5 flex items-center gap-3">
          <div className="flex-shrink-0 w-6 h-6 bg-candosa-orange rounded flex items-center justify-center text-white text-xs">
            ⌘
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Press{' '}
            <kbd className="px-1.5 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[11px] font-medium text-gray-800 dark:text-gray-200">Cmd+K</kbd>
            {' '}or{' '}
            <kbd className="px-1.5 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[11px] font-medium text-gray-800 dark:text-gray-200">Ctrl+K</kbd>
            {' '}to open the command palette — search, <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[11px] font-medium text-gray-800 dark:text-gray-200">↑↓</kbd> to navigate, <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[11px] font-medium text-gray-800 dark:text-gray-200">Enter</kbd> to go, <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[11px] font-medium text-gray-800 dark:text-gray-200">Esc</kbd> to close.
          </p>
        </div>

        {/* Hover thumbnail popup — fixed so it renders above everything */}
        {hovered && (
          <div
            className="fixed z-[9999] pointer-events-none rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700"
            style={{ left: hovered.x, top: hovered.y, width: 400, height: 400, boxShadow: '0 32px 64px -12px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,0,0,0.08)' }}
          >
            <img
              src={`/thumbnails/${hovered.pageId}.png`}
              alt=""
              className="w-full h-full object-cover object-top"
              onError={() => {
                setFailedThumbs(prev => new Set(prev).add(hovered.pageId));
                setHovered(null);
              }}
            />
          </div>
        )}

        <div ref={tableRef} className="relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">

          {/* Table Header */}
          <div className="grid grid-cols-[2fr_160px_1fr_1fr_120px] gap-6 px-6 py-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</div>
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Device</div>
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Last Modified</div>
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</div>
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Owner</div>
          </div>

          {/* Table Body */}
          <div>
            {filteredPages.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-gray-500 dark:text-gray-400">No pages found matching "{searchQuery}"</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 text-sm text-candosa-orange hover:text-candosa-orange/80"
                >
                  Clear search
                </button>
              </div>
            ) : (
              Object.entries(groupedPages).map(([cat, pages]) => {
                const cfg = SECTION_CONFIG[cat] ?? { label: cat, emoji: '📄' };
                return (
                  <div key={cat}>
                    {/* Section header */}
                    <div className="flex items-center gap-2 px-6 py-2.5 bg-gray-50 dark:bg-gray-900 border-y border-gray-100 dark:border-gray-700">
                      <span className="text-sm">{cfg.emoji}</span>
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {cfg.label}
                      </span>
                      <span className="ml-auto text-xs text-gray-400 dark:text-gray-600">{pages.length}</span>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                      {pages.map((page) => (
                        <button
                          key={page.id}
                          onClick={() => navigate(page.path)}
                          onMouseEnter={(e) => handleRowMouseEnter(e, page.id)}
                          onMouseLeave={() => setHovered(null)}
                          className="w-full grid grid-cols-[2fr_160px_1fr_1fr_120px] gap-6 px-6 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
                        >
                          {/* Name Column */}
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <h3 className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-candosa-orange transition-colors truncate">
                                  {page.label}
                                </h3>
                                {page.version !== 'v1' && (
                                  <span
                                    className="relative flex-shrink-0"
                                    onMouseEnter={() => setHoveredBadgeId(page.id)}
                                    onMouseLeave={() => setHoveredBadgeId(null)}
                                  >
                                    <span className="px-1 py-0.5 text-[9px] font-medium bg-candosa-orange/10 text-candosa-orange rounded cursor-default">
                                      {page.version}
                                    </span>
                                    {hoveredBadgeId === page.id && (() => {
                                      const siblings = pageVersions.filter(
                                        p => p.label === page.label && p.id !== page.id
                                      );
                                      if (siblings.length === 0) return null;
                                      return (
                                        <span className="absolute left-full top-1/2 -translate-y-1/2 ml-1 flex items-center gap-1 z-10">
                                          {siblings.map(s => (
                                            <span
                                              key={s.id}
                                              onClick={(e) => { e.stopPropagation(); navigate(s.path); }}
                                              className="px-1.5 py-0.5 text-[9px] font-bold bg-candosa-orange text-white rounded cursor-pointer hover:bg-candosa-orange/80 transition-colors whitespace-nowrap shadow-sm"
                                            >
                                              {s.version}
                                            </span>
                                          ))}
                                        </span>
                                      );
                                    })()}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{page.description}</p>
                              {page.jiraTickets && page.jiraTickets.length > 0 && (
                                <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                                  {page.jiraTickets.map(ticket => (
                                    <a
                                      key={ticket}
                                      href={`${JIRA_BASE}${ticket}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={e => e.stopPropagation()}
                                      className="px-1.5 py-0.5 text-[9px] font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                                    >
                                      {ticket}
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Device Column */}
                          <div className="flex items-center gap-1.5">
                            {(['mobile', 'desktop', 'whatsapp'] as Device[]).map(d => {
                              const devices = getDevices(page);
                              const active = devices.includes(d);
                              return (
                                <span
                                  key={d}
                                  title={DEVICE_LABEL[d]}
                                  className={`text-xs px-1.5 py-0.5 rounded font-medium transition-colors ${
                                    active
                                      ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                      : 'text-gray-200 dark:text-gray-700'
                                  }`}
                                >
                                  {active ? '✓' : '–'} {DEVICE_ICON[d]}
                                </span>
                              );
                            })}
                          </div>

                          {/* Last Modified */}
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                            {getMockDate(page.id, 'modified')}
                          </div>

                          {/* Created */}
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                            {getMockDate(page.id, 'created')}
                          </div>

                          {/* Owner */}
                          <div className="flex items-center">
                            <div className="w-6 h-6 rounded-full bg-candosa-orange flex items-center justify-center text-white text-[10px] font-semibold">
                              AM
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-6 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <p>
            {filteredPages.length} {filteredPages.length === 1 ? 'page' : 'pages'} total
          </p>
          <p className="flex items-center gap-2">
            Press{' '}
            <kbd className="px-2 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded text-xs font-medium">
              Cmd+K
            </kbd>{' '}
            for quick navigation
          </p>
        </div>
      </div>}
    </div>
  );
};
