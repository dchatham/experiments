import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare, Mail, Bell, Plus, Pencil, Trash2, Download,
  X, ArrowLeft, ArrowRight, Filter, Users, Mic, Clock, Zap, ChevronDown,
  Smartphone, Search, Tag as TagIcon, Home, ClipboardCheck, Briefcase, Settings,
} from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ── Types ────────────────────────────────────────────────────────────────────

type Stage = string;
type Audience = 'Client' | 'Gestor';
type Channel = 'WhatsApp' | 'Email' | 'In-app';
type Tag = 'Client data input' | 'Document Mgmt' | 'Migration';
type Lang = 'en' | 'es';

interface Notification {
  id: string;
  stage: Stage;
  audience: Audience;
  channel: Channel;
  trigger: string;
  title: string;
  content: string;
  timing: string;
  tags: Tag[];
  lastEditedAt: string;
}

// ── Translations ─────────────────────────────────────────────────────────────

const t = {
  en: {
    pageTitle: 'Notification Journey Map',
    pageTitleShort: 'Notification Map',
    subtitle: 'Visualize and manage all communications across lifecycle stages',
    search: 'Search notifications...',
    platformSearch: 'Ask, search, or take action',
    allAudiences: 'All Audiences',
    allChannels: 'All Channels',
    allTags: 'All Tags',
    tags: 'Tags',
    addNotification: 'Add Notification',
    exportJson: 'JSON',
    noResults: 'No notifications match your filters.',
    noResultsSub: 'Try adjusting your filters or add a new notification.',
    stage: 'Stage',
    audience: 'Audience',
    channel: 'Channel',
    trigger: 'Trigger',
    title: 'Title',
    content: 'Content',
    timing: 'Timing',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    editNotification: 'Edit Notification',
    newNotification: 'New Notification',
    deleteConfirm: 'Are you sure you want to delete this notification?',
    deleteConfirmSub: 'This action cannot be undone.',
    immediate: 'Immediate',
    realTime: 'Real-time',
    scheduled: 'Scheduled',
    back: 'Back',
    notifications: 'notifications',
    client: 'Client',
    gestor: 'Admin',
    total: 'Total',
    version: 'Version',
    lastEdited: 'Edited',
    newNotificationSub: 'Add the context around it',
    editNotificationSub: 'Update the notification details',
    manageSections: 'Manage Sections',
    manageSectionsSub: 'Add or remove lifecycle stages',
    addSection: '+ Add Section',
    newSectionPlaceholder: 'Section name...',
    addSectionBtn: 'Add',
    deleteSectionConfirm: 'Delete section?',
    deleteSectionSub: (name: string, count: number) =>
      `"${name}" contains ${count} notification${count !== 1 ? 's' : ''}. They will be hidden from the board.`,
    deleteSectionBtn: 'Delete section',
    noSections: 'No sections yet.',
    nav: { home: 'Home', tasks: 'Tasks', clients: 'Clients', employees: 'Employees', notificationMap: 'Notification Map' },
    stages: {
      Marketing: 'Marketing',
      Onboarding: 'Onboarding',
      Administrative: 'Administrative',
      'Tax Workflows': 'Tax Workflows',
      Offboarding: 'Offboarding',
    },
    tagLabels: {
      'Client data input': 'Client data input',
      'Document Mgmt': 'Document Mgmt',
      Migration: 'Migration',
    },
  },
  es: {
    pageTitle: 'Mapa de Notificaciones',
    pageTitleShort: 'Mapa de Notificaciones',
    subtitle: 'Visualiza y gestiona todas las comunicaciones del ciclo de vida',
    search: 'Buscar notificaciones...',
    platformSearch: 'Buscar o tomar una acción',
    allAudiences: 'Todas las Audiencias',
    allChannels: 'Todos los Canales',
    allTags: 'Todas las Etiquetas',
    tags: 'Etiquetas',
    addNotification: 'Añadir Notificación',
    exportJson: 'JSON',
    noResults: 'No hay notificaciones que coincidan con tus filtros.',
    noResultsSub: 'Intenta ajustar los filtros o añade una nueva notificación.',
    stage: 'Etapa',
    audience: 'Audiencia',
    channel: 'Canal',
    trigger: 'Disparador',
    title: 'Título',
    content: 'Contenido',
    timing: 'Temporización',
    save: 'Guardar',
    cancel: 'Cancelar',
    delete: 'Eliminar',
    editNotification: 'Editar Notificación',
    newNotification: 'Nueva Notificación',
    deleteConfirm: '¿Estás seguro de que deseas eliminar esta notificación?',
    deleteConfirmSub: 'Esta acción no se puede deshacer.',
    immediate: 'Inmediato',
    realTime: 'Tiempo real',
    scheduled: 'Programado',
    back: 'Volver',
    notifications: 'notificaciones',
    client: 'Cliente',
    gestor: 'Admin',
    total: 'Total',
    version: 'Versión',
    lastEdited: 'Editado',
    newNotificationSub: 'Añade el contexto de la notificación',
    editNotificationSub: 'Actualiza los detalles de la notificación',
    manageSections: 'Gestionar Secciones',
    manageSectionsSub: 'Añade o elimina etapas del ciclo de vida',
    addSection: '+ Añadir Sección',
    newSectionPlaceholder: 'Nombre de la sección...',
    addSectionBtn: 'Añadir',
    deleteSectionConfirm: '¿Eliminar sección?',
    deleteSectionSub: (name: string, count: number) =>
      `"${name}" contiene ${count} notificación${count !== 1 ? 'es' : ''}. Dejarán de aparecer en el tablero.`,
    deleteSectionBtn: 'Eliminar sección',
    noSections: 'Sin secciones aún.',
    nav: { home: 'Inicio', tasks: 'Tareas', clients: 'Clientes', employees: 'Empleados', notificationMap: 'Mapa de Notificaciones' },
    stages: {
      Marketing: 'Marketing',
      Onboarding: 'Incorporación',
      Administrative: 'Administración',
      'Tax Workflows': 'Flujos Fiscales',
      Offboarding: 'Baja',
    },
    tagLabels: {
      'Client data input': 'Datos del cliente',
      'Document Mgmt': 'Gestión documental',
      Migration: 'Migración',
    },
  },
};

