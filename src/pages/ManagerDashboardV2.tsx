import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle, LogOut, User, Phone, Mail, MessageSquare, Search,
  Clock, Check, Bell, Inbox, ChevronDown, ChevronUp, ArrowUpDown,
  Filter, Download, Plus, ChevronRight, Eye, MapPin, Calendar,
  LayoutList, LayoutGrid
} from 'lucide-react';
import { Badge, ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

type RoutingState = 'ready' | 'processing' | 'exception' | 'reconciliation' | 'completed';
type SortField = 'name' | 'status' | 'lastUpdated' | 'documents' | 'assignee';
type SortDirection = 'asc' | 'desc';

interface ClientTile {
  id: string;
  name: string;
  invoiceVolume: number;
  routingState: RoutingState;
  lastUpdated: Date;
  stagnantHours: number;
  phone: string;
  email: string;
  address: string;
  assignee: string;
  exceptionCount?: number;
  contactedAt?: Date;
  documentsSubmitted: number;
  documentsMissing: number;
  documentsWithExceptions: number;
}

const generateMockClients = (): ClientTile[] => {
  const states: RoutingState[] = ['ready', 'processing', 'exception', 'reconciliation', 'completed'];
  const names = [
    'Juan Perez', 'TechStart Ltd', 'Global Finance', 'Metro Solutions', 'Prime Industries',
    'Vista Enterprises', 'Apex Trading', 'Summit Group', 'Nexus Systems', 'Horizon Partners',
    'Eclipse Holdings', 'Phoenix Enterprises', 'Quantum Systems', 'Stellar Corp', 'Nova Industries',
    'Zenith Group', 'Atlas Partners', 'Meridian Ltd', 'Orion Finance', 'Titan Solutions'
  ];
  const assignees = [
    'Sarah Chen', 'Michael Rodriguez', 'Emily Johnson', 'David Kim', 'Jessica Martinez',
    'James Wilson', 'Maria Garcia', 'Robert Taylor', 'Lisa Anderson', 'John Thompson'
  ];

  const clients: ClientTile[] = [];

  // First 30 clients are completed
  for (let i = 0; i < 30; i++) {
    const stagnantHours = 0;
    const streets = ['123 Main St', '456 Oak Ave', '789 Elm Dr', '321 Pine Rd', '654 Maple Ln'];
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'];
    const usStates = ['NY', 'CA', 'IL', 'TX', 'AZ'];
    const cityIndex = Math.floor(Math.random() * cities.length);

    clients.push({
      id: `client-${i + 1}`,
      name: names[i % names.length],
      invoiceVolume: Math.floor(Math.random() * 50000) + 10000,
      routingState: 'completed',
      lastUpdated: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      stagnantHours,
      phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      email: `contact@${names[i % names.length].toLowerCase().replace(/\s+/g, '')}.com`,
      address: `${streets[Math.floor(Math.random() * streets.length)]}, ${cities[cityIndex]}, ${usStates[cityIndex]} ${10000 + Math.floor(Math.random() * 90000)}`,
      assignee: assignees[i % assignees.length],
      documentsSubmitted: Math.floor(Math.random() * 3) + 4,
      documentsMissing: 0,
      documentsWithExceptions: 0,
    });
  }

  // Remaining clients are in various states
  for (let i = 30; i < 200; i++) {
    const state = states[Math.floor(Math.random() * states.length)];
    const stagnantHours = Math.random() > 0.7 ? Math.floor(Math.random() * 12) : 0;
    const exceptionCount = state === 'exception' ? Math.floor(Math.random() * 10) : undefined;

    let documentsSubmitted = 0;
    let documentsMissing = 0;
    let documentsWithExceptions = 0;

    switch (state) {
      case 'ready':
        documentsSubmitted = Math.floor(Math.random() * 2) + 4;
        documentsMissing = 0;
        documentsWithExceptions = 0;
        break;
      case 'processing':
        documentsSubmitted = Math.floor(Math.random() * 3) + 2;
        documentsMissing = Math.floor(Math.random() * 2) + 1;
        documentsWithExceptions = Math.random() > 0.7 ? 1 : 0;
        break;
      case 'exception':
        documentsSubmitted = Math.floor(Math.random() * 3) + 1;
        documentsMissing = Math.floor(Math.random() * 3) + 1;
        documentsWithExceptions = Math.floor(Math.random() * 3) + 1;
        break;
      case 'reconciliation':
        documentsSubmitted = Math.floor(Math.random() * 2) + 3;
        documentsMissing = Math.random() > 0.5 ? 1 : 0;
        documentsWithExceptions = Math.random() > 0.6 ? 1 : 0;
        break;
    }

    const streets = ['123 Main St', '456 Oak Ave', '789 Elm Dr', '321 Pine Rd', '654 Maple Ln'];
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'];
    const usStates = ['NY', 'CA', 'IL', 'TX', 'AZ'];
    const cityIndex = Math.floor(Math.random() * cities.length);

    clients.push({
      id: `client-${i + 1}`,
      name: names[i % names.length],
      invoiceVolume: Math.floor(Math.random() * 50000) + 10000,
      routingState: state,
      lastUpdated: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
      stagnantHours,
      phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      email: `contact@${names[i % names.length].toLowerCase().replace(/\s+/g, '')}.com`,
      address: `${streets[Math.floor(Math.random() * streets.length)]}, ${cities[cityIndex]}, ${usStates[cityIndex]} ${10000 + Math.floor(Math.random() * 90000)}`,
      assignee: assignees[i % assignees.length],
      exceptionCount,
      contactedAt: state === 'exception' && Math.random() > 0.5 ? new Date(Date.now() - Math.random() * 48 * 60 * 60 * 1000) : undefined,
      documentsSubmitted,
      documentsMissing,
      documentsWithExceptions,
    });
  }

  return clients;
};

const getStateLabel = (state: RoutingState, language: 'en' | 'es' = 'en'): string => {
  const labels = {
    ready: { en: 'Ready to File', es: 'Listo para Presentar' },
    processing: { en: 'AI Processing', es: 'Procesamiento IA' },
    exception: { en: 'Exceptions', es: 'Excepciones' },
    reconciliation: { en: 'Reconciliation', es: 'Reconciliación' },
    completed: { en: 'Completed', es: 'Completado' },
  };
  return labels[state][language];
};

const getStateBadgeVariant = (state: RoutingState): 'success' | 'warning' | 'error' | 'primary' | 'gray' => {
  const variants = {
    ready: 'success' as const,
    processing: 'warning' as const,
    exception: 'error' as const,
    reconciliation: 'primary' as const,
    completed: 'success' as const,
  };
  return variants[state];
};

// Spanish quarterly filing deadlines (computed dynamically from current year)
const getFilingDeadlines = () => {
  const now = new Date();
  const y = now.getFullYear();
  const MS = 1000 * 60 * 60 * 24;

  const quarters = [
    { quarter: 'Q1', label: '20 abr', deadline: new Date(y, 3, 20), windowStart: new Date(y, 0, 1) },
    { quarter: 'Q2', label: '20 jul', deadline: new Date(y, 6, 20), windowStart: new Date(y, 3, 21) },
    { quarter: 'Q3', label: '20 oct', deadline: new Date(y, 9, 20), windowStart: new Date(y, 6, 21) },
    { quarter: 'Q4', label: '30 ene', deadline: new Date(y + 1, 0, 30), windowStart: new Date(y, 9, 21) },
  ];

  return quarters.map(d => {
    const daysLeft = Math.ceil((d.deadline.getTime() - now.getTime()) / MS);
    const totalDays = Math.ceil((d.deadline.getTime() - d.windowStart.getTime()) / MS);
    const elapsed = Math.max(0, totalDays - Math.max(0, daysLeft));
    const pct = Math.min(100, Math.round((elapsed / totalDays) * 100));
    const status = daysLeft < 0 ? 'past' : daysLeft <= 14 ? 'urgent' : daysLeft <= 45 ? 'warning' : 'ok';
    return { ...d, daysLeft, pct, status };
  });
};

const VersionBadge: React.FC<{ current: string; onNavigate: (path: string) => void }> = ({ current, onNavigate }) => {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const handleMouseLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <div className="relative" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <span className="px-2 py-1 text-xs font-medium bg-candosa-orange/10 dark:bg-candosa-orange/20 text-candosa-orange dark:text-candosa-orange/70 rounded cursor-pointer">
        {current}
      </span>
      {open && (
        <div className="absolute left-0 top-full mt-1 flex flex-col bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-50 min-w-[130px]">
          <span className="px-3 py-1.5 text-xs font-medium bg-candosa-orange/10 text-candosa-orange">v2 — current</span>
          <button onClick={() => onNavigate('/dashboard-v3')} className="px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 text-left">v3 — smart queue</button>
        </div>
      )}
    </div>
  );
};

