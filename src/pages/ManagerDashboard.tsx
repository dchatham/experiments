import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowUpDown, ChevronDown, LogOut, User, Filter, Phone, Mail, MessageSquare, Search, Clock, Check, Bell, Inbox } from 'lucide-react';
import { Badge, ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

type RoutingState = 'ready' | 'processing' | 'exception' | 'reconciliation' | 'completed';

interface ClientTile {
  id: string;
  name: string;
  invoiceVolume: number;
  routingState: RoutingState;
  lastUpdated: Date;
  stagnantHours: number;
  phone: string;
  email: string;
  assignee: string;
  exceptionCount?: number;
  contactedAt?: Date;
  documentsSubmitted: number;
  documentsMissing: number;
  documentsWithExceptions: number;
}

interface SankeyNode {
  id: string;
  label: string;
  value: number;
  color: string;
  x: number;
  y: number;
  height: number;
}

interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color: string;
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
    const stagnantHours = 0; // Completed clients are not stagnant
    clients.push({
      id: `client-${i + 1}`,
      name: names[i % names.length],
      invoiceVolume: Math.floor(Math.random() * 50000) + 10000,
      routingState: 'completed',
      lastUpdated: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      stagnantHours,
      phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      email: `contact@${names[i % names.length].toLowerCase().replace(/\s+/g, '')}.com`,
      assignee: assignees[i % assignees.length],
      documentsSubmitted: Math.floor(Math.random() * 3) + 4, // 4-6 documents
      documentsMissing: 0, // Completed clients have no missing docs
      documentsWithExceptions: 0, // Completed clients have no exceptions
    });
  }
  
  // Remaining clients are in various states
  for (let i = 30; i < 200; i++) {
    const state = states[Math.floor(Math.random() * states.length)];
    const stagnantHours = Math.random() > 0.7 ? Math.floor(Math.random() * 12) : 0;
    const exceptionCount = state === 'exception' ? Math.floor(Math.random() * 10) : undefined;

    // Generate document counts based on state
    let documentsSubmitted = 0;
    let documentsMissing = 0;
    let documentsWithExceptions = 0;

    switch (state) {
      case 'ready':
        documentsSubmitted = Math.floor(Math.random() * 2) + 4; // 4-5
        documentsMissing = 0;
        documentsWithExceptions = 0;
        break;
      case 'processing':
        documentsSubmitted = Math.floor(Math.random() * 3) + 2; // 2-4
        documentsMissing = Math.floor(Math.random() * 2) + 1; // 1-2
        documentsWithExceptions = Math.random() > 0.7 ? 1 : 0;
        break;
      case 'exception':
        documentsSubmitted = Math.floor(Math.random() * 3) + 1; // 1-3
        documentsMissing = Math.floor(Math.random() * 3) + 1; // 1-3
        documentsWithExceptions = Math.floor(Math.random() * 3) + 1; // 1-3
        break;
      case 'reconciliation':
        documentsSubmitted = Math.floor(Math.random() * 2) + 3; // 3-4
        documentsMissing = Math.random() > 0.5 ? 1 : 0;
        documentsWithExceptions = Math.random() > 0.6 ? 1 : 0;
        break;
    }

    clients.push({
      id: `client-${i + 1}`,
      name: names[i % names.length],
      invoiceVolume: Math.floor(Math.random() * 50000) + 10000,
      routingState: state,
      lastUpdated: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
      stagnantHours,
      phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      email: `contact@${names[i % names.length].toLowerCase().replace(/\s+/g, '')}.com`,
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


const getStateColor = (state: RoutingState): string => {
  switch (state) {
    case 'ready':
      return '#10b981';
    case 'processing':
      return '#f59e0b';
    case 'exception':
      return '#ef4444';
    case 'reconciliation':
      return '#2563eb';
    case 'completed':
      return '#059669';
  }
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

// Generate Sankey diagram path (cubic bezier curve)
const generateSankeyPath = (
  x1: number,
  y1: number,
  height1: number,
  x2: number,
  y2: number,
  height2: number
): string => {
  const midX = (x1 + x2) / 2;
  
  return `
    M ${x1} ${y1}
    C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}
    L ${x2} ${y2 + height2}
    C ${midX} ${y2 + height2}, ${midX} ${y1 + height1}, ${x1} ${y1 + height1}
    Z
  `;
};

export const ManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [clients, setClients] = useState<ClientTile[]>(generateMockClients());
  const [selectedClient, setSelectedClient] = useState<ClientTile | null>(null);
  const [filterState, setFilterState] = useState<RoutingState | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'status'>('date');
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const userMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  
  // Pan and zoom state
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showSankey, setShowSankey] = useState(false);
  const [openContactMenu, setOpenContactMenu] = useState<string | null>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        setIsFilterMenuOpen(false);
      }
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target as Node)) {
        setIsSortMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close contact menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setOpenContactMenu(null);
    };

    if (openContactMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openContactMenu]);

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

  const totalVolume = useMemo(() => {
    return clients.reduce((sum, client) => sum + client.invoiceVolume, 0);
  }, [clients]);

  // Calculate Sankey nodes and flows
  const sankeyData = useMemo(() => {
    const states: RoutingState[] = ['ready', 'processing', 'exception', 'reconciliation', 'completed'];
    const svgHeight = 500;
    const padding = 60;
    
    // Calculate volumes per state
    const stateVolumes = states.map(state => ({
      state,
      volume: clients.filter(c => c.routingState === state).reduce((sum, c) => sum + c.invoiceVolume, 0),
      count: clients.filter(c => c.routingState === state).length,
      stagnant: clients.filter(c => c.routingState === state && c.stagnantHours >= 4).length
    }));

    const maxVolume = Math.max(...stateVolumes.map(s => s.volume));
    
    // Create nodes with positions
    const nodes: SankeyNode[] = [];
    
    // Left column: Intake
    nodes.push({
      id: 'intake',
      label: language === 'es' ? 'Ingreso de Clientes' : 'Client Intake',
      value: totalVolume,
      color: '#6b7280',
      x: 80,
      y: svgHeight / 2 - 50,
      height: 100
    });

    // Middle-left column: Processing states
    const processingY = padding;
    const processingHeight = (stateVolumes.find(s => s.state === 'processing')?.volume || 0) / maxVolume * (svgHeight - padding * 2);
    nodes.push({
      id: 'processing',
      label: getStateLabel('processing', language),
      value: stateVolumes.find(s => s.state === 'processing')?.volume || 0,
      color: getStateColor('processing'),
      x: 280,
      y: processingY,
      height: Math.max(processingHeight, 40)
    });

    // Middle-right column: Intermediate states
    let middleY = padding;
    const middleStates: RoutingState[] = ['ready', 'exception', 'reconciliation'];
    
    middleStates.forEach(state => {
      const stateData = stateVolumes.find(s => s.state === state);
      const height = (stateData?.volume || 0) / maxVolume * (svgHeight - padding * 2);
      
      nodes.push({
        id: state,
        label: getStateLabel(state, language),
        value: stateData?.volume || 0,
        color: getStateColor(state),
        x: 480,
        y: middleY,
        height: Math.max(height, 40)
      });
      
      middleY += Math.max(height, 40) + 20;
    });

    // Right column: Completed
    const completedData = stateVolumes.find(s => s.state === 'completed');
    const completedHeight = (completedData?.volume || 0) / maxVolume * (svgHeight - padding * 2);
    nodes.push({
      id: 'completed',
      label: getStateLabel('completed', language),
      value: completedData?.volume || 0,
      color: getStateColor('completed'),
      x: 680,
      y: svgHeight / 2 - Math.max(completedHeight, 60) / 2,
      height: Math.max(completedHeight, 60)
    });

    // Create links
    const links: SankeyLink[] = [];
    
    // Intake to Processing
    const processingNode = nodes.find(n => n.id === 'processing')!;
    links.push({
      source: 'intake',
      target: 'processing',
      value: processingNode.value,
      color: processingNode.color
    });

    // Processing to intermediate states
    middleStates.forEach(state => {
      const stateNode = nodes.find(n => n.id === state)!;
      if (stateNode.value > 0) {
        links.push({
          source: 'processing',
          target: state,
          value: stateNode.value,
          color: stateNode.color
        });
      }
    });

    // All intermediate states to Completed
    const completedNode = nodes.find(n => n.id === 'completed')!;
    if (completedNode.value > 0) {
      middleStates.forEach(state => {
        const stateNode = nodes.find(n => n.id === state)!;
        if (stateNode.value > 0) {
          // Distribute completed volume proportionally
          const proportion = stateNode.value / (nodes.find(n => n.id === 'ready')!.value + nodes.find(n => n.id === 'exception')!.value + nodes.find(n => n.id === 'reconciliation')!.value);
          links.push({
            source: state,
            target: 'completed',
            value: completedNode.value * proportion,
            color: completedNode.color
          });
        }
      });
    }

    return { nodes, links, stateVolumes };
  }, [clients, totalVolume]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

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

  const filteredClients = useMemo(() => {
    let filtered = clients.filter(client => {
      const matchesFilter = filterState === 'all' || client.routingState === filterState;
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase());
      
      // When filtering by exceptions and search is empty, show only uncontacted
      if (filterState === 'exception' && searchQuery === '') {
        return client.routingState === 'exception' && !client.contactedAt;
      }
      
      return matchesFilter && matchesSearch;
    });

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return b.lastUpdated.getTime() - a.lastUpdated.getTime();
        case 'status':
          const statusOrder = { ready: 0, processing: 1, exception: 2, reconciliation: 3, completed: 4 };
          return statusOrder[a.routingState] - statusOrder[b.routingState];
        default:
          return 0;
      }
    });

    return filtered;
  }, [clients, filterState, searchQuery, sortBy]);

  // Pan and zoom handlers
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(prev => Math.min(Math.max(prev * delta, 0.5), 3));
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.2, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.2, 0.5));
  };

  const handleResetView = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  const handleMarkAsContacted = (clientId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setClients(prevClients =>
      prevClients.map(client =>
        client.id === clientId
          ? { ...client, contactedAt: new Date() }
          : client
      )
    );
  };

  return (
    <>
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1920px] mx-auto px-6 py-4 pb-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              </button>
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  title={language === 'es' ? 'Notificaciones' : 'Notifications'}
                >
                  <Bell size={20} className="text-gray-600 dark:text-gray-400" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50 max-h-[500px] overflow-y-auto">
                    <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
                        {language === 'es' ? 'Notificaciones' : 'Notifications'}
                      </h3>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                      <button
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          navigate('/customer/client-45/v3');
                        }}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:bg-gray-900 transition-colors text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                            <Check size={16} className="text-green-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">Juan Perez uploaded documents</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Replaced blurry Annual Accounts document</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">2 minutes ago</p>
                          </div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          navigate('/messages');
                        }}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:bg-gray-900 transition-colors text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <MessageSquare size={16} className="text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">TechStart Ltd sent a message</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">"I've uploaded the missing invoice..."</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">15 minutes ago</p>
                          </div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          navigate('/customer/client-23/v3');
                        }}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:bg-gray-900 transition-colors text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                            <Check size={16} className="text-green-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">Global Finance resolved 3 exceptions</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Uploaded CT600 pages 2-4</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">1 hour ago</p>
                          </div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          navigate('/messages');
                        }}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:bg-gray-900 transition-colors text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                            <AlertCircle size={16} className="text-purple-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">Metro Solutions needs clarification</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">"Which invoice are you referring to?"</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">2 hours ago</p>
                          </div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          navigate('/customer/client-89/v3');
                        }}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:bg-gray-900 transition-colors text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                            <Check size={16} className="text-green-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">Prime Industries uploaded documents</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Added supporting documents for Q4</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">3 hours ago</p>
                          </div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          navigate('/messages');
                        }}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:bg-gray-900 transition-colors text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <MessageSquare size={16} className="text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">Vista Enterprises replied</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">"Thank you, documents are now clear"</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">5 hours ago</p>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Inbox Button */}
              <button
                onClick={() => navigate('/messages')}
                className="p-2 hover:bg-gray-100 dark:bg-gray-800 rounded-lg transition-colors"
                title={language === 'es' ? 'Mensajes' : 'Messages'}
              >
                <Inbox size={20} className="text-gray-600" />
              </button>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Language Toggle */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'en'
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'es'
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  ES
                </button>
              </div>
              
              {/* User Profile Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm font-medium text-gray-900">Sarah Jacome</div>
                      <div className="text-xs text-gray-600">200 customers</div>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-sm">
                      SJ
                    </div>
                  </div>
                  <ChevronDown size={16} className={`text-gray-600 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">Sarah Jacome</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">sarah.jacome@candosa.com</div>
                    </div>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <User size={16} />
                      Profile
                    </button>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        alert('Signing out...');
                      }}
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

          {/* Search and Filter Row */}
          <div className="pb-4">
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={language === 'es' ? 'Buscar clientes...' : 'Search customers...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="relative" ref={sortMenuRef}>
                <button
                  onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                  className="flex items-center justify-between px-4 py-2 bg-white dark:bg-gray-800 hover:bg-gray-50 border border-gray-200 rounded-lg text-sm transition-colors min-w-[180px]"
                >
                  <div className="flex items-center gap-2">
                    <ArrowUpDown size={14} className="text-gray-600" />
                    <span className="text-gray-700">
                      {language === 'es' ? 'Ordenar por: ' : 'Sort by: '}
                      {sortBy === 'name' ? (language === 'es' ? 'Nombre' : 'Name') :
                       sortBy === 'date' ? (language === 'es' ? 'Fecha' : 'Date') :
                       (language === 'es' ? 'Estado' : 'Status')}
                    </span>
                  </div>
                  <ChevronDown size={14} className={`text-gray-600 transition-transform ${isSortMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isSortMenuOpen && (
                  <div className="absolute left-0 mt-2 w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                    <button
                      onClick={() => {
                        setSortBy('name');
                        setIsSortMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors ${
                        sortBy === 'name'
                          ? 'bg-gray-100 text-gray-900 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {language === 'es' ? 'Nombre' : 'Name'}
                    </button>
                    <button
                      onClick={() => {
                        setSortBy('date');
                        setIsSortMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors ${
                        sortBy === 'date'
                          ? 'bg-gray-100 text-gray-900 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {language === 'es' ? 'Fecha' : 'Date'}
                    </button>
                    <button
                      onClick={() => {
                        setSortBy('status');
                        setIsSortMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors ${
                        sortBy === 'status'
                          ? 'bg-gray-100 text-gray-900 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {language === 'es' ? 'Estado' : 'Status'}
                    </button>
                  </div>
                )}
              </div>

              {/* Filter Dropdown */}
              <div className="relative" ref={filterMenuRef}>
                <button
                  onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
                  className="flex items-center justify-between px-4 py-2 bg-white dark:bg-gray-800 hover:bg-gray-50 border border-gray-200 rounded-lg text-sm transition-colors min-w-[180px]"
                >
                  <div className="flex items-center gap-2">
                    <Filter size={14} className="text-gray-600" />
                    <span className="text-gray-700">
                      {filterState === 'all' ? (language === 'es' ? 'Todos los Clientes' : 'All Customers') : getStateLabel(filterState, language)}
                    </span>
                  </div>
                  <ChevronDown size={14} className={`text-gray-600 transition-transform ${isFilterMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isFilterMenuOpen && (
                  <div className="absolute left-0 mt-2 w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                    <button
                      onClick={() => {
                        setFilterState('all');
                        setIsFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between ${
                        filterState === 'all'
                          ? 'bg-gray-100 text-gray-900 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span>{language === 'es' ? 'Todos los Clientes' : 'All Customers'}</span>
                      <span className="text-xs text-gray-500">{stats.total}</span>
                    </button>

                    <button
                      onClick={() => {
                        setFilterState('ready');
                        setIsFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between ${
                        filterState === 'ready'
                          ? 'bg-emerald-50 text-emerald-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        {getStateLabel('ready', language)}
                      </span>
                      <span className="text-xs text-gray-500">{stats.ready}</span>
                    </button>

                    <button
                      onClick={() => {
                        setFilterState('processing');
                        setIsFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between ${
                        filterState === 'processing'
                          ? 'bg-amber-50 text-amber-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                        {getStateLabel('processing', language)}
                      </span>
                      <span className="text-xs text-gray-500">{stats.processing}</span>
                    </button>

                    <button
                      onClick={() => {
                        setFilterState('exception');
                        setIsFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between ${
                        filterState === 'exception'
                          ? 'bg-red-50 text-red-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        {getStateLabel('exception', language)}
                      </span>
                      <span className="text-xs text-gray-500">{stats.exception}</span>
                    </button>

                    <button
                      onClick={() => {
                        setFilterState('reconciliation');
                        setIsFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between ${
                        filterState === 'reconciliation'
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        {getStateLabel('reconciliation', language)}
                      </span>
                      <span className="text-xs text-gray-500">{stats.reconciliation}</span>
                    </button>

                    <button
                      onClick={() => {
                        setFilterState('completed');
                        setIsFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between ${
                        filterState === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-700"></div>
                        {getStateLabel('completed', language)}
                      </span>
                      <span className="text-xs text-gray-500">{stats.completed}</span>
                    </button>

                    <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                    <button
                      onClick={() => {
                        setFilterState('exception');
                        setSearchQuery('');
                        setIsFilterMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between text-amber-700 hover:bg-amber-50"
                    >
                      <span className="flex items-center gap-2">
                        <Phone size={12} />
                        {language === 'es' ? 'Necesita Contacto' : 'Needs Contact'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {clients.filter(c => c.routingState === 'exception' && !c.contactedAt).length}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Show Flow Toggle */}
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm font-medium text-gray-700">
                  {language === 'es' ? 'Mostrar Flujo' : 'Show Flow'}
                </span>
                <button
                  onClick={() => setShowSankey(!showSankey)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:ring-offset-2 ${
                    showSankey ? 'bg-candosa-orange' : 'bg-gray-300'
                  }`}
                  role="switch"
                  aria-checked={showSankey}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      showSankey ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1920px] mx-auto px-6 py-6">
        <div className="space-y-6">
            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
              <button
                onClick={() => setFilterState('all')}
                className={`p-3 transition-all cursor-pointer text-left ${filterState !== 'all' ? 'opacity-40' : ''}`}
              >
                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Total Clientes' : 'Total Clients'}</div>
              </button>
              <button
                onClick={() => setFilterState('ready')}
                className={`p-3 transition-all cursor-pointer text-left ${filterState !== 'all' && filterState !== 'ready' ? 'opacity-40' : ''}`}
              >
                <div className="text-2xl font-bold text-emerald-600">{stats.ready}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Listo para Presentar' : 'Ready to File'}</div>
              </button>
              <button
                onClick={() => setFilterState('processing')}
                className={`p-3 transition-all cursor-pointer text-left ${filterState !== 'all' && filterState !== 'processing' ? 'opacity-40' : ''}`}
              >
                <div className="text-2xl font-bold text-amber-600">{stats.processing}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Procesamiento IA' : 'AI Processing'}</div>
              </button>
              <button
                onClick={() => setFilterState('exception')}
                className={`p-3 transition-all cursor-pointer text-left ${filterState !== 'all' && filterState !== 'exception' ? 'opacity-40' : ''}`}
              >
                <div className="text-2xl font-bold text-red-600">{stats.exception}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Excepciones' : 'Exceptions'}</div>
              </button>
              <button
                onClick={() => setFilterState('reconciliation')}
                className={`p-3 transition-all cursor-pointer text-left ${filterState !== 'all' && filterState !== 'reconciliation' ? 'opacity-40' : ''}`}
              >
                <div className="text-2xl font-bold text-blue-600">{stats.reconciliation}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Reconciliación' : 'Reconciliation'}</div>
              </button>
              <button
                onClick={() => setFilterState('completed')}
                className={`p-3 transition-all cursor-pointer text-left ${filterState !== 'all' && filterState !== 'completed' ? 'opacity-40' : ''}`}
              >
                <div className="text-2xl font-bold text-emerald-700">{stats.completed}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{language === 'es' ? 'Completado' : 'Completed'}</div>
              </button>
              <div className={`p-3 transition-opacity ${filterState !== 'all' ? 'opacity-40' : ''}`}>
                <div className="text-2xl font-bold text-amber-600">{stats.stagnant}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {language === 'es' ? 'Estancado 4h+' : 'Stagnant 4h+'}
                </div>
              </div>
            </div>

            {/* Client List Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Table View - Always visible on left */}
              <div className={`${showSankey ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
                <div className="space-y-3">
                {filteredClients.map((client) => {
                  const isStagnant = client.stagnantHours >= 4;
                  
                  return (
                    <div
                      key={client.id}
                      className="p-4 rounded-lg border transition-all bg-white dark:bg-gray-800 border-gray-200 hover:shadow-lg cursor-pointer"
                      onClick={() => navigate(`/customer/${client.id}/v3`)}
                    >
                      {/* Table-like Grid Layout */}
                      <div className="grid grid-cols-[2fr_1.5fr_1fr_1.5fr_auto] gap-8 items-center">
                        {/* Column 1: Name */}
                        <div className="flex items-center gap-2 min-w-0">
                          <h3 className="font-semibold text-sm text-gray-900 dark:text-white whitespace-nowrap">{client.name}</h3>
                        </div>

                        {/* Column 2: Status Badge */}
                        <div className="flex items-center gap-2">
                          <Badge variant={getStateBadgeVariant(client.routingState)} className="text-xs flex-shrink-0">
                            {getStateLabel(client.routingState, language)}
                            {client.exceptionCount && client.routingState === 'exception' && (
                              <span className="ml-1 px-1.5 py-0.5 bg-red-600 text-white rounded-full text-[10px] font-bold">
                                {client.exceptionCount}
                              </span>
                            )}
                          </Badge>
                          {client.routingState === 'exception' && (
                            client.contactedAt ? (
                              <span className="flex items-center gap-1 text-xs text-green-600" title={`Contacted ${formatTime(client.contactedAt)}`}>
                                <Check size={14} />
                              </span>
                            ) : (
                              <button
                                onClick={(e) => handleMarkAsContacted(client.id, e)}
                                className="flex items-center gap-1 px-2 py-1 text-xs text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded transition-colors"
                                title={language === 'es' ? 'Marcar como contactado' : 'Mark as contacted'}
                              >
                                <Phone size={12} />
                              </button>
                            )
                          )}
                        </div>

                        {/* Column 3: Time */}
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1 whitespace-nowrap">
                            <Clock size={12} />
                            {formatTime(client.lastUpdated)}
                          </span>
                          {isStagnant && (
                            <span className="flex items-center gap-1 text-amber-600 whitespace-nowrap">
                              <AlertCircle size={12} />
                              {client.stagnantHours}h
                            </span>
                          )}
                        </div>

                        {/* Column 4: Documents */}
                        <div className="flex items-center gap-4 text-xs">
                          <div className="flex flex-col items-center min-w-[50px]">
                            <span className="font-semibold text-green-600">{client.documentsSubmitted}</span>
                            <span className="text-[10px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{language === 'es' ? 'Enviados' : 'Submitted'}</span>
                          </div>
                          <div className="flex flex-col items-center min-w-[50px]">
                            <span className="font-semibold text-amber-600">{client.documentsMissing}</span>
                            <span className="text-[10px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{language === 'es' ? 'Faltantes' : 'Missing'}</span>
                          </div>
                          <div className="flex flex-col items-center min-w-[50px]">
                            <span className="font-semibold text-red-600">{client.documentsWithExceptions}</span>
                            <span className="text-[10px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{language === 'es' ? 'Excepciones' : 'Exceptions'}</span>
                          </div>
                        </div>

                        {/* Column 5: Contact */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenContactMenu(openContactMenu === client.id ? null : client.id);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-candosa-orange/5 border border-gray-200 hover:border-candosa-orange/30 rounded text-xs text-gray-700 dark:text-gray-300 hover:text-candosa-orange transition-all whitespace-nowrap"
                          >
                            <span>Contact</span>
                            <ChevronDown size={12} className={`transition-transform ${openContactMenu === client.id ? 'rotate-180' : ''}`} />
                          </button>

                          {/* Contact Menu */}
                          {openContactMenu === client.id && (
                            <div className="absolute right-0 bottom-full mb-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 py-1 z-10 min-w-[120px]">
                              <a
                                href={`tel:${client.phone}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenContactMenu(null);
                                }}
                                className="flex items-center gap-2 px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-colors"
                              >
                                <Phone size={14} />
                                <span>Call</span>
                              </a>
                              <a
                                href={`mailto:${client.email}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenContactMenu(null);
                                }}
                                className="flex items-center gap-2 px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-colors"
                              >
                                <Mail size={14} />
                                <span>Email</span>
                              </a>
                              <a
                                href={`sms:${client.phone}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenContactMenu(null);
                                }}
                                className="flex items-center gap-2 px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-colors"
                              >
                                <MessageSquare size={14} />
                                <span>Text</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sankey Flow Diagram - Show to the right when toggle is on */}
            {showSankey && (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 rounded-lg p-6 shadow-sm sticky top-[140px] h-[calc(100vh-10rem)]">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {language === 'es' ? 'Flujo de Procesamiento' : 'Processing Flow'}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {language === 'es' ? 'Visualización del flujo de trabajo' : 'Workflow visualization'}
                    </p>
                  </div>

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleZoomOut}
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded text-sm font-medium transition-colors"
                      title="Zoom Out"
                    >
                      −
                    </button>
                    <span className="text-xs text-gray-600 dark:text-gray-400 min-w-[3rem] text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={handleZoomIn}
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded text-sm font-medium transition-colors"
                      title="Zoom In"
                    >
                      +
                    </button>
                    <button
                      onClick={handleResetView}
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded text-xs font-medium transition-colors ml-2"
                      title="Reset View"
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="relative w-full bg-gray-50 dark:bg-gray-900 rounded border border-gray-200" style={{ paddingBottom: '100%' }}>
                  <svg
                    className={`absolute inset-0 w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                    viewBox="0 0 800 800"
                    preserveAspectRatio="xMidYMid meet"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onWheel={handleWheel}
                  >
                    <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                      {sankeyData.links.map((link, idx) => {
                        const sourceNode = sankeyData.nodes.find(n => n.id === link.source)!;
                        const targetNode = sankeyData.nodes.find(n => n.id === link.target)!;
                        
                        const sourceX = sourceNode.x + 120;
                        const sourceY = sourceNode.y + sourceNode.height / 2;
                        const targetX = targetNode.x;
                        const targetY = targetNode.y + targetNode.height / 2;
                        
                        const flowHeight = (link.value / totalVolume) * 200;
                        
                        return (
                          <path
                            key={idx}
                            d={generateSankeyPath(
                              sourceX,
                              sourceY - flowHeight / 2,
                              flowHeight,
                              targetX,
                              targetY - flowHeight / 2,
                              flowHeight
                            )}
                            fill={link.color}
                            fillOpacity="0.3"
                            stroke="none"
                            className="transition-all duration-300 hover:fill-opacity-50"
                          />
                        );
                      })}
                      
                      {sankeyData.nodes.map((node) => (
                        <g key={node.id}>
                          <rect
                            x={node.x}
                            y={node.y}
                            width={120}
                            height={node.height}
                            fill={node.color}
                            rx={4}
                            className="cursor-pointer transition-all duration-200 hover:opacity-80"
                            onClick={() => {
                              if (node.id === 'intake') {
                                setFilterState('all');
                              } else if (node.id === 'processing' || node.id === 'ready' || node.id === 'exception' || node.id === 'reconciliation' || node.id === 'completed') {
                                setFilterState(node.id as RoutingState);
                              }
                            }}
                          />
                          <text
                            x={node.x + 60}
                            y={node.y + node.height / 2 - 10}
                            textAnchor="middle"
                            className="fill-white text-xs font-semibold pointer-events-none"
                          >
                            {node.label}
                          </text>
                          <text
                            x={node.x + 60}
                            y={node.y + node.height / 2 + 6}
                            textAnchor="middle"
                            className="fill-white/90 text-[10px] pointer-events-none"
                          >
                            {formatCurrency(node.value)}
                          </text>
                          <text
                            x={node.x + 60}
                            y={node.y + node.height / 2 + 18}
                            textAnchor="middle"
                            className="fill-white/80 text-[9px] pointer-events-none"
                          >
                            {sankeyData.stateVolumes.find(s => s.state === node.id)?.count || 0} clients
                          </text>
                        </g>
                      ))}
                    </g>
                  </svg>
                </div>
              </div>
            )}

            {/* Selected Client Detail */}
            {selectedClient && (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 rounded-lg p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{selectedClient.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Client Details</p>
                  </div>
                  <button
                    onClick={() => setSelectedClient(null)}
                    className="text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors"
                  >
                    <span className="text-xl">×</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Invoice Volume</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {formatCurrency(selectedClient.invoiceVolume)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Routing State</div>
                    <Badge variant={selectedClient.routingState === 'ready' ? 'success' : 
                                   selectedClient.routingState === 'processing' ? 'warning' :
                                   selectedClient.routingState === 'exception' ? 'error' : 'primary'}>
                      {getStateLabel(selectedClient.routingState, language)}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Last Updated</div>
                    <div className="text-sm text-gray-700">{formatTime(selectedClient.lastUpdated)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Stagnant Time</div>
                    <div className={`text-sm font-medium ${selectedClient.stagnantHours >= 4 ? 'text-amber-600' : 'text-gray-700'}`}>
                      {selectedClient.stagnantHours}h
                    </div>
                  </div>
                </div>
              </div>
            )}
            </div>
        </div>
      </div>
    </div>

    <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(243, 244, 246, 1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(209, 213, 219, 1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 1);
        }
      `}</style>
    </>
  );
};