// ── Constants ────────────────────────────────────────────────────────────────

const DEFAULT_STAGES: Stage[] = ['Marketing', 'Onboarding', 'Administrative', 'Tax Workflows', 'Offboarding'];
const AUDIENCES: Audience[] = ['Client', 'Gestor'];
const CHANNELS: Channel[] = ['WhatsApp', 'Email', 'In-app'];
const TAGS: Tag[] = ['Client data input', 'Document Mgmt', 'Migration'];

const DEFAULT_STAGE_CFG = { color: 'text-gray-700 dark:text-gray-300', bg: 'bg-gray-50 dark:bg-gray-900/40', border: 'border-gray-200 dark:border-gray-700', headerBg: 'bg-white dark:bg-gray-800', countBg: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300' };
const getStageConfig = (_stage: Stage) => DEFAULT_STAGE_CFG;

const VERSIONS = [
  { id: 'v1', label: 'V1 — Journey Map' },
  { id: 'v2', label: 'V2 — Audience View' },
  { id: 'v3', label: 'V3 — Notification Map' },
] as const;

const CHANNEL_ICON: Record<Channel, React.ReactNode> = {
  WhatsApp: <MessageSquare size={14} />,
  Email:    <Mail size={14} />,
  'In-app': <Smartphone size={14} />,
};

const CHANNEL_ICON_COLOR: Record<Channel, string> = {
  WhatsApp: 'text-emerald-500 dark:text-emerald-400',
  Email:    'text-gray-400 dark:text-gray-500',
  'In-app': 'text-purple-500 dark:text-purple-400',
};

const formatEditedDate = (dateStr: string, lang: Lang) =>
  new Date(dateStr).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { month: 'short', day: 'numeric' });

