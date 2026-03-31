import React, { useState, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Upload, FileText, CheckCircle2, Clock, AlertCircle,
  RefreshCw, Archive, AlertTriangle, ChevronDown, LogOut,
  User, ArrowLeft, Layers, X, Plus, Info, FolderOpen,
  type LucideIcon,
} from 'lucide-react';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import {
  getCustomerName, getCustomerIAEForDemo, generateContactInfo,
  seededRandom, hashString, isProjectBased, getActivityProjects,
  type IAEEntry, type Project,
} from '../data/customerUtils';
import { type PipelineStatus } from './CustomerDetailV2';

// ─── Client-friendly status labels ───────────────────────────────────────────

const CLIENT_STATUS: Record<PipelineStatus, {
  label: string; labelEs: string;
  color: string; bg: string; border: string;
  icon: LucideIcon;
  description: string; descriptionEs: string;
}> = {
  new:           { label: 'Uploaded',            labelEs: 'Cargado',              color: 'text-blue-600 dark:text-blue-400',      bg: 'bg-blue-50 dark:bg-blue-900/20',      border: 'border-blue-200 dark:border-blue-800',      icon: Clock,         description: 'Received — being parsed',          descriptionEs: 'Recibido — en análisis' },
  to_review:     { label: 'Under Review',         labelEs: 'En Revisión',          color: 'text-amber-600 dark:text-amber-400',    bg: 'bg-amber-50 dark:bg-amber-900/20',    border: 'border-amber-200 dark:border-amber-800',    icon: AlertTriangle, description: 'Our team is checking this',         descriptionEs: 'Nuestro equipo lo está revisando' },
  ready:         { label: 'Under Review',         labelEs: 'En Revisión',          color: 'text-primary-600 dark:text-primary-400',bg: 'bg-primary-50 dark:bg-primary-900/20',border: 'border-primary-200 dark:border-primary-800',icon: RefreshCw,     description: 'Queued for processing',            descriptionEs: 'En cola de procesado' },
  client_review: { label: 'Needs Your Attention', labelEs: 'Requiere tu Acción',   color: 'text-orange-600 dark:text-orange-400',  bg: 'bg-orange-50 dark:bg-orange-900/20',  border: 'border-orange-200 dark:border-orange-800',  icon: AlertCircle,   description: 'We need clarification from you',   descriptionEs: 'Necesitamos una aclaración tuya' },
  processed:     { label: 'Processing',           labelEs: 'Procesando',           color: 'text-purple-600 dark:text-purple-400',  bg: 'bg-purple-50 dark:bg-purple-900/20',  border: 'border-purple-200 dark:border-purple-800',  icon: RefreshCw,     description: 'Being processed',                 descriptionEs: 'En procesado' },
  registered:    { label: 'Complete',             labelEs: 'Completado',           color: 'text-emerald-600 dark:text-emerald-400',bg: 'bg-emerald-50 dark:bg-emerald-900/20',border: 'border-emerald-200 dark:border-emerald-800',icon: Archive,       description: 'Recorded in your file',            descriptionEs: 'Registrado en tu expediente' },
};

// ─── Mock uploaded files ──────────────────────────────────────────────────────

interface UploadedFile {
  id: string; name: string; size: string; type: string;
  uploadDate: Date; status: PipelineStatus;
  activityCode: string; projectId?: string;
}

const DOC_NAMES = ['Factura_Emitida', 'Factura_Recibida', 'Nomina', 'Justificante_Gasto', 'Extracto_Bancario'];
const STATUS_POOL: PipelineStatus[] = ['new', 'to_review', 'ready', 'client_review', 'processed', 'processed', 'registered', 'registered', 'registered'];

const generateRecentUploads = (clientName: string, activities: IAEEntry[]): UploadedFile[] => {
  const seed = hashString(clientName + '_uploads');
  const projectMap: Record<string, Project[]> = {};
  activities.forEach(act => {
    if (isProjectBased(act.code, activities))
      projectMap[act.code] = getActivityProjects(act.code, clientName);
  });

  return Array.from({ length: 14 }, (_, i) => {
    const r = (n: number) => seededRandom(seed + i * 13 + n);
    const base     = DOC_NAMES[Math.floor(r(1) * DOC_NAMES.length)];
    const daysAgo  = Math.floor(r(2) * 30);
    const activity = activities[Math.floor(r(3) * activities.length)];
    const status   = STATUS_POOL[Math.floor(r(4) * STATUS_POOL.length)];
    const projects = projectMap[activity.code];
    const projectId = projects ? projects[Math.floor(r(5) * projects.length)].id : undefined;
    return {
      id: `upl-${i}`,
      name: `${base}_${String(i + 1).padStart(3, '0')}.pdf`,
      size: `${Math.floor(r(6) * 600) + 80} KB`,
      type: base.replace(/_/g, ' '),
      uploadDate: new Date(Date.now() - daysAgo * 86400000),
      status, activityCode: activity.code, projectId,
    };
  }).sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime());
};

