import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MessageSquare, Check, AlertCircle, FileText, Upload, X, Send, Plus, Mail, Phone, Bell, ChevronDown, LogOut, User, Search, Download, Eye } from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

interface ConvDocument {
  id: string;
  name: string;
  size: string;
  type: string;
  uploadedAt: Date;
  status: 'approved' | 'pending' | 'exception';
  url?: string;
}

interface Message {
  id: string;
  sender: 'admin' | 'customer';
  content: string;
  timestamp: Date;
  type?: 'document_upload' | 'exception_resolved' | 'message';
  documentName?: string;
  documentUrl?: string;
  agentName?: string;
  agentRole?: 'admin' | 'agent';
  agentInitials?: string;
  agentAvatarColor?: string;
}

interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  customerInitials: string;
  avatarColor: string;
  lastMessage: string;
  timestamp: string;
  status: 'new' | 'needs_reply' | 'resolved' | 'document_uploaded';
  unreadCount?: number;
  messages: Message[];
  documents: ConvDocument[];
  lastAgentName?: string;
  lastAgentRole?: 'admin' | 'agent';
}

const mockConversations: Conversation[] = [
  {
    id: 'conv-q2',
    customerId: 'client-juan',
    customerName: 'Juan Perez',
    customerInitials: 'JP',
    avatarColor: 'bg-gray-900',
    lastMessage: "Perfect, I'll include it for a 100% VAT deduction.",
    timestamp: 'Jul 5',
    status: 'needs_reply',
    unreadCount: 1,
    lastAgentName: 'María',
    lastAgentRole: 'agent',
    documents: [
      { id: 'q-d1', name: 'Facturas_Q2.zip', size: '18.4 MB', type: 'ZIP', uploadedAt: new Date(2026, 6, 3, 11, 18), status: 'approved' },
      { id: 'q-d2', name: 'Factura-Pirelli-Abril.pdf', size: '32 KB', type: 'PDF', uploadedAt: new Date(2026, 6, 5, 10, 15), status: 'pending' },
    ],
    messages: [
      // ── Phase 1: Kick-off (Jul 1) ─────────────────────────────────────────────
      {
        id: 'q-1', sender: 'admin',
        content: '👋 Hi Juan! Q2 filing is now open. You can send me your invoices from April to June. Deadline is the 15th.',
        timestamp: new Date(2026, 6, 1, 9, 0),
        agentName: 'Candi · AI', agentRole: 'agent', agentInitials: 'AI', agentAvatarColor: 'bg-candosa-orange',
      },
      {
        id: 'q-2', sender: 'customer',
        content: "Great! I'll send them over shortly.",
        timestamp: new Date(2026, 6, 1, 9, 4),
      },
      // ── Phase 2: Active Submission (Jul 3) ───────────────────────────────────
      {
        id: 'q-3', sender: 'customer', content: '',
        timestamp: new Date(2026, 6, 3, 11, 18),
        type: 'document_upload', documentName: 'Facturas_Q2.zip', documentUrl: '#',
      },
      {
        id: 'q-4', sender: 'admin',
        content: '📦 Got it! Unpacking 25 documents... Running quality checks. Give me a moment ⏱️',
        timestamp: new Date(2026, 6, 3, 11, 19),
        agentName: 'Candi · AI', agentRole: 'agent', agentInitials: 'AI', agentAvatarColor: 'bg-candosa-orange',
      },
      {
        id: 'q-5', sender: 'admin',
        content: 'Done. ✅ 21 docs passed. ⚠️ 3 are blurry and ❌ 1 is corrupted. Can you re-send those?',
        timestamp: new Date(2026, 6, 3, 11, 23),
        agentName: 'Candi · AI', agentRole: 'agent', agentInitials: 'AI', agentAvatarColor: 'bg-candosa-orange',
      },
      // ── Phase 3: Expert Clarification (Jul 5) ────────────────────────────────
      {
        id: 'q-6', sender: 'admin',
        content: 'Juan, I see a €400 repair invoice (Factura-Pirelli-Abril.pdf). Was this for your work vehicle?',
        timestamp: new Date(2026, 6, 5, 10, 15),
        agentName: 'María · Gestora Fiscal', agentRole: 'agent', agentInitials: 'MG', agentAvatarColor: 'bg-gray-900',
      },
      {
        id: 'q-7', sender: 'customer',
        content: 'Yes, new tires for the main truck.',
        timestamp: new Date(2026, 6, 5, 10, 22),
      },
      {
        id: 'q-8', sender: 'admin',
        content: "Perfect, I'll include it for a 100% VAT deduction.",
        timestamp: new Date(2026, 6, 5, 10, 24),
        agentName: 'María · Gestora Fiscal', agentRole: 'agent', agentInitials: 'MG', agentAvatarColor: 'bg-gray-900',
      },
      // ── Phase 4: Filing Complete (Jul 15) ────────────────────────────────────
      {
        id: 'q-9', sender: 'admin',
        content: 'Hi Juan, your Q2 VAT return is ready — you will have to pay 300€. ✅',
        timestamp: new Date(2026, 6, 15, 14, 10),
        agentName: 'María · Gestora Fiscal', agentRole: 'agent', agentInitials: 'MG', agentAvatarColor: 'bg-gray-900',
      },
      {
        id: 'q-10', sender: 'customer',
        content: '👍 OK',
        timestamp: new Date(2026, 6, 15, 14, 18),
      },
      {
        id: 'q-11', sender: 'admin',
        content: 'We will see you next quarter! 👋',
        timestamp: new Date(2026, 6, 15, 14, 19),
        agentName: 'María · Gestora Fiscal', agentRole: 'agent', agentInitials: 'MG', agentAvatarColor: 'bg-gray-900',
      },
    ],
  },
  {
    id: 'conv-1', customerId: 'client-45', customerName: 'Acme Corp', customerInitials: 'AC',
    avatarColor: 'bg-gray-900', lastMessage: 'Looks good, thank you!', timestamp: '2m',
    status: 'document_uploaded', unreadCount: 1, lastAgentName: 'Sarah Johnson', lastAgentRole: 'agent',
    documents: [
      { id: 'd1', name: 'Annual-Accounts-2023.pdf', size: '2.4 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 30 * 60 * 60 * 1000), status: 'exception' },
      { id: 'd2', name: 'Annual-Accounts-2023-Updated.pdf', size: '2.6 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 5 * 60 * 1000), status: 'approved' },
      { id: 'd3', name: 'Q4-VAT-Return.pdf', size: '1.1 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), status: 'approved' },
    ],
    messages: [
      { id: 'msg-1a', sender: 'admin', content: `Hi! Just a heads-up - we've started processing your Q4 tax return. Everything looks good so far.`, timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000), agentName: 'Sarah Johnson', agentRole: 'agent', agentInitials: 'SJ', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-1b', sender: 'customer', content: 'Great, thanks for the update. How long does the review usually take?', timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000) },
      { id: 'msg-1c', sender: 'admin', content: `Typically 3-5 business days once all documents are in. We'll notify you as soon as it's done.`, timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), agentName: 'Sarah Johnson', agentRole: 'agent', agentInitials: 'SJ', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-1d', sender: 'customer', content: 'One thing - I noticed the Annual Accounts I uploaded earlier might have been blurry. Should I re-upload?', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) },
      { id: 'msg-1e', sender: 'admin', content: 'Yes, we noticed that too. Could you please upload a clearer scan? The signature area especially is hard to read.', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), agentName: 'Sarah Johnson', agentRole: 'agent', agentInitials: 'SJ', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-1f', sender: 'customer', content: 'On it - give me a few minutes.', timestamp: new Date(Date.now() - 10 * 60 * 1000) },
      { id: 'msg-1g', sender: 'customer', content: '', timestamp: new Date(Date.now() - 5 * 60 * 1000), type: 'document_upload', documentName: 'Annual-Accounts-2023-Updated.pdf', documentUrl: '#' },
      { id: 'msg-1h', sender: 'customer', content: 'Looks good, thank you!', timestamp: new Date(Date.now() - 2 * 60 * 1000) },
    ],
  },
  {
    id: 'conv-2', customerId: 'client-78', customerName: 'TechStart Ltd', customerInitials: 'TS',
    avatarColor: 'bg-gray-900', lastMessage: 'Just uploaded it now.', timestamp: '15m',
    status: 'new', unreadCount: 1, lastAgentName: 'Michael Chen', lastAgentRole: 'admin',
    documents: [
      { id: 'd4', name: 'Invoice-2847-Q4.pdf', size: '0.8 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 15 * 60 * 1000), status: 'pending' },
      { id: 'd5', name: 'Bank-Statement-Q4.pdf', size: '3.2 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), status: 'approved' },
    ],
    messages: [
      { id: 'msg-2a', sender: 'admin', content: `Hello! We're preparing your annual compliance filing. Could you confirm your registered address is still Calle Alcalá 42, Madrid?`, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), agentName: 'Michael Chen', agentRole: 'admin', agentInitials: 'MC', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-2b', sender: 'customer', content: `Yes, that's correct. We haven't moved.`, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000) },
      { id: 'msg-2c', sender: 'admin', content: 'Perfect. We also need your Q4 bank statements to reconcile the accounts. Can you upload those?', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000), agentName: 'Michael Chen', agentRole: 'admin', agentInitials: 'MC', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-2d', sender: 'customer', content: `I'll get those from the bank tomorrow. Is there a deadline?`, timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000) },
      { id: 'msg-2e', sender: 'admin', content: 'Ideally by end of this week - the filing deadline is March 31st so we want to leave time for review.', timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000), agentName: 'Michael Chen', agentRole: 'admin', agentInitials: 'MC', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-2f', sender: 'admin', content: `Also - we're missing Invoice #2847 for Q4. Could you upload that too when you have a chance?`, timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), agentName: 'Michael Chen', agentRole: 'admin', agentInitials: 'MC', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-2g', sender: 'customer', content: 'Sorry for the delay - had a busy morning. Just uploaded it now.', timestamp: new Date(Date.now() - 15 * 60 * 1000) },
      { id: 'msg-2h', sender: 'customer', content: '', timestamp: new Date(Date.now() - 15 * 60 * 1000), type: 'document_upload', documentName: 'Invoice-2847-Q4.pdf', documentUrl: '#' },
    ],
  },
  {
    id: 'conv-3', customerId: 'client-23', customerName: 'Global Finance', customerInitials: 'GF',
    avatarColor: 'bg-gray-900', lastMessage: 'Everything looks complete now ✓', timestamp: '1h',
    status: 'resolved', lastAgentName: 'David Martinez', lastAgentRole: 'admin',
    documents: [
      { id: 'd6', name: 'CT600-2023-v1.pdf', size: '1.8 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 8 * 60 * 60 * 1000), status: 'exception' },
      { id: 'd7', name: 'CT600-2023-complete.pdf', size: '2.2 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), status: 'approved' },
      { id: 'd8', name: 'Profit-Loss-Q4.xlsx', size: '0.4 MB', type: 'XLSX', uploadedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), status: 'approved' },
      { id: 'd9', name: 'Balance-Sheet-2023.pdf', size: '1.2 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), status: 'approved' },
    ],
    messages: [
      { id: 'msg-3a', sender: 'admin', content: `Hi Global Finance! We've started your CT600 filing. There are a few items we need to flag.`, timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), agentName: 'David Martinez', agentRole: 'admin', agentInitials: 'DM', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-3b', sender: 'customer', content: 'Of course, go ahead.', timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000) },
      { id: 'msg-3c', sender: 'admin', content: 'CT600 pages 2-4 are missing from the document you uploaded. The file seems to have been cut off.', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), agentName: 'David Martinez', agentRole: 'admin', agentInitials: 'DM', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-3d', sender: 'customer', content: 'Oh no, sorry about that. I must have only exported the first page. Let me get the full version.', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000) },
      { id: 'msg-3e', sender: 'admin', content: 'No worries - happens often with PDF exports. Just make sure pages 2-4 include the profit & loss breakdown.', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), agentName: 'David Martinez', agentRole: 'admin', agentInitials: 'DM', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-3f', sender: 'customer', content: `Got it. I've re-exported the full CT600 and uploaded all three missing pages.`, timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
      { id: 'msg-3g', sender: 'customer', content: '', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), type: 'exception_resolved' },
      { id: 'msg-3h', sender: 'admin', content: 'Confirmed - all three pages received. Your filing is now complete and will be submitted by end of day.', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), agentName: 'David Martinez', agentRole: 'admin', agentInitials: 'DM', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-3i', sender: 'customer', content: 'Everything looks complete now ✓', timestamp: new Date(Date.now() - 55 * 60 * 1000) },
    ],
  },
  {
    id: 'conv-4', customerId: 'client-156', customerName: 'Metro Solutions', customerInitials: 'MS',
    avatarColor: 'bg-gray-900', lastMessage: 'Which invoice are you referring to?', timestamp: '2h',
    status: 'needs_reply', unreadCount: 1, lastAgentName: 'Sarah Johnson', lastAgentRole: 'agent',
    documents: [
      { id: 'd10', name: 'Invoice-Mar-partial.pdf', size: '0.6 MB', type: 'PDF', uploadedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), status: 'exception' },
    ],
    messages: [
      { id: 'msg-4a', sender: 'admin', content: `Hi Metro Solutions! We're reviewing last quarter's documents and have a couple of questions.`, timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), agentName: 'Sarah Johnson', agentRole: 'agent', agentInitials: 'SJ', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-4b', sender: 'customer', content: 'Sure, what do you need?', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000) },
      { id: 'msg-4c', sender: 'admin', content: `The invoice you uploaded on the 14th appears to be missing pages - it's only 1 page but the total suggests there should be more.`, timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), agentName: 'Sarah Johnson', agentRole: 'agent', agentInitials: 'SJ', agentAvatarColor: 'bg-gray-900' },
      { id: 'msg-4d', sender: 'customer', content: 'Which invoice are you referring to? I uploaded several documents that day.', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    ],
  },
];

export const Messages: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const location = useLocation();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(
    mockConversations.find(c => c.id === 'conv-q2') ?? mockConversations[0]
  );
  const [messageInput, setMessageInput] = useState('');
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);
  const [composeMethod, setComposeMethod] = useState<'email' | 'text'>('email');
  const [composeMessage, setComposeMessage] = useState('');
  const [composeCustomer, setComposeCustomer] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [conversationSearchQuery, setConversationSearchQuery] = useState('');
  // 0=first 6 | 1=customer typing | 2=q-7+admin typing | 3=q-8 | 4=admin typing | 5=q-9+customer typing | 6=q-10+admin typing | 7=all
  const [animPhase, setAnimPhase] = useState(0);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const allCustomers = ['Acme Corp', 'TechStart Ltd', 'Global Finance', 'Metro Solutions', 'Prime Industries', 'Vista Enterprises'];
  const filteredCustomers = allCustomers.filter(c => c.toLowerCase().includes(composeCustomer.toLowerCase())).slice(0, 5);
  const filteredConversations = mockConversations.filter(c =>
    c.customerName.toLowerCase().includes(conversationSearchQuery.toLowerCase()) ||
    c.lastMessage.toLowerCase().includes(conversationSearchQuery.toLowerCase())
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, [selectedConversation]);

  useEffect(() => {
    if (selectedConversation?.id !== 'conv-q2') return;
    setAnimPhase(0);
    const scroll = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const t1 = setTimeout(() => { setAnimPhase(1); setTimeout(scroll, 50); }, 1200);
    const t2 = setTimeout(() => { setAnimPhase(2); setTimeout(scroll, 50); }, 2900);
    const t3 = setTimeout(() => { setAnimPhase(3); setTimeout(scroll, 50); }, 4700);
    const t4 = setTimeout(() => { setAnimPhase(4); setTimeout(scroll, 50); }, 6300);
    const t5 = setTimeout(() => { setAnimPhase(5); setTimeout(scroll, 50); }, 8200);
    const t6 = setTimeout(() => { setAnimPhase(6); setTimeout(scroll, 50); }, 9400);
    const t7 = setTimeout(() => { setAnimPhase(7); setTimeout(scroll, 50); }, 11000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearTimeout(t5); clearTimeout(t6); clearTimeout(t7); };
  }, [selectedConversation?.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) setIsUserMenuOpen(false);
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) setIsNotificationsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const state = location.state as any;
    if (state?.composeNew) {
      setComposeCustomer(state.customer || '');
      setComposeMessage(state.prefilledMessage || '');
      setIsComposeModalOpen(true);
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new': return <span className="px-1.5 py-0.5 bg-candosa-orange/15 text-candosa-orange text-[10px] rounded font-semibold">New</span>;
      case 'needs_reply': return <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] rounded font-semibold">Needs reply</span>;
      case 'resolved': return <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] rounded font-semibold">Resolved</span>;
      case 'document_uploaded': return <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] rounded font-semibold">Doc uploaded</span>;
      default: return null;
    }
  };

  const getDocStatusDot = (status: ConvDocument['status']) => {
    if (status === 'approved') return 'bg-gray-900 dark:bg-gray-300';
    if (status === 'exception') return 'bg-candosa-orange';
    return 'bg-gray-400';
  };

  const getDocStatusLabel = (status: ConvDocument['status']) => {
    if (status === 'approved') return { text: language === 'es' ? 'Aprobado' : 'Approved', cls: 'text-gray-700 dark:text-gray-300' };
    if (status === 'exception') return { text: language === 'es' ? 'Excepción' : 'Exception', cls: 'text-candosa-orange' };
    return { text: language === 'es' ? 'Pendiente' : 'Pending', cls: 'text-gray-500 dark:text-gray-400' };
  };

  const formatFullDateTime = (date: Date) => {
    const now = new Date();
    const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    if (date.toDateString() === now.toDateString()) return timeStr;
    return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${timeStr}`;
  };

  const formatDocDate = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return;
    setMessageInput('');
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-950 overflow-hidden">

      {/* Header */}
      <header className="flex-shrink-0 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black z-50">
        <div className="px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-7" />
            </button>
            <div className="h-5 w-px bg-gray-200 dark:bg-gray-700" />
            <button onClick={() => navigate('/dashboard')} className="text-sm font-medium text-gray-500 dark:text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 transition-colors">
              {language === 'es' ? 'Inicio' : 'Dashboard'}
            </button>
            <span className="text-gray-300 dark:text-gray-700">/</span>
            <h1 className="text-sm font-semibold text-gray-900 dark:text-white">{language === 'es' ? 'Mensajes' : 'Messages'}</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative" ref={notificationsRef}>
              <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <Bell size={17} className="text-gray-500 dark:text-gray-400" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-candosa-orange rounded-full" />
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-50 max-h-96 overflow-y-auto">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{language === 'es' ? 'Notificaciones' : 'Notifications'}</h3>
                  </div>
                  {[
                    { icon: <Check size={13} className="text-gray-900 dark:text-gray-100" />, iconBg: 'bg-gray-100 dark:bg-gray-800', title: 'Acme Corp uploaded documents', sub: 'Replaced blurry Annual Accounts', time: '2m ago' },
                    { icon: <MessageSquare size={13} className="text-candosa-orange" />, iconBg: 'bg-candosa-orange/10', title: 'TechStart Ltd sent a message', sub: '"I\'ve uploaded the missing invoice..."', time: '15m ago' },
                    { icon: <Check size={13} className="text-gray-900 dark:text-gray-100" />, iconBg: 'bg-gray-100 dark:bg-gray-800', title: 'Global Finance resolved 3 exceptions', sub: 'Uploaded CT600 pages 2-4', time: '1h ago' },
                  ].map((n, i) => (
                    <button key={i} className="w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left flex items-start gap-3">
                      <div className={`w-6 h-6 rounded-full ${n.iconBg} flex items-center justify-center flex-shrink-0`}>{n.icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{n.sub}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-600 mt-0.5">{n.time}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ThemeToggle />

            <div className="flex items-center gap-1 text-sm">
              <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded transition-colors font-medium ${language === 'en' ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600 hover:text-gray-700 dark:hover:text-gray-300'}`}>EN</button>
              <span className="text-gray-300 dark:text-gray-700">|</span>
              <button onClick={() => setLanguage('es')} className={`px-2 py-1 rounded transition-colors font-medium ${language === 'es' ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600 hover:text-gray-700 dark:hover:text-gray-300'}`}>ES</button>
            </div>

            <div className="relative" ref={userMenuRef}>
              <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div className="w-7 h-7 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-xs">SJ</div>
                <ChevronDown size={13} className={`text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Sarah Jacome</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">sarah.jacome@candosa.com</p>
                  </div>
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"><User size={13} /> Profile</button>
                  <div className="border-t border-gray-100 dark:border-gray-700 my-1" />
                  <button className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-gray-800 flex items-center gap-2"><LogOut size={13} /> Sign Out</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">

        {/* ── Left panel: conversation list ── */}
        <div className="flex-shrink-0 flex flex-col border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950" style={{ width: '270px' }}>
          <div className="flex-shrink-0 px-4 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{language === 'es' ? 'Conversaciones' : 'Conversations'}</h2>
              <button
                onClick={() => setIsComposeModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                <Plus size={12} />
                {language === 'es' ? 'Nuevo' : 'New'}
              </button>
            </div>
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-600" />
              <input
                type="text"
                placeholder={language === 'es' ? 'Buscar...' : 'Search...'}
                value={conversationSearchQuery}
                onChange={(e) => setConversationSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-candosa-orange/50 focus:border-candosa-orange/50"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredConversations.map((conversation) => {
              const isActive = selectedConversation?.id === conversation.id;
              return (
                <button
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`w-full px-4 py-3 text-left border-b border-gray-100 dark:border-gray-800/50 transition-colors ${
                    isActive
                      ? 'bg-candosa-orange/10 border-l-2 border-l-candosa-orange dark:bg-candosa-orange/10'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-900'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full ${conversation.avatarColor} flex items-center justify-center text-white font-semibold text-xs flex-shrink-0`}>
                      {conversation.customerInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className={`text-sm truncate ${conversation.unreadCount ? 'font-semibold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                          {conversation.customerName}
                        </span>
                        <span className="text-[10px] text-gray-400 dark:text-gray-600 flex-shrink-0">{conversation.timestamp}</span>
                      </div>
                      <p className={`text-xs truncate mb-1.5 ${conversation.unreadCount ? 'text-gray-700 dark:text-gray-300 font-medium' : 'text-gray-500 dark:text-gray-500'}`}>
                        {conversation.lastMessage}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {getStatusBadge(conversation.status)}
                        {conversation.unreadCount && (
                          <span className="w-4 h-4 rounded-full bg-candosa-orange text-white text-[10px] font-bold flex items-center justify-center">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Middle panel: chat ── */}
        {selectedConversation ? (
          <div className="flex-1 flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-950">

            {/* Conversation header */}
            <div className="flex-shrink-0 px-5 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full ${selectedConversation.avatarColor} flex items-center justify-center text-white font-semibold text-xs`}>
                  {selectedConversation.customerInitials}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{selectedConversation.customerName}</h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500">ID: {selectedConversation.customerId}</p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/customer/${selectedConversation.customerId}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-candosa-orange/10 hover:bg-candosa-orange/20 text-candosa-orange rounded-lg text-xs font-semibold transition-colors border border-candosa-orange/20"
              >
                <FileText size={12} />
                {language === 'es' ? 'Ver cliente' : 'View Customer'}
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {(selectedConversation.id === 'conv-q2'
                ? selectedConversation.messages.filter((_, i, arr) => {
                    const len = arr.length;
                    if (i < len - 5) return true;
                    if (i === len - 5) return animPhase >= 2; // q-7
                    if (i === len - 4) return animPhase >= 3; // q-8
                    if (i === len - 3) return animPhase >= 5; // q-9
                    if (i === len - 2) return animPhase >= 6; // q-10
                    if (i === len - 1) return animPhase >= 7; // q-11
                    return false;
                  })
                : selectedConversation.messages
              ).map((message) => (
                <div key={message.id} className={`flex ${message.sender === 'admin' ? 'justify-end' : 'justify-start'} animate-[fadeSlideIn_0.3s_ease_both]`}>
                  {message.sender === 'customer' && (
                    <div className={`w-7 h-7 rounded-full ${selectedConversation.avatarColor} flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 mr-2 mt-0.5`}>
                      {selectedConversation.customerInitials}
                    </div>
                  )}

                  <div className="max-w-[65%]">
                    {message.type === 'document_upload' ? (
                      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 shadow-sm">
                        <div className="flex items-start gap-2">
                          <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                            <Upload size={13} className="text-gray-600 dark:text-gray-300" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-0.5">
                              {language === 'es' ? 'Documento subido' : 'Document uploaded'}
                            </p>
                            <p className="text-sm text-candosa-orange cursor-pointer hover:underline">{message.documentName}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{formatFullDateTime(message.timestamp)}</p>
                          </div>
                        </div>
                      </div>
                    ) : message.type === 'exception_resolved' ? (
                      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                            <Check size={13} className="text-gray-600 dark:text-gray-300" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                              {language === 'es' ? '3 excepciones resueltas' : '3 Exceptions Resolved'}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{formatFullDateTime(message.timestamp)}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        {message.sender === 'admin' && message.agentName && (
                          <p className="text-[10px] text-gray-400 dark:text-gray-600 mb-1 text-right">{message.agentName}</p>
                        )}
                        <div className={`rounded-2xl px-4 py-2.5 shadow-sm ${
                          message.sender === 'admin'
                            ? 'bg-candosa-orange text-white rounded-tr-sm'
                            : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-100 dark:border-gray-700 rounded-tl-sm'
                        }`}>
                          <p className="text-sm leading-relaxed">{message.content}</p>
                        </div>
                        <p className={`text-[10px] mt-1 px-1 text-gray-400 dark:text-gray-600 ${message.sender === 'admin' ? 'text-right' : ''}`}>
                          {formatFullDateTime(message.timestamp)}
                        </p>
                      </div>
                    )}
                  </div>

                  {message.sender === 'admin' && message.agentInitials && (
                    <div className={`w-7 h-7 rounded-full ${message.agentAvatarColor} flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 ml-2 mt-0.5`}>
                      {message.agentInitials}
                    </div>
                  )}
                </div>
              ))}

              {/* Animated typing indicators for conv-q2 */}
              {selectedConversation.id === 'conv-q2' && animPhase === 1 && (
                <div className="flex justify-start animate-[fadeSlideIn_0.25s_ease_both]">
                  <div className={`w-7 h-7 rounded-full ${selectedConversation.avatarColor} flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 mr-2 mt-0.5`}>
                    {selectedConversation.customerInitials}
                  </div>
                  <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce" style={{ animationDelay: `${i * 160}ms` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {selectedConversation.id === 'conv-q2' && animPhase === 2 && (
                <div className="flex justify-end animate-[fadeSlideIn_0.25s_ease_both]">
                  <div className="bg-candosa-orange rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: `${i * 160}ms` }} />
                      ))}
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 ml-2 mt-0.5">
                    MG
                  </div>
                </div>
              )}

              {/* Phase 4: admin typing "VAT ready" */}
              {selectedConversation.id === 'conv-q2' && animPhase === 4 && (
                <div className="flex justify-end animate-[fadeSlideIn_0.25s_ease_both]">
                  <div className="bg-candosa-orange rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: `${i * 160}ms` }} />
                      ))}
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 ml-2 mt-0.5">
                    MG
                  </div>
                </div>
              )}

              {/* Phase 5: customer typing "👍" */}
              {selectedConversation.id === 'conv-q2' && animPhase === 5 && (
                <div className="flex justify-start animate-[fadeSlideIn_0.25s_ease_both]">
                  <div className={`w-7 h-7 rounded-full ${selectedConversation.avatarColor} flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 mr-2 mt-0.5`}>
                    {selectedConversation.customerInitials}
                  </div>
                  <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce" style={{ animationDelay: `${i * 160}ms` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Phase 6: admin typing "see you next quarter" */}
              {selectedConversation.id === 'conv-q2' && animPhase === 6 && (
                <div className="flex justify-end animate-[fadeSlideIn_0.25s_ease_both]">
                  <div className="bg-candosa-orange rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: `${i * 160}ms` }} />
                      ))}
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 ml-2 mt-0.5">
                    MG
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 px-5 py-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <div className="flex items-end gap-2">
                <button className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                  <Upload size={17} />
                </button>
                <div className="flex-1">
                  <textarea
                    ref={textareaRef}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder={language === 'es' ? 'Escribe un mensaje...' : 'Type a message...'}
                    className="w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-800 border border-transparent dark:border-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 rounded-2xl resize-none focus:outline-none focus:ring-1 focus:ring-candosa-orange/50 text-sm leading-relaxed"
                    rows={1}
                    style={{ minHeight: '40px', maxHeight: '120px' }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
                    }}
                    onInput={(e) => {
                      const t = e.target as HTMLTextAreaElement;
                      t.style.height = 'auto';
                      t.style.height = Math.min(t.scrollHeight, 120) + 'px';
                    }}
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className="flex-shrink-0 w-9 h-9 bg-candosa-orange hover:bg-candosa-orange/90 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-full transition-colors flex items-center justify-center"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-950">
            <div className="text-center text-gray-400 dark:text-gray-700">
              <MessageSquare size={36} className="mx-auto mb-3" />
              <p className="text-sm">{language === 'es' ? 'Selecciona una conversación' : 'Select a conversation'}</p>
            </div>
          </div>
        )}

        {/* ── Right panel: documents ── */}
        {selectedConversation && (
          <div className="flex-shrink-0 flex flex-col border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900" style={{ width: '240px' }}>
            <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {language === 'es' ? 'Documentos' : 'Documents'}
                </h3>
                <span className="text-xs text-gray-400 dark:text-gray-600 font-medium">{selectedConversation.documents.length}</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {selectedConversation.documents.length === 0 ? (
                <div className="text-center py-8">
                  <FileText size={24} className="mx-auto text-gray-300 dark:text-gray-700 mb-2" />
                  <p className="text-xs text-gray-400 dark:text-gray-600">{language === 'es' ? 'Sin documentos' : 'No documents'}</p>
                </div>
              ) : (
                selectedConversation.documents.map((doc) => {
                  const statusLabel = getDocStatusLabel(doc.status);
                  return (
                    <div
                      key={doc.id}
                      className="group bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 border border-gray-200 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 rounded-lg p-3 transition-all cursor-pointer"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                          <FileText size={13} className="text-gray-500 dark:text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate leading-tight">{doc.name}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${getDocStatusDot(doc.status)}`} />
                            <span className={`text-[10px] font-medium ${statusLabel.cls}`}>{statusLabel.text}</span>
                          </div>
                          <p className="text-[10px] text-gray-400 dark:text-gray-600 mt-1">{doc.size} · {formatDocDate(doc.uploadedAt)}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="flex-1 flex items-center justify-center gap-1 py-1 text-[10px] text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors">
                          <Eye size={10} /> {language === 'es' ? 'Ver' : 'View'}
                        </button>
                        <button className="flex-1 flex items-center justify-center gap-1 py-1 text-[10px] text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors">
                          <Download size={10} /> {language === 'es' ? 'Descargar' : 'Download'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex-shrink-0 p-3 border-t border-gray-200 dark:border-gray-800">
              <button className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-candosa-orange hover:bg-candosa-orange/10 border border-candosa-orange/30 hover:border-candosa-orange/50 rounded-lg transition-colors">
                <Upload size={12} />
                {language === 'es' ? 'Subir documento' : 'Upload document'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Compose Modal */}
      {isComposeModalOpen && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">{language === 'es' ? 'Nuevo Mensaje' : 'New Message'}</h3>
              <button onClick={() => { setIsComposeModalOpen(false); setComposeMessage(''); setComposeCustomer(''); }} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <X size={15} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="relative">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">{language === 'es' ? 'Cliente' : 'Customer'}</label>
                <input
                  type="text"
                  value={composeCustomer}
                  onChange={(e) => { setComposeCustomer(e.target.value); setShowCustomerDropdown(true); }}
                  onFocus={() => setShowCustomerDropdown(true)}
                  placeholder={language === 'es' ? 'Buscar cliente...' : 'Search customer...'}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-candosa-orange/50 focus:border-candosa-orange/50"
                />
                {showCustomerDropdown && composeCustomer && filteredCustomers.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden">
                    {filteredCustomers.map((c, i) => (
                      <button key={i} type="button" onClick={() => { setComposeCustomer(c); setShowCustomerDropdown(false); }} className="w-full px-3 py-2 text-left text-sm text-gray-900 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">{c}</button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">{language === 'es' ? 'Método' : 'Send via'}</label>
                <div className="flex gap-2">
                  {(['email', 'text'] as const).map((m) => (
                    <button key={m} onClick={() => setComposeMethod(m)} className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border transition-colors text-sm font-medium ${
                      composeMethod === m ? 'border-candosa-orange bg-candosa-orange/10 text-candosa-orange' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}>
                      {m === 'email' ? <Mail size={15} /> : <Phone size={15} />}
                      {m === 'email' ? 'Email' : 'SMS'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">{language === 'es' ? 'Mensaje' : 'Message'}</label>
                <textarea
                  value={composeMessage}
                  onChange={(e) => setComposeMessage(e.target.value)}
                  placeholder={language === 'es' ? 'Escribe tu mensaje...' : 'Type your message...'}
                  rows={5}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-candosa-orange/50 focus:border-candosa-orange/50 resize-none"
                />
              </div>

              <div className="flex items-start gap-2 px-3 py-2.5 bg-candosa-orange/10 dark:bg-candosa-orange/10 border border-candosa-orange/20 rounded-lg">
                <AlertCircle size={13} className="text-candosa-orange mt-0.5 flex-shrink-0" />
                <p className="text-xs text-candosa-orange/90 dark:text-candosa-orange/80">
                  {language === 'es' ? 'El mensaje se enviará al cliente y aparecerá en esta conversación.' : 'Message will be sent to the customer and appear in this conversation.'}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 flex gap-3">
              <button onClick={() => { setIsComposeModalOpen(false); setComposeMessage(''); setComposeCustomer(''); }} className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-400 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                {language === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                onClick={() => { setIsComposeModalOpen(false); setComposeMessage(''); setComposeCustomer(''); }}
                disabled={!composeMessage.trim() || !composeCustomer.trim()}
                className="flex-1 px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <Send size={13} />
                {language === 'es' ? 'Enviar' : 'Send'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