const SEED_DATA: Notification[] = [
  { id: '1', stage: 'Marketing',       audience: 'Client', channel: 'Email',    trigger: 'Campaign Launched',   title: 'Descubre Candosa',                    content: 'Promotional email introducing the platform and its benefits.',      timing: 'Scheduled',           tags: ['Client data input'],                     lastEditedAt: '2026-02-14' },
  { id: '2', stage: 'Onboarding',      audience: 'Client', channel: 'Email',    trigger: 'Account Created',     title: 'Bienvenido a la Gestoría Digital',    content: 'Welcome email with credentials and first steps.',                   timing: 'Immediate',           tags: ['Client data input', 'Migration'],        lastEditedAt: '2026-02-20' },
  { id: '3', stage: 'Onboarding',      audience: 'Client', channel: 'WhatsApp', trigger: 'Account Created',     title: 'Confirmación de Alta',                content: 'WhatsApp confirmation with onboarding checklist link.',             timing: 'Immediate',           tags: ['Client data input'],                     lastEditedAt: '2026-02-20' },
  { id: '4', stage: 'Administrative',  audience: 'Gestor', channel: 'In-app',   trigger: 'Document Uploaded',   title: 'Nuevo Documento Recibido',            content: 'A client has uploaded a document pending review.',                  timing: 'Real-time',           tags: ['Document Mgmt'],                         lastEditedAt: '2026-03-01' },
  { id: '5', stage: 'Administrative',  audience: 'Client', channel: 'Email',    trigger: 'Document Processed',  title: 'Documento Procesado',                 content: 'Your document has been reviewed and filed successfully.',           timing: '24h',                 tags: ['Document Mgmt'],                         lastEditedAt: '2026-03-01' },
  { id: '6', stage: 'Tax Workflows',   audience: 'Gestor', channel: 'In-app',   trigger: 'Quarter Start',       title: 'Inicio de Campaña Trimestral',        content: 'New quarterly tax campaign has started. Review client list.',       timing: 'Scheduled',           tags: ['Document Mgmt'],                         lastEditedAt: '2026-03-04' },
  { id: '7', stage: 'Tax Workflows',   audience: 'Client', channel: 'WhatsApp', trigger: 'Missing Documents',   title: 'Documentación Pendiente',             content: 'Reminder about missing documents for quarterly filing.',            timing: '48h before deadline', tags: ['Document Mgmt', 'Client data input'],    lastEditedAt: '2026-03-04' },
  { id: '8', stage: 'Offboarding',     audience: 'Client', channel: 'In-app',   trigger: 'Account Closure',     title: 'Cierre de Cuenta',                    content: 'Your account closure has been initiated. Export your data.',        timing: 'Immediate',           tags: ['Migration'],                             lastEditedAt: '2026-02-28' },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

const emptyNotification = (): Omit<Notification, 'id'> => ({
  stage: 'Onboarding',
  audience: 'Client',
  channel: 'Email',
  trigger: '',
  title: '',
  content: '',
  timing: 'Immediate',
  tags: [],
  lastEditedAt: new Date().toISOString().slice(0, 10),
});

let nextId = 100;
const genId = () => String(nextId++);

// ── Component ────────────────────────────────────────────────────────────────

export const NotificationJourneyMap: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [language, setLanguage] = useState<Lang>('es');
  const labels = t[language];

  // Data
  const [notifications, setNotifications] = useState<Notification[]>(SEED_DATA);
  const [stages, setStages] = useState<Stage[]>(DEFAULT_STAGES);

  // Section drawer
  const [sectionDrawerOpen, setSectionDrawerOpen] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [deleteSectionName, setDeleteSectionName] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAudience, setFilterAudience] = useState<Audience | 'all'>('all');
  const [filterChannel, setFilterChannel] = useState<Channel | 'all'>('all');
  const [filterTags, setFilterTags] = useState<Tag[]>([]);
  const [tagsOpen, setTagsOpen] = useState(false);

  // Delete confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Unified drawer (create + edit, all versions)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerNotificationId, setDrawerNotificationId] = useState<string | null>(null);
  const [drawerForm, setDrawerForm] = useState<Omit<Notification, 'id'>>(emptyNotification());

  // Version
  const [currentVersion, setCurrentVersion] = useState<'v1' | 'v2' | 'v3'>('v3');
  const [versionOpen, setVersionOpen] = useState(false);

  // V2/V3 audience tab
  const [v2Tab, setV2Tab] = useState<Audience>('Client');

  // ── Filtered data ────────────────────────────────────────────────────────

  const effectiveAudience: Audience | 'all' =
    currentVersion === 'v2' || currentVersion === 'v3' ? v2Tab : filterAudience;

  const filtered = notifications.filter((n) => {
    if (effectiveAudience !== 'all' && n.audience !== effectiveAudience) return false;
    if (filterChannel !== 'all' && n.channel !== filterChannel) return false;
    if (filterTags.length > 0 && !filterTags.some((tag) => n.tags.includes(tag))) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.trigger.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const groupedByStage = stages.reduce<Record<string, Notification[]>>((acc, stage) => {
    acc[stage] = filtered.filter((n) => n.stage === stage);
    return acc;
  }, {} as Record<Stage, Notification[]>);

  // ── CRUD ─────────────────────────────────────────────────────────────────

  const openDrawerCreate = () => {
    setDrawerNotificationId(null);
    setDrawerForm({ ...emptyNotification(), audience: v2Tab });
    setDrawerOpen(true);
  };

  const openDrawer = (n: Notification) => {
    const { id: _id, ...rest } = n;
    setDrawerNotificationId(n.id);
    setDrawerForm(rest);
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const handleDrawerSave = () => {
    if (!drawerForm.title.trim() || !drawerForm.trigger.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    if (drawerNotificationId) {
      setNotifications((prev) =>
        prev.map((n) => n.id === drawerNotificationId ? { ...drawerForm, id: drawerNotificationId, lastEditedAt: today } : n)
      );
    } else {
      setNotifications((prev) => [...prev, { ...drawerForm, id: genId(), lastEditedAt: today }]);
    }
    setDrawerOpen(false);
  };

  const handleDrawerDelete = () => {
    if (!drawerNotificationId) return;
    setNotifications((prev) => prev.filter((n) => n.id !== drawerNotificationId));
    setDrawerOpen(false);
  };

  const handleDelete = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    setDeleteId(null);
  };

  // ── Section handlers ─────────────────────────────────────────────────────

  const handleAddSection = () => {
    const name = newSectionName.trim();
    if (!name || stages.includes(name)) return;
    setStages((prev) => [...prev, name]);
    setNewSectionName('');
  };

  const handleConfirmDeleteSection = () => {
    if (!deleteSectionName) return;
    setStages((prev) => prev.filter((s) => s !== deleteSectionName));
    setDeleteSectionName(null);
  };

  const toggleDrawerTag = (tag: Tag) => {
    setDrawerForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(notifications, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notification-journey-map.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleTag = (tag: Tag) => {
    setFilterTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // ── Stats ────────────────────────────────────────────────────────────────

  const totalCount = filtered.length;
  const clientCount = filtered.filter((n) => n.audience === 'Client').length;
  const gestorCount = filtered.filter((n) => n.audience === 'Gestor').length;

  // ── Shared UI blocks ─────────────────────────────────────────────────────

  /** Audience tabs — used in V2 (underline style) and V3 (pill style) */
  const audienceTabs = (style: 'underline' | 'pill') => (
    <div className={style === 'underline' ? 'flex' : 'flex items-center p-1 bg-gray-100 dark:bg-gray-800 rounded-lg gap-0.5'}>
      {AUDIENCES.map((a) => {
        const isActive = v2Tab === a;
        const isClient = a === 'Client';
        const label = a === 'Client' ? (language === 'en' ? 'Client' : 'Cliente') : 'Gestor';
        const count = notifications.filter((n) => n.audience === a).length;

        if (style === 'underline') {
          return (
            <button
              key={a}
              onClick={() => setV2Tab(a)}
              className={`relative flex items-center gap-2 px-6 py-4 text-sm font-semibold border-b-2 transition-colors ${
                isActive
                  ? isClient
                    ? 'border-blue-600 text-blue-700 dark:text-blue-400'
                    : 'border-candosa-orange text-candosa-orange'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              {label}
              <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold ${
                isActive
                  ? isClient
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                    : 'bg-candosa-orange/10 text-candosa-orange'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}>
                {count}
              </span>
            </button>
          );
        }

        // pill style (V3)
        return (
          <button
            key={a}
            onClick={() => setV2Tab(a)}
            className={`px-3.5 py-1.5 rounded-md text-sm font-semibold transition-colors ${
              isActive
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );

  /** Toolbar row — shared across versions */
  const toolbarRow = (showAudienceFilter: boolean) => (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search — left side, beneath tabs */}
      <div className="relative min-w-[200px]">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          placeholder={labels.search}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
        />
      </div>

      <div className="flex-1" />

      {/* Stats pills — hidden in V3 */}
      <div className={`hidden md:flex items-center gap-2 text-xs ${currentVersion === 'v3' ? '!hidden' : ''}`}>
        <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-medium">
          {labels.total}: {totalCount}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-medium">
          {labels.client}: {clientCount}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-candosa-orange/10 text-candosa-orange font-medium">
          {labels.gestor}: {gestorCount}
        </span>
      </div>

      {/* Audience filter — only in V1 */}
      {showAudienceFilter && (
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
          <select
            value={filterAudience}
            onChange={(e) => setFilterAudience(e.target.value as Audience | 'all')}
            className="pl-8 pr-8 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
          >
            <option value="all">{labels.allAudiences}</option>
            {AUDIENCES.map((a) => (
              <option key={a} value={a}>{a === 'Client' ? (language === 'en' ? 'Client' : 'Cliente') : 'Gestor'}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
        </div>
      )}

      {/* Channel filter */}
      <div className="relative">
        <Mic size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
        <select
          value={filterChannel}
          onChange={(e) => setFilterChannel(e.target.value as Channel | 'all')}
          className="pl-8 pr-8 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
        >
          <option value="all">{labels.allChannels}</option>
          {CHANNELS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
      </div>

      {/* Tags filter */}
      <div className="relative">
        <button
          onClick={() => setTagsOpen(!tagsOpen)}
          className={`flex items-center gap-2 pl-3 pr-2.5 py-2 bg-white dark:bg-gray-800 border rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent ${
            filterTags.length > 0
              ? 'border-candosa-orange text-candosa-orange'
              : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          <TagIcon size={14} className={filterTags.length > 0 ? 'text-candosa-orange' : 'text-gray-400 dark:text-gray-500'} />
          {labels.tags}
          {filterTags.length > 0 && (
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-candosa-orange text-white text-[10px] font-bold">
              {filterTags.length}
            </span>
          )}
          <ChevronDown size={14} className={`text-gray-400 dark:text-gray-500 transition-transform ${tagsOpen ? 'rotate-180' : ''}`} />
        </button>
        {tagsOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setTagsOpen(false)} />
            <div className="absolute left-0 top-full mt-1 z-50 w-52 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1.5">
              {filterTags.length > 0 && (
                <>
                  <button
                    onClick={() => setFilterTags([])}
                    className="w-full text-left px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-candosa-orange transition-colors"
                  >
                    {labels.allTags}
                  </button>
                  <div className="border-t border-gray-100 dark:border-gray-700 my-1" />
                </>
              )}
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <span
                    className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-colors flex-shrink-0 ${
                      filterTags.includes(tag)
                        ? 'bg-candosa-orange border-candosa-orange'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    {filterTags.includes(tag) && (
                      <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                        <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  {labels.tagLabels[tag]}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Actions — hidden in V3 (moved to page header row) */}
      {currentVersion !== 'v3' && (
        <>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <Download size={16} />
            {labels.exportJson}
          </button>
          <button
            onClick={openDrawerCreate}
            className="flex items-center gap-2 px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            {labels.addNotification}
          </button>
        </>
      )}
    </div>
  );

  /** Kanban board */
  const visibleStages = effectiveAudience === 'Gestor'
    ? stages.filter((s) => s !== 'Marketing')
    : stages;

  const kanbanBoard = (
    <div className="flex-1 overflow-x-auto">
      <div className="min-w-max flex gap-4 px-8 py-6" style={{ minHeight: 'calc(100vh - 220px)' }}>
        {visibleStages.map((stage) => {
          const items = groupedByStage[stage];
          const cfg = getStageConfig(stage);
          const stageLabel = (labels.stages as Record<string, string>)[stage] ?? stage;

          return (
            <div
              key={stage}
              className="flex flex-col w-72 flex-shrink-0 bg-gray-50/80 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-800"
            >
              <div className={`px-4 py-3 rounded-t-xl ${cfg.headerBg} border-b ${cfg.border}`}>
                <div className="flex items-center justify-between">
                  <h2 className={`text-sm font-semibold ${cfg.color}`}>{stageLabel}</h2>
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                    effectiveAudience === 'Client'
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                      : effectiveAudience === 'Gestor'
                        ? 'bg-candosa-orange/10 text-candosa-orange'
                        : cfg.countBg
                  }`}>
                    {items.length}
                  </span>
                </div>
              </div>

              <div className="flex-1 p-3 space-y-3 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <Bell size={20} className="text-gray-300 dark:text-gray-600 mb-2" />
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {language === 'en' ? 'No notifications' : 'Sin notificaciones'}
                    </p>
                  </div>
                ) : (
                  items.map((n) => currentVersion === 'v3' ? (
                    /* ── V3 card — Figma design ── */
                    <div
                      key={n.id}
                      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 p-4 flex flex-col gap-4"
                    >
                      {/* Channel pill row */}
                      <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-full pl-1.5 pr-2 py-1">
                        <div className="flex items-center gap-1.5">
                          <span className={CHANNEL_ICON_COLOR[n.channel]}>{CHANNEL_ICON[n.channel]}</span>
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{n.channel}</span>
                        </div>
                        <button
                          onClick={() => openDrawer(n)}
                          className="p-0.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 dark:text-gray-500 transition-colors"
                        >
                          <ArrowRight size={14} />
                        </button>
                      </div>

                      {/* Text block */}
                      <div className="flex flex-col gap-1">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                          {n.title}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 leading-snug">
                          {n.content}
                        </p>
                      </div>

                      {/* Footer: tags + last edited */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1">
                          {n.tags.map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-md border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400">
                              {labels.tagLabels[tag]}
                            </span>
                          ))}
                        </div>
                        <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap flex-shrink-0">
                          {labels.lastEdited} {formatEditedDate(n.lastEditedAt, language)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* ── V1/V2 card ── */
                    <div
                      key={n.id}
                      className="group bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200"
                    >
                      <div className="px-3 py-2 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <ChannelBadge channel={n.channel} />
                          <AudienceBadge audience={n.audience} language={language} />
                        </div>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openDrawer(n)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 dark:text-gray-500 transition-colors">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => setDeleteId(n.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="px-3 pb-3">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1 leading-snug">{n.title}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2.5 line-clamp-2">{n.content}</p>
                        <div className="flex items-center justify-between mb-2">
                          <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                            <Zap size={11} className="text-candosa-orange" />{n.trigger}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500">
                            <Clock size={11} />{n.timing}
                          </span>
                        </div>
                        {n.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {n.tags.map((tag) => (
                              <span key={tag} className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                                <TagIcon size={9} />{labels.tagLabels[tag]}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  /** Version dropdown (reused in both layouts) */
  const versionDropdown = (
    <div className="relative">
      <button
        onClick={() => setVersionOpen(!versionOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 transition-colors"
      >
        {VERSIONS.find((v) => v.id === currentVersion)?.label}
        <ChevronDown size={14} className={`text-gray-400 transition-transform ${versionOpen ? 'rotate-180' : ''}`} />
      </button>
      {versionOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setVersionOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1">
            {VERSIONS.map((v) => (
              <button
                key={v.id}
                onClick={() => { setCurrentVersion(v.id); setVersionOpen(false); }}
                className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                  currentVersion === v.id
                    ? 'bg-candosa-orange/10 text-candosa-orange font-medium'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );

  /** Language toggle (reused in both layouts) */
  const languageToggle = (
    <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
      {(['en', 'es'] as Lang[]).map((lng) => (
        <button
          key={lng}
          onClick={() => setLanguage(lng)}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
            language === lng
              ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          {lng.toUpperCase()}
        </button>
      ))}
    </div>
  );

  // ── Modals + Drawer ──────────────────────────────────────────────────────

  const modals = (
    <>
      {/* ── Unified drawer (create + edit, all versions) ── */}
      {drawerOpen && (
        <>
          <div className="fixed inset-0 z-[200] bg-black/30 dark:bg-black/50" onClick={closeDrawer} />
          <div className="fixed right-0 top-0 h-full z-[201] w-full max-w-md bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  {drawerNotificationId ? labels.editNotification : labels.newNotification}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {drawerNotificationId ? labels.editNotificationSub : labels.newNotificationSub}
                </p>
              </div>
              <button onClick={closeDrawer} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors mt-0.5">
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <FieldGroup label={labels.title}>
                <input type="text" value={drawerForm.title} onChange={(e) => setDrawerForm({ ...drawerForm, title: e.target.value })} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent" />
              </FieldGroup>
              <FieldGroup label={labels.trigger}>
                <input type="text" value={drawerForm.trigger} onChange={(e) => setDrawerForm({ ...drawerForm, trigger: e.target.value })} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent" />
              </FieldGroup>
              <FieldGroup label={labels.content}>
                <textarea rows={4} value={drawerForm.content} onChange={(e) => setDrawerForm({ ...drawerForm, content: e.target.value })} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent resize-none" />
              </FieldGroup>
              <div className="grid grid-cols-2 gap-4">
                <FieldGroup label={labels.stage}>
                  <select value={drawerForm.stage} onChange={(e) => setDrawerForm({ ...drawerForm, stage: e.target.value as Stage })} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent">
                    {stages.map((s) => <option key={s} value={s}>{(labels.stages as Record<string, string>)[s] ?? s}</option>)}
                  </select>
                </FieldGroup>
                <FieldGroup label={labels.audience}>
                  <select value={drawerForm.audience} onChange={(e) => setDrawerForm({ ...drawerForm, audience: e.target.value as Audience })} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent">
                    {AUDIENCES.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                </FieldGroup>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FieldGroup label={labels.channel}>
                  <select value={drawerForm.channel} onChange={(e) => setDrawerForm({ ...drawerForm, channel: e.target.value as Channel })} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent">
                    {CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </FieldGroup>
                <FieldGroup label={labels.timing}>
                  <input type="text" value={drawerForm.timing} onChange={(e) => setDrawerForm({ ...drawerForm, timing: e.target.value })} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent" />
                </FieldGroup>
              </div>
              <FieldGroup label={labels.tags}>
                <div className="flex flex-wrap gap-2">
                  {TAGS.map((tag) => (
                    <button key={tag} type="button" onClick={() => toggleDrawerTag(tag)} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${drawerForm.tags.includes(tag) ? 'bg-candosa-orange/10 border-candosa-orange text-candosa-orange' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'}`}>
                      <TagIcon size={11} />
                      {labels.tagLabels[tag]}
                    </button>
                  ))}
                </div>
              </FieldGroup>
            </div>

            {/* Footer */}
            <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
              {drawerNotificationId && (
                <button
                  onClick={handleDrawerDelete}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                >
                  <Trash2 size={14} />
                  {labels.delete}
                </button>
              )}
              <div className="flex-1" />
              <button onClick={closeDrawer} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">{labels.cancel}</button>
              <button
                onClick={handleDrawerSave}
                disabled={!drawerForm.title.trim() || !drawerForm.trigger.trim()}
                className="px-4 py-2 bg-gray-900 dark:bg-white hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-gray-900 text-sm font-medium rounded-lg transition-colors"
              >
                {labels.save}
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Section drawer ── */}
      {sectionDrawerOpen && (
        <>
          <div className="fixed inset-0 z-[200] bg-black/30 dark:bg-black/50" onClick={() => setSectionDrawerOpen(false)} />
          <div className="fixed right-0 top-0 h-full z-[201] w-full max-w-md bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">{labels.manageSections}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{labels.manageSectionsSub}</p>
              </div>
              <button onClick={() => setSectionDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors mt-0.5">
                <X size={18} />
              </button>
            </div>

            {/* Section list */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {stages.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">{labels.noSections}</p>
              ) : (
                <ul className="space-y-2">
                  {stages.map((s) => {
                    const count = notifications.filter((n) => n.stage === s).length;
                    return (
                      <li key={s} className="flex items-center justify-between gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <span className="text-sm font-medium text-gray-900 dark:text-white flex-1 truncate">
                          {(labels.stages as Record<string, string>)[s] ?? s}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">{count}</span>
                        <button
                          onClick={() => setDeleteSectionName(s)}
                          className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0"
                        >
                          <Trash2 size={15} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Add section */}
            <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">{labels.addSection}</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newSectionName}
                  onChange={(e) => setNewSectionName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSection()}
                  placeholder={labels.newSectionPlaceholder}
                  className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:border-transparent"
                />
                <button
                  onClick={handleAddSection}
                  disabled={!newSectionName.trim() || stages.includes(newSectionName.trim())}
                  className="px-4 py-2 bg-gray-900 dark:bg-white hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-gray-900 text-sm font-medium rounded-lg transition-colors"
                >
                  {labels.addSectionBtn}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Delete section confirm modal ── */}
      {deleteSectionName && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60" onClick={() => setDeleteSectionName(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-sm mx-4 p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-50 dark:bg-red-950/40 rounded-full flex items-center justify-center mb-4">
                <Trash2 size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">{labels.deleteSectionConfirm}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                {labels.deleteSectionSub(
                  (labels.stages as Record<string, string>)[deleteSectionName] ?? deleteSectionName,
                  notifications.filter((n) => n.stage === deleteSectionName).length
                )}
              </p>
              <div className="flex items-center gap-3 w-full">
                <button onClick={() => setDeleteSectionName(null)} className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">{labels.cancel}</button>
                <button onClick={handleConfirmDeleteSection} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors">{labels.deleteSectionBtn}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-sm mx-4 p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-50 dark:bg-red-950/40 rounded-full flex items-center justify-center mb-4">
                <Trash2 size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">{labels.deleteConfirm}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{labels.deleteConfirmSub}</p>
              <div className="flex items-center gap-3 w-full">
                <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">{labels.cancel}</button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors">{labels.delete}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // ── V3 — Platform View ───────────────────────────────────────────────────

  if (currentVersion === 'v3') {
    const navItems = [
      { icon: <Home size={18} />,           label: labels.nav.home,            active: false },
      { icon: <ClipboardCheck size={18} />, label: labels.nav.tasks,           active: false },
      { icon: <Users size={18} />,          label: labels.nav.clients,         active: false },
      { icon: <Briefcase size={18} />,      label: labels.nav.employees,       active: false },
      { icon: (
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.79514 17.5C8.38275 18.0186 9.15462 18.3333 10 18.3333C10.8454 18.3333 11.6172 18.0186 12.2048 17.5M15 6.66666V1.66666M12.5 4.16666H17.5M10.8333 1.73657C10.5598 1.69033 10.2811 1.66666 10 1.66666C8.67391 1.66666 7.40214 2.19344 6.46446 3.13112C5.52678 4.0688 5 5.34057 5 6.66666C5 9.24181 4.35039 11.005 3.62472 12.1712C3.0126 13.1549 2.70654 13.6467 2.71777 13.784C2.73019 13.9359 2.76238 13.9938 2.88481 14.0846C2.99538 14.1667 3.49382 14.1667 4.49071 14.1667H15.5093C16.5061 14.1667 17.0046 14.1667 17.1151 14.0846C17.2375 13.9938 17.2697 13.9359 17.2822 13.784C17.2934 13.6468 16.9873 13.1548 16.3751 12.171C15.9651 11.5119 15.5794 10.6623 15.3214 9.58332" stroke="currentColor" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ), label: labels.nav.notificationMap, active: true  },
    ];

    return (
      <>
        <div className="flex h-screen overflow-hidden bg-white dark:bg-gray-950">

          {/* ── Sidebar ──────────────────────────────────────────────── */}
          <aside className="w-[240px] flex-shrink-0 flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            {/* Logo */}
            <div className="flex items-center gap-2.5 px-5 py-5">
              {(() => {
                const letterFill = theme === 'dark' ? 'white' : '#181D27';
                return (
                  <svg width="164" height="28" viewBox="0 0 164 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M14.0002 28C18.0642 27.9642 22.128 27.114 24.5865 24.5862C27.1142 22.1278 27.9644 18.064 28.0002 14C27.9644 9.93615 27.1142 5.87217 24.5865 3.41374C22.128 0.885983 18.0642 0.0358519 14.0002 0C9.93611 0.0358519 5.87222 0.885983 3.41377 3.41374C0.885991 5.87217 0.0358523 9.93615 0 14C0.0358523 18.064 0.885991 22.1278 3.41377 24.5862C5.87222 27.114 9.93624 27.9642 14.0002 28Z" fill="#F03906"/>
                    <g filter="url(#filter0_d_9687_483)">
                      <path d="M14 20C13.8677 20 13.7535 19.9559 13.6573 19.8676C13.5651 19.7833 13.507 19.671 13.483 19.5306C13.3868 18.8646 13.2846 18.2889 13.1764 17.8034C13.0721 17.318 12.9439 16.9067 12.7916 16.5697C12.6433 16.2287 12.4569 15.9458 12.2325 15.7212C12.008 15.4925 11.7275 15.3059 11.3908 15.1615C11.0541 15.0171 10.6473 14.8967 10.1703 14.8004C9.69739 14.7001 9.13627 14.6058 8.48697 14.5176C8.34269 14.5015 8.22445 14.4453 8.13226 14.349C8.04409 14.2528 8 14.1364 8 14C8 13.8636 8.04609 13.7472 8.13828 13.651C8.23046 13.5547 8.34669 13.4965 8.48697 13.4764C9.26854 13.3922 9.92585 13.2919 10.4589 13.1755C10.992 13.0552 11.4309 12.8907 11.7756 12.682C12.1242 12.4734 12.4048 12.1946 12.6172 11.8455C12.8297 11.4925 13 11.0411 13.1283 10.4915C13.2565 9.94183 13.3747 9.2658 13.483 8.46339C13.507 8.32297 13.5651 8.21063 13.6573 8.12638C13.7535 8.04213 13.8677 8 14 8C14.1283 8 14.2385 8.04213 14.3307 8.12638C14.4269 8.21063 14.487 8.32297 14.511 8.46339C14.6232 9.2658 14.7435 9.94183 14.8717 10.4915C15.004 11.0371 15.1764 11.4865 15.3888 11.8395C15.6012 12.1886 15.8798 12.4674 16.2244 12.676C16.5691 12.8847 17.008 13.0491 17.5411 13.1695C18.0741 13.2859 18.7315 13.3882 19.513 13.4764C19.6493 13.4965 19.7635 13.5547 19.8557 13.651C19.9519 13.7472 20 13.8636 20 14C20 14.1364 19.9519 14.2528 19.8557 14.349C19.7635 14.4453 19.6473 14.5015 19.507 14.5176C18.7295 14.6058 18.0721 14.7101 17.5351 14.8305C17.002 14.9468 16.5611 15.1093 16.2124 15.318C15.8677 15.5266 15.5892 15.8074 15.3768 16.1605C15.1683 16.5095 14.998 16.9589 14.8657 17.5085C14.7375 18.0542 14.6192 18.7282 14.511 19.5306C14.491 19.671 14.4329 19.7833 14.3367 19.8676C14.2445 19.9559 14.1323 20 14 20Z" fill="white"/>
                    </g>
                    <path d="M159.391 18.676V17.4021C153.946 17.8992 151.736 18.676 151.736 20.5712C151.736 22.0315 152.985 22.9015 154.907 22.9015C157.726 22.9015 159.391 21.5344 159.391 18.676ZM154.074 25.6667C150.327 25.6667 147.7 23.7093 147.7 20.6644C147.7 16.47 153.017 15.4758 159.295 14.8233V14.5126C159.295 11.6542 157.63 10.7843 155.708 10.7843C153.786 10.7843 152.345 11.7785 152.249 13.798H148.501C148.757 10.4114 151.672 8.05015 155.836 8.05015C159.968 8.05015 163.203 9.88326 163.107 15.2272C163.107 16.0351 163.043 18.0235 163.043 19.5459C163.043 21.6587 163.203 23.8646 163.556 25.2627H160.064C159.936 24.5481 159.84 24.1442 159.744 22.9947C158.623 24.8278 156.637 25.6667 154.074 25.6667Z" fill={letterFill}/>
                    <path d="M145.77 13.1145H142.183C141.766 11.5921 140.325 11.0018 138.403 11.0018C136.737 11.0018 135.2 11.7164 135.2 12.8349C135.2 13.9534 136.001 14.5437 137.506 14.8234L139.94 15.2894C143.432 15.9419 146.09 16.9982 146.09 20.2605C146.09 23.7403 142.695 25.6667 138.787 25.6667C134.559 25.6667 131.74 23.3054 131.324 20.1673H135.04C135.392 21.9072 136.641 22.8704 138.915 22.8704C140.933 22.8704 142.375 22.0626 142.375 20.6955C142.375 19.3285 141.094 18.7381 139.396 18.3964L136.801 17.8993C133.887 17.3089 131.612 16.0972 131.612 13.0213C131.612 10.0697 134.912 8.17444 138.627 8.17444C141.99 8.17444 145.065 9.759 145.77 13.1145Z" fill={letterFill}/>
                    <path d="M116.695 16.9361C116.695 20.7887 118.809 22.6529 121.244 22.6529C123.678 22.6529 125.792 20.7887 125.792 16.9361C125.792 13.0835 123.678 11.1882 121.244 11.1882C118.809 11.1882 116.695 13.0835 116.695 16.9361ZM121.244 8.17444C125.44 8.17444 129.732 10.9086 129.732 16.9361C129.732 22.9947 125.44 25.6667 121.244 25.6667C117.048 25.6667 112.755 22.9947 112.755 16.9361C112.755 10.9086 117.048 8.17444 121.244 8.17444Z" fill={letterFill}/>
                    <path d="M106.434 10.7843V2.73725H110.246V25.2628H106.434V23.0568C105.409 24.7035 103.615 25.6667 101.309 25.6667C97.2089 25.6667 93.8136 22.2801 93.8136 16.905C93.8136 11.561 97.2089 8.17444 101.309 8.17444C103.615 8.17444 105.409 9.1376 106.434 10.7843ZM106.594 16.905C106.594 13.0524 104.608 11.1882 102.142 11.1882C99.5792 11.1882 97.7855 13.4252 97.7855 16.905C97.7855 20.478 99.5792 22.6529 102.142 22.6529C104.608 22.6529 106.594 20.7577 106.594 16.905Z" fill={letterFill}/>
                    <path d="M80.5889 8.54728V10.8775C81.5819 9.1376 83.3756 8.17444 85.81 8.17444C89.9741 8.17444 91.6717 10.7843 91.6717 14.7612V25.2628H87.86V15.6622C87.86 13.3941 87.5397 11.1882 84.5928 11.1882C81.6459 11.1882 80.5889 13.3631 80.5889 16.3768V25.2628H76.7772V8.54728H80.5889Z" fill={letterFill}/>
                    <path d="M69.8476 18.676V17.4021C64.4023 17.8992 62.1921 18.676 62.1921 20.5712C62.1921 22.0315 63.4414 22.9015 65.3632 22.9015C68.182 22.9015 69.8476 21.5344 69.8476 18.676ZM64.5304 25.6667C60.7828 25.6667 58.1562 23.7093 58.1562 20.6644C58.1562 16.47 63.4734 15.4758 69.7515 14.8233V14.5126C69.7515 11.6542 68.0859 10.7843 66.164 10.7843C64.2421 10.7843 62.8007 11.7785 62.7046 13.798H58.957C59.2132 10.4114 62.1281 8.05015 66.2921 8.05015C70.4242 8.05015 73.6594 9.88326 73.5633 15.2272C73.5633 16.0351 73.4992 18.0235 73.4992 19.5459C73.4992 21.6587 73.6594 23.8646 74.0117 25.2627H70.5203C70.3922 24.5481 70.2961 24.1442 70.2 22.9947C69.0789 24.8278 67.0929 25.6667 64.5304 25.6667Z" fill={letterFill}/>
                    <path d="M52.8485 17.775H56.7563C55.7633 22.8393 52.1118 25.6667 46.7305 25.6667C39.9399 25.6667 36 21.0062 36 13.9223C36 6.83844 40.1641 2.33334 46.9227 2.33334C52.0797 2.33334 55.7633 5.16068 56.6922 10.225H52.7844C52.0477 7.14914 49.8375 5.56458 46.7946 5.56458C43.111 5.56458 40.1961 8.48513 40.1961 13.9223C40.1961 19.3906 43.0469 22.4354 46.7625 22.4354C49.9336 22.4354 52.1118 20.8819 52.8485 17.775Z" fill={letterFill}/>
                    <defs>
                      <filter id="filter0_d_9687_483" x="5" y="7.25" width="18" height="18" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                        <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                        <feMorphology radius="1.5" operator="erode" in="SourceAlpha" result="effect1_dropShadow_9687_483"/>
                        <feOffset dy="2.25"/>
                        <feGaussianBlur stdDeviation="2.25"/>
                        <feComposite in2="hardAlpha" operator="out"/>
                        <feColorMatrix type="matrix" values="0 0 0 0 0.141176 0 0 0 0 0.141176 0 0 0 0 0.141176 0 0 0 0.1 0"/>
                        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_9687_483"/>
                        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_9687_483" result="shape"/>
                      </filter>
                    </defs>
                  </svg>
                );
              })()}
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                    item.active
                      ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <span className={item.active ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              ))}
            </nav>

            {/* User footer */}
            <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-pink-200 dark:bg-pink-900 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-semibold text-pink-800 dark:text-pink-200">LB</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">Lori Bryson</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">ava@untitledui.com</p>
                </div>
              </div>
            </div>
          </aside>

          {/* ── Main area ────────────────────────────────────────────── */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

            {/* Platform header */}
            <header className="flex-shrink-0 h-[65px] border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center px-6 gap-4">
              {/* Search */}
              <div className="flex-1 max-w-md relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder={labels.platformSearch}
                  readOnly
                  className="w-full pl-9 pr-16 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-500 dark:text-gray-400 cursor-default focus:outline-none"
                />
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded">
                  Ctrl+A
                </kbd>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                {languageToggle}
                {versionDropdown}
                <ThemeToggle />
                {/* Notification icon */}
                <button className="p-2 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <Bell size={20} />
                </button>
              </div>
            </header>

            {/* Scrollable page content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden bg-white dark:bg-gray-950">

              {/* Page title + audience tabs + action buttons */}
              <div className="px-8 pt-8">
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                  {labels.pageTitleShort}
                </h1>
                <div className="flex items-center justify-between pb-0">
                  {audienceTabs('pill')}
                  <div className="flex items-center gap-3 pb-1">
                    <button
                      onClick={handleExport}
                      className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <Download size={16} />
                      {labels.exportJson}
                    </button>
                    <button
                      onClick={() => setSectionDrawerOpen(true)}
                      className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <Settings size={15} />
                      {language === 'en' ? 'Sections' : 'Secciones'}
                    </button>
                    <button
                      onClick={openDrawerCreate}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white hover:bg-gray-700 dark:hover:bg-gray-100 text-white dark:text-gray-900 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Plus size={16} />
                      {language === 'en' ? 'Add Comm' : 'Añadir'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Toolbar */}
              <div className="border-b border-gray-100 dark:border-gray-800 px-8 py-4">
                {toolbarRow(false)}
              </div>

              {/* Kanban */}
              {kanbanBoard}
            </div>
          </div>
        </div>

        {modals}
      </>
    );
  }

  // ── V1 / V2 — Standalone layout ──────────────────────────────────────────

  return (
    <>
      <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="max-w-[1920px] mx-auto px-8 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate('/')}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <ArrowLeft size={20} />
                </button>
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
                <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
                <div>
                  <h1 className="text-lg font-semibold text-gray-900 dark:text-white">{labels.pageTitle}</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{labels.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {languageToggle}
                {versionDropdown}
                <ThemeToggle />
              </div>
            </div>
          </div>
        </header>

        {/* V2 Audience Tabs (underline style) */}
        {currentVersion === 'v2' && (
          <div className="border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="max-w-[1920px] mx-auto px-8">
              {audienceTabs('underline')}
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="border-b border-gray-100 dark:border-gray-800">
          <div className="max-w-[1920px] mx-auto px-8 py-4">
            {toolbarRow(currentVersion === 'v1')}
          </div>
        </div>

        {/* Kanban */}
        {kanbanBoard}
      </div>

      {modals}
    </>
  );
};

// ── Sub-components ──────────────────────────────────────────────────────────

const ChannelBadge: React.FC<{ channel: Channel }> = ({ channel }) => {
  const colors: Record<Channel, string> = {
    WhatsApp: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
    Email:    'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
    'In-app': 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colors[channel]}`}>
      {CHANNEL_ICON[channel]}
      {channel}
    </span>
  );
};

const AudienceBadge: React.FC<{ audience: Audience; language: Lang }> = ({ audience, language }) => {
  const isClient = audience === 'Client';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        isClient
          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
          : 'bg-candosa-orange/10 text-candosa-orange dark:bg-candosa-orange/20'
      }`}
    >
      <Users size={12} />
      {isClient
        ? (language === 'en' ? 'Client' : 'Cliente')
        : 'Gestor'}
    </span>
  );
};

const FieldGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">{label}</label>
    {children}
  </div>
);