// ─── Activity color palette ───────────────────────────────────────────────────

const ACT_COLORS = [
  { bg: 'bg-primary-50 dark:bg-primary-900/20', border: 'border-primary-200 dark:border-primary-700', text: 'text-primary-700 dark:text-primary-300', dot: 'bg-primary-500', sel: 'bg-primary-600 border-primary-600 text-white' },
  { bg: 'bg-purple-50 dark:bg-purple-900/20',   border: 'border-purple-200 dark:border-purple-700',   text: 'text-purple-700 dark:text-purple-300',   dot: 'bg-purple-500',  sel: 'bg-purple-600 border-purple-600 text-white' },
];

// ─── Stepper label ────────────────────────────────────────────────────────────

const Step: React.FC<{ n: number; label: string; active?: boolean }> = ({ n, label, active }) => (
  <div className="flex items-center gap-2 mb-3">
    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${active !== false ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>{n}</div>
    <p className="text-sm font-semibold text-gray-900 dark:text-white">{label}</p>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

export const ClientInvoiceUpload: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { customerId = 'client-1' } = useParams<{ customerId: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const customerName  = useMemo(() => getCustomerName(customerId), [customerId]);
  const contactInfo   = useMemo(() => generateContactInfo(customerName), [customerName]);
  const activities    = useMemo(() => getCustomerIAEForDemo(customerId), [customerId]);
  const recentUploads = useMemo(() => generateRecentUploads(customerName, activities), [customerName, activities]);

  const projectsByActivity = useMemo(() => {
    const map: Record<string, Project[]> = {};
    activities.forEach(act => {
      if (isProjectBased(act.code, activities))
        map[act.code] = getActivityProjects(act.code, customerName);
    });
    return map;
  }, [activities, customerName]);

  const [language, setLanguage]             = useState<'en' | 'es'>('en');
  const [selectedActivity, setSelectedActivity] = useState<string>(activities[0]?.code ?? '');
  const [selectedProject, setSelectedProject]   = useState<string>('');
  const [filterActivity, setFilterActivity]     = useState<string>('all');
  const [filterProject, setFilterProject]       = useState<string>('all');
  const [isDragging, setIsDragging]             = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen]     = useState(false);
  const [pendingFiles, setPendingFiles]         = useState<{ name: string; size: string }[]>([]);
  const [uploadSuccess, setUploadSuccess]       = useState(false);

  const multiActivity   = activities.length > 1;
  const currentProjects = projectsByActivity[selectedActivity] ?? null;
  const activityIdx     = activities.findIndex(a => a.code === selectedActivity);
  const actColor        = ACT_COLORS[activityIdx % ACT_COLORS.length];
  const selectedActData = activities.find(a => a.code === selectedActivity);
  const selectedProjData = currentProjects?.find(p => p.id === selectedProject);

  // Is the form ready to upload?
  const canUpload = pendingFiles.length > 0 && (!currentProjects || selectedProject !== '');

  // Filter the recent uploads list
  const filteredUploads = useMemo(() => {
    let list = recentUploads;
    if (filterActivity !== 'all') list = list.filter(u => u.activityCode === filterActivity);
    if (filterProject !== 'all') list = list.filter(u => u.projectId === filterProject);
    return list;
  }, [recentUploads, filterActivity, filterProject]);

  const needsAttention = recentUploads.filter(u => u.status === 'client_review');

  const filterProjects = filterActivity !== 'all' ? (projectsByActivity[filterActivity] ?? null) : null;

  const handleActivitySelect = (code: string) => {
    setSelectedActivity(code);
    setSelectedProject(''); // reset project when activity changes
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  const addFiles = (files: File[]) => {
    setPendingFiles(prev => [...prev, ...files.map(f => ({ name: f.name, size: `${Math.round(f.size / 1024)} KB` }))]);
  };

  const handleSubmit = () => {
    if (!canUpload) return;
    setUploadSuccess(true); setPendingFiles([]);
    setTimeout(() => setUploadSuccess(false), 4000);
  };

  const formatDate = (d: Date) =>
    new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);

  return (
    <div className="min-h-screen bg-gradient-to-b from-candosa-cream-light to-candosa-cream dark:from-gray-900 dark:to-gray-950">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
            </button>
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{customerName}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{language === 'en' ? 'Document Upload' : 'Carga de Documentos'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {(['en', 'es'] as const).map(lang => (
                <button key={lang} onClick={() => setLanguage(lang)} className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${language === lang ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>{lang.toUpperCase()}</button>
              ))}
            </div>
            <ThemeToggle />
            <div className="relative">
              <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center gap-2 hover:opacity-80">
                <div className="w-9 h-9 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-sm">
                  {customerName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <ChevronDown size={14} className="text-gray-600 dark:text-gray-400" />
              </button>
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{customerName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{contactInfo.email}</p>
                  </div>
                  <button onClick={() => setIsUserMenuOpen(false)} className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"><User size={14} />{language === 'en' ? 'My account' : 'Mi cuenta'}</button>
                  <button onClick={() => navigate(`/customer/${customerId}/v3`)} className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"><ArrowLeft size={14} />{language === 'en' ? 'Gestor view' : 'Vista gestor'}</button>
                  <div className="border-t border-gray-100 dark:border-gray-800 my-1" />
                  <button onClick={() => navigate('/')} className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"><LogOut size={14} />{language === 'en' ? 'Sign out' : 'Cerrar sesión'}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">

        {/* Attention banner */}
        {needsAttention.length > 0 && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
            <AlertCircle size={18} className="text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-orange-700 dark:text-orange-300">
                {language === 'en' ? `${needsAttention.length} document${needsAttention.length > 1 ? 's need' : ' needs'} your attention` : `${needsAttention.length} documento${needsAttention.length > 1 ? 's requieren' : ' requiere'} tu atención`}
              </p>
              <p className="text-xs text-orange-600 dark:text-orange-400 mt-0.5">
                {language === 'en' ? 'Our team has a question about some of your documents. Check the list below.' : 'Nuestro equipo tiene una consulta sobre algunos de tus documentos. Revisa la lista.'}
              </p>
            </div>
          </div>
        )}

        {/* Upload card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{language === 'en' ? 'Upload Invoices & Documents' : 'Subir Facturas y Documentos'}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{language === 'en' ? 'Upload your invoices, receipts, and bank statements for your quarterly tax filing.' : 'Sube tus facturas, justificantes y extractos bancarios para tu declaración trimestral.'}</p>
          </div>

          <div className="p-6 space-y-6">

            {/* Step 1: Activity (only if multi-activity) */}
            {multiActivity && (
              <div>
                <Step n={1} label={language === 'en' ? 'Which activity does this document belong to?' : '¿A qué actividad pertenece este documento?'} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activities.map((act, idx) => {
                    const color = ACT_COLORS[idx % ACT_COLORS.length];
                    const isSelected = selectedActivity === act.code;
                    const hasProjects = !!projectsByActivity[act.code];
                    return (
                      <button key={act.code} onClick={() => handleActivitySelect(act.code)}
                        className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${isSelected ? `${color.bg} ${color.border}` : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${isSelected ? color.bg + ' border ' + color.border : 'bg-gray-100 dark:bg-gray-700'}`}>
                          {hasProjects
                            ? <FolderOpen size={15} className={isSelected ? color.text : 'text-gray-400 dark:text-gray-500'} />
                            : <Layers size={15} className={isSelected ? color.text : 'text-gray-400 dark:text-gray-500'} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-sm font-semibold ${isSelected ? color.text : 'text-gray-900 dark:text-white'}`}>IAE {act.code}</span>
                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${isSelected ? color.bg + ' ' + color.text : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>{act.type}</span>
                            {hasProjects && <span className={`text-xs px-1.5 py-0.5 rounded font-medium flex items-center gap-1 ${isSelected ? color.bg + ' ' + color.text : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}><FolderOpen size={10} />{language === 'en' ? 'by project' : 'por proyecto'}</span>}
                            {isSelected && <CheckCircle2 size={14} className={color.text} />}
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-2">{act.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Project (only if selected activity has projects) */}
            {currentProjects && (
              <div>
                <Step n={multiActivity ? 2 : 1} label={language === 'en' ? 'Which project does this invoice belong to?' : '¿A qué proyecto pertenece esta factura?'} />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {currentProjects.map(proj => {
                    const isSelected = selectedProject === proj.id;
                    return (
                      <button key={proj.id} onClick={() => setSelectedProject(proj.id)}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border-2 transition-all text-left ${isSelected ? `${actColor.bg} ${actColor.border}` : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}>
                        <div className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${isSelected ? actColor.bg + ' border ' + actColor.border : 'bg-gray-100 dark:bg-gray-700'}`}>
                          <FolderOpen size={12} className={isSelected ? actColor.text : 'text-gray-400'} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium truncate ${isSelected ? actColor.text : 'text-gray-900 dark:text-white'}`}>{proj.name}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${proj.status === 'active' ? 'bg-emerald-500' : proj.status === 'paused' ? 'bg-amber-500' : 'bg-gray-400'}`} />
                            <span className="text-xs text-gray-400 dark:text-gray-500 capitalize">{proj.status}</span>
                            {isSelected && <CheckCircle2 size={12} className={actColor.text + ' ml-auto'} />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {currentProjects && selectedProject === '' && pendingFiles.length > 0 && (
                  <p className="mt-2 text-xs text-orange-600 dark:text-orange-400 flex items-center gap-1">
                    <AlertCircle size={12} /> {language === 'en' ? 'Please select a project before uploading.' : 'Selecciona un proyecto antes de subir.'}
                  </p>
                )}
              </div>
            )}

            {/* Context summary tag */}
            {selectedActData && (
              <div className={`flex items-start gap-2 text-xs px-3 py-2 rounded-lg ${actColor.bg} ${actColor.text} border ${actColor.border}`}>
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'en' ? 'Files will be assigned to' : 'Los archivos se asignarán a'}
                  {' '}<span className="font-semibold">IAE {selectedActData.code}</span>
                  {selectedProjData && <> → <span className="font-semibold flex-shrink-0 inline-flex items-center gap-1"><FolderOpen size={10} />{selectedProjData.name}</span></>}
                  {!selectedProjData && currentProjects && <span className="font-semibold text-orange-500"> ({language === 'en' ? 'select a project above' : 'selecciona un proyecto arriba'})</span>}
                </span>
              </div>
            )}

            {/* Drop zone */}
            <div>
              <Step n={multiActivity ? (currentProjects ? 3 : 2) : (currentProjects ? 2 : 1)} label={language === 'en' ? 'Select files to upload' : 'Selecciona los archivos'} />
              <div onDragOver={e => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all cursor-pointer py-10 px-6 ${isDragging ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-600 hover:bg-gray-50 dark:hover:bg-gray-700/30'}`}>
                <input ref={fileInputRef} type="file" multiple className="hidden" onChange={e => e.target.files && addFiles(Array.from(e.target.files))} accept=".pdf,.png,.jpg,.jpeg,.xml" />
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${isDragging ? 'bg-primary-100 dark:bg-primary-900/40' : 'bg-gray-100 dark:bg-gray-700'}`}>
                  <Upload size={22} className={isDragging ? 'text-primary-600' : 'text-gray-400 dark:text-gray-500'} />
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{language === 'en' ? 'Drop files here or click to browse' : 'Arrastra archivos aquí o haz clic para seleccionar'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PDF, PNG, JPG, XML — {language === 'en' ? 'up to 20 MB each' : 'máximo 20 MB por archivo'}</p>
              </div>
            </div>

            {/* Pending files */}
            {pendingFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {pendingFiles.length} {language === 'en' ? `file${pendingFiles.length > 1 ? 's' : ''} ready to upload` : `archivo${pendingFiles.length > 1 ? 's' : ''} listo${pendingFiles.length > 1 ? 's' : ''}`}
                </p>
                {pendingFiles.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
                    <FileText size={14} className="text-gray-400 flex-shrink-0" />
                    <span className="flex-1 text-sm text-gray-900 dark:text-white truncate">{f.name}</span>
                    <span className="text-xs text-gray-400">{f.size}</span>
                    {multiActivity && <span className={`text-xs px-2 py-0.5 rounded font-medium border ${actColor.bg} ${actColor.text} ${actColor.border}`}>IAE {selectedActivity}</span>}
                    {selectedProjData && <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded font-medium border ${actColor.bg} ${actColor.text} ${actColor.border}`}><FolderOpen size={10} />{selectedProjData.name}</span>}
                    <button onClick={() => setPendingFiles(prev => prev.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition-colors"><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}

            {/* Success */}
            {uploadSuccess && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                  {language === 'en'
                    ? `Uploaded successfully to IAE ${selectedActivity}${selectedProjData ? ` — ${selectedProjData.name}` : ''}. We'll review them shortly.`
                    : `Subido correctamente a IAE ${selectedActivity}${selectedProjData ? ` — ${selectedProjData.name}` : ''}. Lo revisaremos en breve.`}
                </p>
              </div>
            )}

            {/* Submit */}
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-gray-400 dark:text-gray-500">{language === 'en' ? 'Files will be reviewed by our team and assigned to your tax filing.' : 'Los archivos serán revisados y asignados a tu declaración.'}</p>
              <button onClick={handleSubmit} disabled={!canUpload}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-colors ${canUpload ? 'bg-primary-600 hover:bg-primary-700 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'}`}>
                <Upload size={15} />
                {language === 'en' ? `Upload${pendingFiles.length > 0 ? ` (${pendingFiles.length})` : ''}` : `Subir${pendingFiles.length > 0 ? ` (${pendingFiles.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>

        {/* Recent uploads */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">{language === 'en' ? 'Your Uploads' : 'Tus Documentos'}</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{language === 'en' ? 'Track the status of your uploaded documents' : 'Sigue el estado de tus documentos subidos'}</p>
            </div>

            {/* List filters */}
            <div className="flex items-center gap-2 flex-wrap">
              {multiActivity && (
                <>
                  <button onClick={() => { setFilterActivity('all'); setFilterProject('all'); }}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${filterActivity === 'all' ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white' : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                    {language === 'en' ? 'All' : 'Todas'}
                  </button>
                  {activities.map((act, idx) => {
                    const color = ACT_COLORS[idx % ACT_COLORS.length];
                    return (
                      <button key={act.code} onClick={() => { setFilterActivity(act.code); setFilterProject('all'); }}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${filterActivity === act.code ? `${color.bg} ${color.text} ${color.border}` : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${filterActivity === act.code ? color.dot : 'bg-gray-300 dark:bg-gray-500'}`} />
                        IAE {act.code}
                      </button>
                    );
                  })}
                </>
              )}
              {/* Project filter within selected activity */}
              {filterProjects && (
                <>
                  <span className="text-gray-300 dark:text-gray-600">·</span>
                  <button onClick={() => setFilterProject('all')}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${filterProject === 'all' ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                    <FolderOpen size={10} className="inline mr-1" />{language === 'en' ? 'All projects' : 'Todos'}
                  </button>
                  {filterProjects.map(proj => (
                    <button key={proj.id} onClick={() => setFilterProject(proj.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${filterProject === proj.id ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                      <FolderOpen size={10} />{proj.name}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          {filteredUploads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Plus size={24} className="text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-sm text-gray-400 dark:text-gray-500">{language === 'en' ? 'No documents uploaded yet' : 'Aún no hay documentos subidos'}</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredUploads.map(file => {
                const cs = CLIENT_STATUS[file.status]; const Icon = cs.icon;
                const isAction = file.status === 'client_review';
                const actIdx2 = activities.findIndex(a => a.code === file.activityCode);
                const color2 = ACT_COLORS[actIdx2 % ACT_COLORS.length];
                const projName = Object.values(projectsByActivity).flat().find(p => p.id === file.projectId)?.name;
                return (
                  <li key={file.id} className={`px-6 py-4 ${isAction ? 'bg-orange-50/50 dark:bg-orange-900/10' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 p-1.5 rounded-md flex-shrink-0 ${cs.bg}`}><FileText size={14} className={cs.color} /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{file.name}</p>
                          {isAction && <span className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400 font-medium"><AlertCircle size={11} />{language === 'en' ? 'Action needed' : 'Acción requerida'}</span>}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cs.bg} ${cs.color} ${cs.border}`}><Icon size={10} />{language === 'en' ? cs.label : cs.labelEs}</span>
                          {multiActivity && <span className={`px-1.5 py-0.5 rounded text-xs font-medium border ${color2.bg} ${color2.text} ${color2.border}`}>IAE {file.activityCode}</span>}
                          {projName && <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium border ${color2.bg} ${color2.text} ${color2.border}`}><FolderOpen size={10} />{projName}</span>}
                          <span className="text-xs text-gray-400 dark:text-gray-500">{formatDate(file.uploadDate)}</span>
                          <span className="text-xs text-gray-400 dark:text-gray-500">{file.size}</span>
                        </div>
                        {isAction && <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">{language === 'en' ? cs.description : cs.descriptionEs}</p>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};