export const ManagerDashboardV2: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [clients] = useState<ClientTile[]>(generateMockClients());
  const [filterState, setFilterState] = useState<RoutingState | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [sortField, setSortField] = useState<SortField>('lastUpdated');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [isStatsCollapsed, setIsStatsCollapsed] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [isHeaderStuck, setIsHeaderStuck] = useState(false);
  const [hoveredClientId, setHoveredClientId] = useState<string | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        setIsFilterMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Detect when sticky header is stuck to add shadow
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeaderStuck(!entry.isIntersecting);
      },
      { threshold: 1 }
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => {
      if (sentinelRef.current) {
        observer.unobserve(sentinelRef.current);
      }
    };
  }, []);

  const stats = useMemo(() => {
    const total = clients.length;
    const ready = clients.filter(c => c.routingState === 'ready').length;
    const processing = clients.filter(c => c.routingState === 'processing').length;
    const exception = clients.filter(c => c.routingState === 'exception').length;
    const reconciliation = clients.filter(c => c.routingState === 'reconciliation').length;
    const completed = clients.filter(c => c.routingState === 'completed').length;
    const stagnant = clients.filter(c => c.stagnantHours >= 4).length;

    return { total, ready, processing, exception, reconciliation, completed, stagnant };
  }, [clients]);

  const filingDeadlines = useMemo(() => getFilingDeadlines(), []);

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) {
      return <ArrowUpDown size={14} className="text-gray-400" />;
    }
    return sortDirection === 'asc' ?
      <ChevronUp size={14} className="text-candosa-orange" /> :
      <ChevronDown size={14} className="text-candosa-orange" />;
  };

  const filteredAndSortedClients = useMemo(() => {
    let filtered = clients.filter(client => {
      const matchesFilter = filterState === 'all' || client.routingState === filterState;
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           client.assignee.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'status':
          const statusOrder = { ready: 0, processing: 1, exception: 2, reconciliation: 3, completed: 4 };
          comparison = statusOrder[a.routingState] - statusOrder[b.routingState];
          break;
        case 'lastUpdated':
          comparison = a.lastUpdated.getTime() - b.lastUpdated.getTime();
          break;
        case 'documents':
          const aTotal = a.documentsSubmitted + a.documentsMissing + a.documentsWithExceptions;
          const bTotal = b.documentsSubmitted + b.documentsMissing + b.documentsWithExceptions;
          comparison = aTotal - bTotal;
          break;
        case 'assignee':
          comparison = a.assignee.localeCompare(b.assignee);
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [clients, filterState, searchQuery, sortField, sortDirection]);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              </button>
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Dashboard</h1>
              <VersionBadge current="v2" onNavigate={(path) => navigate(path)} />
            </div>
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <Bell size={20} className="text-gray-600 dark:text-gray-400" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              </div>

              {/* Messages */}
              <button
                onClick={() => navigate('/messages')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <Inbox size={20} className="text-gray-600 dark:text-gray-400" />
              </button>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Language Toggle */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'en' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'es' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  ES
                </button>
              </div>

              {/* User Menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="text-right hidden sm:block">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">Sarah Jacome</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">200 customers</div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-sm">
                    SJ
                  </div>
                  <ChevronDown size={16} className={`text-gray-600 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">Sarah Jacome</div>
                      <div className="text-xs text-gray-600 mt-1">sarah.jacome@candosa.com</div>
                    </div>
                    <button
                      onClick={() => setIsUserMenuOpen(false)}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <User size={16} />
                      Profile
                    </button>
                    <button
                      onClick={() => setIsUserMenuOpen(false)}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1920px] mx-auto px-6 py-6">
        {/* Stats Cards */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => setIsStatsCollapsed(!isStatsCollapsed)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ChevronRight
                size={16}
                className={`transition-transform ${isStatsCollapsed ? '' : 'rotate-90'}`}
              />
              <span>{language === 'es' ? 'Estadísticas' : 'Statistics'}</span>
            </button>
          </div>

          {!isStatsCollapsed && (
            <>
            <div className="flex gap-3">

          {/* Group 1: Total */}
          <button
            onClick={() => setFilterState('all')}
            className={`p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all text-left flex-shrink-0 ${
              filterState === 'all' ? 'ring-2 ring-candosa-orange' : ''
            }`}
          >
            <div className="text-xl font-semibold text-gray-900 dark:text-white">{stats.total}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Total Clientes' : 'Total Clients'}</div>
          </button>

          {/* Group 2: Pipeline */}
          <div className="flex bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex-1">
            {[
              { key: 'ready' as const,          label: language === 'es' ? 'Listo'          : 'Ready',          value: stats.ready,          color: 'text-emerald-600 dark:text-emerald-500' },
              { key: 'processing' as const,      label: language === 'es' ? 'Procesando'    : 'Processing',      value: stats.processing,      color: 'text-amber-600 dark:text-amber-500' },
              { key: 'exception' as const,       label: language === 'es' ? 'Excepciones'   : 'Exceptions',      value: stats.exception,       color: 'text-red-600 dark:text-red-500' },
              { key: 'reconciliation' as const,  label: language === 'es' ? 'Reconciliación': 'Reconciliation',  value: stats.reconciliation,  color: 'text-blue-600 dark:text-blue-500' },
            ].map((item, i) => (
              <button
                key={item.key}
                onClick={() => setFilterState(item.key)}
                className={`flex-1 p-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${
                  i > 0 ? 'border-l border-gray-200 dark:border-gray-700' : ''
                } ${filterState === item.key ? 'bg-candosa-orange/5 dark:bg-candosa-orange/10' : ''}`}
              >
                <div className={`text-xl font-semibold ${item.color}`}>{item.value}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.label}</div>
              </button>
            ))}
          </div>

          {/* Group 3: Outcomes */}
          <div className="flex bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex-shrink-0">
            <button
              onClick={() => setFilterState('completed')}
              className={`p-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${
                filterState === 'completed' ? 'bg-candosa-orange/5 dark:bg-candosa-orange/10' : ''
              }`}
            >
              <div className="text-xl font-semibold text-emerald-700 dark:text-emerald-600">{stats.completed}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Completado' : 'Completed'}</div>
            </button>
          </div>

          {/* Group 4: Next 2 filing deadlines */}
          {(() => {
            const next2 = filingDeadlines.filter(d => d.status !== 'past').slice(0, 2);
            if (next2.length === 0) return null;
            return (
              <div className="flex bg-candosa-orange/8 dark:bg-candosa-orange/10 border border-candosa-orange/20 dark:border-candosa-orange/25 rounded-lg overflow-hidden flex-shrink-0">
                {next2.map((d, i) => (
                  <div key={d.quarter} className={`p-4 ${i > 0 ? 'border-l border-candosa-orange/20 dark:border-candosa-orange/25' : ''}`}>
                    <div className="flex items-center gap-1 mb-1">
                      <Calendar size={11} className="text-candosa-orange/60 flex-shrink-0" />
                      <span className="text-[10px] text-candosa-orange/70 font-medium whitespace-nowrap">
                        {d.quarter} · {d.label}
                      </span>
                      {d.status === 'urgent' && (
                        <span className="ml-1 text-[9px] font-bold text-candosa-orange uppercase tracking-wide">!</span>
                      )}
                    </div>
                    <div className="text-xl font-semibold text-candosa-orange">{d.daysLeft}</div>
                    <div className="text-xs text-candosa-orange/60 mt-1 whitespace-nowrap">
                      {language === 'es' ? 'días restantes' : 'days remaining'}
                    </div>
                    <div className="h-1 bg-candosa-orange/15 rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-candosa-orange/50 rounded-full" style={{ width: `${d.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
            </div>
            </>
          )}
        </div>

        {/* Sentinel for sticky detection */}
        <div ref={sentinelRef} className="h-px" />

        {/* Control Bar */}
        <div className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-all ${isHeaderStuck ? '' : 'mb-4'}`}>
          <div className={`sticky top-0 z-30 bg-gradient-to-b from-white dark:from-gray-800 to-gray-50/30 dark:to-gray-900/30 backdrop-blur-sm p-6 border-b border-gray-200 dark:border-gray-700 transition-shadow rounded-t-xl ${isHeaderStuck ? 'shadow-lg' : ''}`}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1">
                {/* Search */}
                <div className="relative flex-1 max-w-lg">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                  <input
                    type="text"
                    placeholder={language === 'es' ? 'Buscar clientes o asignados...' : 'Search clients or assignees...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-candosa-orange/50 transition-all shadow-sm hover:border-gray-300 dark:hover:border-gray-600"
                  />
                </div>

                {/* Filter Dropdown */}
                <div className="relative" ref={filterMenuRef}>
                  <button
                    onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
                    className="flex items-center gap-2.5 px-5 py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 rounded-xl text-sm font-medium transition-all shadow-sm"
                  >
                    <Filter size={16} className="text-gray-600 dark:text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {filterState === 'all'
                        ? (language === 'es' ? 'Todos' : 'All')
                        : getStateLabel(filterState, language)}
                    </span>
                    <ChevronDown size={16} className={`text-gray-500 dark:text-gray-400 transition-transform ${isFilterMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isFilterMenuOpen && (
                    <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-10 overflow-hidden">
                      <button
                        onClick={() => { setFilterState('all'); setIsFilterMenuOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center justify-between ${
                          filterState === 'all' ? 'bg-gray-100 text-gray-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span>{language === 'es' ? 'Todos los Clientes' : 'All Clients'}</span>
                        <span className="text-xs font-semibold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">{stats.total}</span>
                      </button>
                      <div className="my-1 h-px bg-gray-100"></div>
                      <button
                        onClick={() => { setFilterState('ready'); setIsFilterMenuOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center justify-between ${
                          filterState === 'ready' ? 'bg-emerald-50 text-emerald-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                          {getStateLabel('ready', language)}
                        </span>
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">{stats.ready}</span>
                      </button>
                      <button
                        onClick={() => { setFilterState('processing'); setIsFilterMenuOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center justify-between ${
                          filterState === 'processing' ? 'bg-amber-50 text-amber-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                          {getStateLabel('processing', language)}
                        </span>
                        <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">{stats.processing}</span>
                      </button>
                      <button
                        onClick={() => { setFilterState('exception'); setIsFilterMenuOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center justify-between ${
                          filterState === 'exception' ? 'bg-red-50 text-red-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                          {getStateLabel('exception', language)}
                        </span>
                        <span className="text-xs font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">{stats.exception}</span>
                      </button>
                      <button
                        onClick={() => { setFilterState('reconciliation'); setIsFilterMenuOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center justify-between ${
                          filterState === 'reconciliation' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                          {getStateLabel('reconciliation', language)}
                        </span>
                        <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">{stats.reconciliation}</span>
                      </button>
                      <button
                        onClick={() => { setFilterState('completed'); setIsFilterMenuOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center justify-between ${
                          filterState === 'completed' ? 'bg-emerald-50 text-emerald-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-700"></div>
                          {getStateLabel('completed', language)}
                        </span>
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">{stats.completed}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Results Count Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-candosa-orange/5 dark:from-candosa-orange/20 to-blue-50 dark:to-blue-900/30 border border-candosa-orange/20 dark:border-candosa-orange/20 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-candosa-orange/50 animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === 'es'
                      ? `Mostrando ${filteredAndSortedClients.length} de ${clients.length} clientes`
                      : `Showing ${filteredAndSortedClients.length} of ${clients.length} clients`}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                {/* View Toggle */}
                <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1 gap-1">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded transition-colors ${viewMode === 'table' ? 'bg-white dark:bg-gray-600 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                    title={language === 'es' ? 'Vista de tabla' : 'Table view'}
                  >
                    <LayoutList size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('kanban')}
                    className={`p-1.5 rounded transition-colors ${viewMode === 'kanban' ? 'bg-white dark:bg-gray-600 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                    title={language === 'es' ? 'Vista Kanban' : 'Kanban view'}
                  >
                    <LayoutGrid size={16} />
                  </button>
                </div>
                <button className="flex items-center gap-2 px-5 py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 rounded-xl text-sm font-medium transition-all shadow-sm">
                  <Download size={16} className="text-gray-600 dark:text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">{language === 'es' ? 'Exportar' : 'Export'}</span>
                </button>
                <button className="flex items-center gap-2 px-5 py-3 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-xl text-sm font-semibold transition-all shadow-md hover:shadow-lg">
                  <Plus size={16} />
                  <span>{language === 'es' ? 'Nuevo Cliente' : 'New Client'}</span>
                </button>
              </div>
            </div>

            {/* Divider + Table Header — hidden in kanban mode */}
            {viewMode === 'table' && (<>
            <div className="h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent mt-[10px]"></div>

            <div className="grid grid-cols-[2fr_1fr_140px_120px_140px_100px] gap-4 px-4 py-4 items-center">
              <button
                onClick={() => handleSort('name')}
                className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide hover:text-gray-900 dark:hover:text-white transition-colors text-left"
              >
                {language === 'es' ? 'Cliente' : 'Client'}
                <SortIcon field="name" />
              </button>
              <button
                onClick={() => handleSort('status')}
                className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide hover:text-gray-900 dark:hover:text-white transition-colors text-left"
              >
                {language === 'es' ? 'Estado' : 'Status'}
                <SortIcon field="status" />
              </button>
              <button
                onClick={() => handleSort('documents')}
                className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide hover:text-gray-900 dark:hover:text-white transition-colors text-left"
              >
                {language === 'es' ? 'Documentos' : 'Documents'}
                <SortIcon field="documents" />
              </button>
              <button
                onClick={() => handleSort('assignee')}
                className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide hover:text-gray-900 dark:hover:text-white transition-colors text-left"
              >
                {language === 'es' ? 'Asignado' : 'Assignee'}
                <SortIcon field="assignee" />
              </button>
              <button
                onClick={() => handleSort('lastUpdated')}
                className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide hover:text-gray-900 dark:hover:text-white transition-colors text-left"
              >
                {language === 'es' ? 'Actualizado' : 'Last Updated'}
                <SortIcon field="lastUpdated" />
              </button>
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                {language === 'es' ? 'Contacto' : 'Contact'}
              </span>
            </div>
            </>)}
          </div>

          {/* Table Body */}
          {viewMode === 'table' && <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredAndSortedClients.map((client) => (
              <div
                key={client.id}
                onClick={() => navigate(`/customer/${client.id}/v3`)}
                className="grid grid-cols-[2fr_1fr_140px_120px_140px_100px] gap-4 px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
              >
                <div>
                      <div className="flex items-center gap-2">
                        <div className="font-medium text-gray-900 dark:text-white">{client.name}</div>
                        {client.stagnantHours >= 4 && (
                          <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-xs">
                            <AlertCircle size={12} />
                            <span>{client.stagnantHours}h</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStateBadgeVariant(client.routingState)} className="text-xs">
                          {getStateLabel(client.routingState, language)}
                        </Badge>
                        {client.exceptionCount && client.routingState === 'exception' && (
                          <span className="px-1.5 py-0.5 bg-red-600 text-white rounded-full text-[10px] font-bold">
                            {client.exceptionCount}
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-3 text-sm">
                        <span className="flex items-center gap-1 text-green-600">
                          <Check size={14} />
                          {client.documentsSubmitted}
                        </span>
                        <span className="text-amber-600">{client.documentsMissing}</span>
                        <span className="text-red-600">{client.documentsWithExceptions}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                          {client.assignee.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{client.assignee}</span>
                      </div>
                    </div>
                    <div>
                      <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                        <Clock size={12} />
                        {formatTime(client.lastUpdated)}
                      </span>
                    </div>
                    <div className="relative">
                      <div className="flex items-center gap-1">
                        <div className="relative">
                          <button
                            onMouseEnter={() => setHoveredClientId(client.id)}
                            onMouseLeave={() => setHoveredClientId(null)}
                            onClick={(e) => { e.stopPropagation(); }}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                            title="View contact info"
                          >
                            <Eye size={14} className="text-gray-600 dark:text-gray-400" />
                          </button>
                          {hoveredClientId === client.id && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-50 max-w-xs">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <Phone size={10} className="flex-shrink-0" />
                                  <span>{client.phone}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Mail size={10} className="flex-shrink-0" />
                                  <span>{client.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MapPin size={10} className="flex-shrink-0" />
                                  <span className="whitespace-normal">{client.address}</span>
                                </div>
                              </div>
                              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 bg-gray-900 rotate-45"></div>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); }}
                          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                          title="Call"
                        >
                          <Phone size={14} className="text-gray-600 dark:text-gray-400" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); }}
                          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                          title="Email"
                        >
                          <Mail size={14} className="text-gray-600 dark:text-gray-400" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); }}
                          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                          title="Message"
                        >
                          <MessageSquare size={14} className="text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
          </div>}

          {/* Kanban Board */}
          {viewMode === 'kanban' && (() => {
            const KANBAN_COLS: { state: RoutingState; labelEn: string; labelEs: string; headerColor: string; countBg: string; countColor: string; dot: string }[] = [
              { state: 'ready',          labelEn: 'Ready',          labelEs: 'Listo',           headerColor: 'text-emerald-700 dark:text-emerald-400', countBg: 'bg-emerald-100 dark:bg-emerald-900/40', countColor: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
              { state: 'processing',     labelEn: 'Processing',     labelEs: 'Procesando',      headerColor: 'text-amber-700 dark:text-amber-400',   countBg: 'bg-amber-100 dark:bg-amber-900/40',   countColor: 'text-amber-700 dark:text-amber-300',   dot: 'bg-amber-500' },
              { state: 'exception',      labelEn: 'Exception',      labelEs: 'Excepción',       headerColor: 'text-red-700 dark:text-red-400',       countBg: 'bg-red-100 dark:bg-red-900/40',       countColor: 'text-red-700 dark:text-red-300',       dot: 'bg-red-500' },
              { state: 'reconciliation', labelEn: 'Reconciliation', labelEs: 'Reconciliación',  headerColor: 'text-blue-700 dark:text-blue-400',     countBg: 'bg-blue-100 dark:bg-blue-900/40',     countColor: 'text-blue-700 dark:text-blue-300',     dot: 'bg-blue-500' },
              { state: 'completed',      labelEn: 'Completed',      labelEs: 'Completado',      headerColor: 'text-gray-700 dark:text-gray-300',     countBg: 'bg-gray-200 dark:bg-gray-700',         countColor: 'text-gray-700 dark:text-gray-300',     dot: 'bg-gray-400' },
            ];

            // Search-filtered clients only; filterState highlights a column (no hiding)
            const searchFiltered = clients.filter(c =>
              !searchQuery.trim() ||
              c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              c.assignee.toLowerCase().includes(searchQuery.toLowerCase())
            );

            return (
              <div className="overflow-x-auto pb-4 pt-4 px-4">
                <div className="flex gap-4" style={{ minWidth: `${KANBAN_COLS.length * 288 + (KANBAN_COLS.length - 1) * 16}px` }}>
                  {KANBAN_COLS.map(col => {
                    const colClients = searchFiltered.filter(c => c.routingState === col.state);
                    const isHighlighted = filterState === col.state;
                    return (
                      <div key={col.state} className={`w-72 flex-shrink-0 flex flex-col rounded-xl border transition-all ${isHighlighted ? 'border-candosa-orange ring-2 ring-candosa-orange/30' : 'border-gray-200 dark:border-gray-700'}`}>
                        {/* Column header */}
                        <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-200 dark:border-gray-700">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${col.dot}`} />
                            <span className={`text-sm font-semibold ${col.headerColor}`}>
                              {language === 'es' ? col.labelEs : col.labelEn}
                            </span>
                          </div>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${col.countBg} ${col.countColor}`}>
                            {colClients.length}
                          </span>
                        </div>

                        {/* Cards */}
                        <div className="flex flex-col gap-2 p-2 overflow-y-auto" style={{ maxHeight: '70vh' }}>
                          {colClients.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                              <div className="text-2xl mb-2">🗂️</div>
                              <p className="text-xs text-gray-400 dark:text-gray-500">
                                {language === 'es' ? 'Sin clientes' : 'No clients'}
                              </p>
                            </div>
                          ) : colClients.map(client => {
                            const totalDocs = client.documentsSubmitted + client.documentsMissing + client.documentsWithExceptions;
                            const docPct = totalDocs > 0 ? (client.documentsSubmitted / totalDocs) * 100 : 0;
                            const initials = client.assignee.split(' ').map(n => n[0]).join('');
                            return (
                              <div
                                key={client.id}
                                onClick={() => navigate(`/customer/${client.id}/v3`)}
                                className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-pointer hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all"
                              >
                                {/* Name + stagnant */}
                                <div className="flex items-start justify-between mb-2 gap-2">
                                  <div className="min-w-0">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{client.name}</div>
                                    <div className="text-[10px] text-gray-400 dark:text-gray-500">${(client.invoiceVolume / 1000).toFixed(0)}k vol.</div>
                                  </div>
                                  {client.stagnantHours >= 4 && (
                                    <div className="flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded text-[10px] flex-shrink-0">
                                      <AlertCircle size={9} />
                                      <span>{client.stagnantHours}h</span>
                                    </div>
                                  )}
                                </div>

                                {/* Doc progress bar */}
                                <div className="mb-2.5">
                                  <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500 mb-1">
                                    <span>{language === 'es' ? 'Docs' : 'Docs'}</span>
                                    <span>{client.documentsSubmitted}/{totalDocs}</span>
                                  </div>
                                  <div className="h-1 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${docPct}%` }} />
                                  </div>
                                </div>

                                {/* Footer: exception badge + assignee + actions */}
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    {client.exceptionCount && client.exceptionCount > 0 && (
                                      <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 rounded text-[10px] font-bold">
                                        {client.exceptionCount} exc
                                      </span>
                                    )}
                                    <div className="w-5 h-5 rounded-full bg-candosa-orange flex items-center justify-center text-white text-[9px] font-semibold flex-shrink-0">
                                      {initials}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-0.5">
                                    <button onClick={e => { e.stopPropagation(); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
                                      <Phone size={11} className="text-gray-400 dark:text-gray-500" />
                                    </button>
                                    <button onClick={e => { e.stopPropagation(); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
                                      <MessageSquare size={11} className="text-gray-400 dark:text-gray-500" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
