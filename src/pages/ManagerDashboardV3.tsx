import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle, LogOut, User, Phone, Mail, MessageSquare, Search,
  Clock, Check, Bell, Inbox, ChevronDown, ArrowUpDown,
  Download, Plus, Eye, MapPin, Calendar,
  ChevronUp, TrendingUp, Sun, Moon, Sunset
} from 'lucide-react';
import { Badge, ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ── Types ──────────────────────────────────────────────────────────────────────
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

// ── Data generation (same as V2 for consistency) ───────────────────────────────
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

  for (let i = 0; i < 30; i++) {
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
      stagnantHours: 0,
      phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      email: `contact@${names[i % names.length].toLowerCase().replace(/\s+/g, '')}.com`,
      address: `${streets[Math.floor(Math.random() * streets.length)]}, ${cities[cityIndex]}, ${usStates[cityIndex]} ${10000 + Math.floor(Math.random() * 90000)}`,
      assignee: assignees[i % assignees.length],
      documentsSubmitted: Math.floor(Math.random() * 3) + 4,
      documentsMissing: 0,
      documentsWithExceptions: 0,
    });
  }

  for (let i = 30; i < 200; i++) {
    const state = states[Math.floor(Math.random() * states.length)];
    const stagnantHours = Math.random() > 0.7 ? Math.floor(Math.random() * 12) : 0;
    const exceptionCount = state === 'exception' ? Math.floor(Math.random() * 10) : undefined;
    let documentsSubmitted = 0, documentsMissing = 0, documentsWithExceptions = 0;
    switch (state) {
      case 'ready': documentsSubmitted = Math.floor(Math.random() * 2) + 4; break;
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
      documentsSubmitted, documentsMissing, documentsWithExceptions,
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
  const variants = { ready: 'success' as const, processing: 'warning' as const, exception: 'error' as const, reconciliation: 'gray' as const, completed: 'success' as const };
  return variants[state];
};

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

const getGreeting = (language: 'en' | 'es'): { text: string; icon: React.ReactNode } => {
  const hour = new Date().getHours();
  if (hour < 12) return { text: language === 'en' ? 'Good morning' : 'Buenos días', icon: <Sun size={20} className="text-amber-400" /> };
  if (hour < 18) return { text: language === 'en' ? 'Good afternoon' : 'Buenas tardes', icon: <Sunset size={20} className="text-orange-400" /> };
  return { text: language === 'en' ? 'Good evening' : 'Buenas noches', icon: <Moon size={20} className="text-indigo-400" /> };
};

const VersionBadge: React.FC<{ current: string; onNavigate: (path: string) => void }> = ({ current, onNavigate }) => {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleMouseEnter = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setOpen(true); };
  const handleMouseLeave = () => { closeTimer.current = setTimeout(() => setOpen(false), 150); };
  return (
    <div className="relative" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <span className="px-2 py-0.5 text-[10px] font-bold bg-candosa-orange/10 text-candosa-orange rounded cursor-pointer">{current}</span>
      {open && (
        <div className="absolute left-0 top-full mt-1 flex flex-col bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-50 min-w-[130px]">
          <button onClick={() => onNavigate('/dashboard')} className="px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 text-left">v2 — table layout</button>
          <span className="px-3 py-1.5 text-xs font-medium bg-candosa-orange/10 text-candosa-orange">v3 — current</span>
        </div>
      )}
    </div>
  );
};

// ── Component ──────────────────────────────────────────────────────────────────
export const ManagerDashboardV3: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [clients] = useState<ClientTile[]>(generateMockClients());
  const [filterState, setFilterState] = useState<RoutingState | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [sortField, setSortField] = useState<SortField>('lastUpdated');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [hoveredClientId, setHoveredClientId] = useState<string | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) setIsUserMenuOpen(false);
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) setIsNotificationsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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
  const nextDeadline = filingDeadlines.find(d => d.status !== 'past');

  // User-centered groupings
  const needsAttention = useMemo(() =>
    clients.filter(c => c.routingState === 'exception' || c.stagnantHours >= 4)
      .sort((a, b) => (b.exceptionCount ?? 0) - (a.exceptionCount ?? 0)),
  [clients]);

  const readyToFile = useMemo(() =>
    clients.filter(c => c.routingState === 'ready')
      .sort((a, b) => b.invoiceVolume - a.invoiceVolume),
  [clients]);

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
    if (sortField === field) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDirection('asc'); }
  };

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="text-gray-400" />;
    return sortDirection === 'asc' ? <ChevronUp size={14} className="text-candosa-orange" /> : <ChevronDown size={14} className="text-candosa-orange" />;
  };

  const filteredAndSortedClients = useMemo(() => {
    let filtered = clients.filter(client => {
      const matchesFilter = filterState === 'all' || client.routingState === filterState;
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) || client.assignee.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name': comparison = a.name.localeCompare(b.name); break;
        case 'status': { const o = { ready: 0, processing: 1, exception: 2, reconciliation: 3, completed: 4 }; comparison = o[a.routingState] - o[b.routingState]; break; }
        case 'lastUpdated': comparison = a.lastUpdated.getTime() - b.lastUpdated.getTime(); break;
        case 'documents': comparison = (a.documentsSubmitted + a.documentsMissing) - (b.documentsSubmitted + b.documentsMissing); break;
        case 'assignee': comparison = a.assignee.localeCompare(b.assignee); break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    return filtered;
  }, [clients, filterState, searchQuery, sortField, sortDirection]);

  const greeting = getGreeting(language);
  const completionPct = Math.round((stats.completed / stats.total) * 100);


  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1440px] mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-7" />
              </button>
              <div className="h-5 w-px bg-gray-200 dark:bg-gray-700" />
              <h1 className="text-base font-semibold text-gray-900 dark:text-white">Dashboard</h1>
              <VersionBadge current="v3" onNavigate={(path) => navigate(path)} />
            </div>
            <div className="flex items-center gap-3">
              <div className="relative" ref={notificationsRef}>
                <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                  <Bell size={18} className="text-gray-600 dark:text-gray-400" />
                  {needsAttention.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
                </button>
              </div>
              <button onClick={() => navigate('/messages')} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <Inbox size={18} className="text-gray-600 dark:text-gray-400" />
              </button>
              <ThemeToggle />
              <div className="flex items-center gap-1 text-xs">
                <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded font-medium transition-colors ${language === 'en' ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700'}`}>EN</button>
                <button onClick={() => setLanguage('es')} className={`px-2 py-1 rounded font-medium transition-colors ${language === 'es' ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700'}`}>ES</button>
              </div>
              <div className="relative" ref={userMenuRef}>
                <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-xs">SJ</div>
                  <ChevronDown size={14} className={`text-gray-500 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">Sarah Jacome</div>
                      <div className="text-xs text-gray-500 mt-0.5">sarah.jacome@candosa.com</div>
                    </div>
                    <button className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"><User size={14} /> Profile</button>
                    <button className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"><LogOut size={14} /> Sign Out</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-6 py-6">
        {/* ── Greeting + Summary Row ──────────────────────────────────────── */}
        <div className="mb-6">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                {greeting.icon}
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {greeting.text}, Sarah
                </h2>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === 'en'
                  ? `You have ${needsAttention.length} clients that need attention and ${readyToFile.length} ready to file.`
                  : `Tienes ${needsAttention.length} clientes que necesitan atención y ${readyToFile.length} listos para presentar.`}
              </p>
            </div>

          </div>
        </div>

        {/* ── Quick Stats Strip + Deadline ────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-1.5 mb-6">
          {[
            { key: 'all' as const, value: stats.total, label: language === 'en' ? 'Total' : 'Total', color: '' },
            { key: 'exception' as const, value: stats.exception, label: language === 'en' ? 'Exceptions' : 'Excepciones', color: 'text-red-600' },
            { key: 'ready' as const, value: stats.ready, label: language === 'en' ? 'Ready' : 'Listo', color: 'text-emerald-600' },
            { key: 'processing' as const, value: stats.processing, label: language === 'en' ? 'Processing' : 'Procesando', color: 'text-amber-600' },
            { key: 'reconciliation' as const, value: stats.reconciliation, label: language === 'en' ? 'Reconciling' : 'Reconciliación', color: 'text-gray-600' },
            { key: 'completed' as const, value: stats.completed, label: language === 'en' ? 'Filed' : 'Completado', color: 'text-emerald-700' },
          ].map(s => (
            <button
              key={s.key}
              onClick={() => setFilterState(s.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                filterState === s.key
                  ? 'ring-2 ring-candosa-orange bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <span className={`font-bold ${s.color}`}>{s.value}</span>
              {s.label}
            </button>
          ))}

          {/* Inline deadline */}
          {nextDeadline && (
            <>
              <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1" />
              <div className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400">
                <Calendar size={12} className="text-candosa-orange" />
                <span className="font-semibold text-gray-900 dark:text-white">{nextDeadline.quarter}</span>
                <div className="w-20 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-candosa-orange rounded-full" style={{ width: `${completionPct}%` }} />
                </div>
                <span>{stats.completed}/{stats.total}</span>
                <span className={`font-bold px-1.5 py-0.5 rounded-full text-[10px] ${
                  nextDeadline.status === 'urgent' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' :
                  nextDeadline.status === 'warning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' :
                  'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                }`}>{nextDeadline.daysLeft}d</span>
              </div>
            </>
          )}
        </div>

        {/* ── Full Client Table ──────────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={16} className="text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {language === 'en' ? 'All Clients' : 'Todos los Clientes'}
            </h3>
            <span className="text-[10px] text-gray-400 font-medium">{filteredAndSortedClients.length}</span>
          </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Search + controls */}
              <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder={language === 'en' ? 'Search clients...' : 'Buscar clientes...'}
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
                  />
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                    <Download size={14} />
                    {language === 'en' ? 'Export' : 'Exportar'}
                  </button>
                  <button className="flex items-center gap-1.5 px-3 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg text-xs font-semibold transition-colors">
                    <Plus size={14} />
                    {language === 'en' ? 'New Client' : 'Nuevo'}
                  </button>
                </div>
              </div>

              {/* Table header */}
              <div className="grid grid-cols-[2fr_1fr_130px_110px_130px_90px] gap-3 px-5 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                {[
                  { field: 'name' as const, label: language === 'en' ? 'Client' : 'Cliente' },
                  { field: 'status' as const, label: language === 'en' ? 'Status' : 'Estado' },
                  { field: 'documents' as const, label: language === 'en' ? 'Docs' : 'Docs' },
                  { field: 'assignee' as const, label: language === 'en' ? 'Assignee' : 'Asignado' },
                  { field: 'lastUpdated' as const, label: language === 'en' ? 'Updated' : 'Actualizado' },
                ].map(col => (
                  <button key={col.field} onClick={() => handleSort(col.field)} className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300 text-left">
                    {col.label} <SortIcon field={col.field} />
                  </button>
                ))}
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">{language === 'en' ? 'Actions' : 'Acciones'}</span>
              </div>

              {/* Table body */}
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredAndSortedClients.map(client => (
                  <div
                    key={client.id}
                    onClick={() => navigate(`/customer/${client.id}`)}
                    className="grid grid-cols-[2fr_1fr_130px_110px_130px_90px] gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-gray-900 dark:text-white truncate group-hover:text-candosa-orange transition-colors">{client.name}</span>
                      {client.stagnantHours >= 4 && (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-50 text-amber-700 rounded text-[10px] flex-shrink-0">
                          <AlertCircle size={10} />{client.stagnantHours}h
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={getStateBadgeVariant(client.routingState)} className="text-[10px]">{getStateLabel(client.routingState, language)}</Badge>
                      {client.exceptionCount && client.routingState === 'exception' && (
                        <span className="px-1 py-0.5 bg-red-600 text-white rounded-full text-[9px] font-bold">{client.exceptionCount}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-emerald-600 flex items-center gap-0.5"><Check size={12} />{client.documentsSubmitted}</span>
                      {client.documentsMissing > 0 && <span className="text-amber-600">{client.documentsMissing}</span>}
                      {client.documentsWithExceptions > 0 && <span className="text-red-600">{client.documentsWithExceptions}</span>}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[9px] font-medium text-gray-600 dark:text-gray-300">
                        {client.assignee.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400 truncate">{client.assignee}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-xs text-gray-500 flex items-center gap-1"><Clock size={11} />{formatTime(client.lastUpdated)}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <div className="relative">
                        <button
                          onMouseEnter={() => setHoveredClientId(client.id)}
                          onMouseLeave={() => setHoveredClientId(null)}
                          onClick={e => e.stopPropagation()}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                        >
                          <Eye size={13} className="text-gray-400" />
                        </button>
                        {hoveredClientId === client.id && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-[11px] rounded-lg shadow-lg z-50 min-w-[200px]">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5"><Phone size={10} />{client.phone}</div>
                              <div className="flex items-center gap-1.5"><Mail size={10} />{client.email}</div>
                              <div className="flex items-center gap-1.5"><MapPin size={10} /><span className="whitespace-normal">{client.address}</span></div>
                            </div>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 bg-gray-900 rotate-45" />
                          </div>
                        )}
                      </div>
                      <button onClick={e => e.stopPropagation()} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"><Phone size={13} className="text-gray-400" /></button>
                      <button onClick={e => e.stopPropagation()} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"><MessageSquare size={13} className="text-gray-400" /></button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs text-gray-500">
                {language === 'en'
                  ? `Showing ${filteredAndSortedClients.length} of ${clients.length} clients`
                  : `Mostrando ${filteredAndSortedClients.length} de ${clients.length} clientes`}
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};
