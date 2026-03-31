/**
 * InvoicePanels — shared components for CustomerDetailV2 and V3
 * DocTypeTabs, TaxResultsPanel, QuarterStepper
 */
import React, { useState, useMemo } from 'react';
import {
  ShoppingCart, ShoppingBag, Landmark, FileText as FileTextIcon,
  Receipt, Plus, Trash2, CheckCircle2, Send, Clock, FilePlus, UserRound,
  ChevronDown, ChevronRight, Calculator, type LucideIcon,
} from 'lucide-react';
import type { Invoice } from './CustomerDetailV2';

// ─── Doc type — first-level containers ────────────────────────────────────────
// Sales and Purchases are separate containers, both with activity/project filtering.
// Bank, payslips, other, altas are project-agnostic — no activity/project filtering.

export type DocType = 'sales' | 'purchases' | 'altas' | 'bank' | 'payslips' | 'other';

export const DOC_TYPE_MAP: Record<string, DocType> = {
  'Factura Emitida':       'sales',
  'Factura Recibida':      'purchases',
  'Alta IAE':              'altas',
  'Extracto Bancario':     'bank',
  'Nómina':                'payslips',
  'Justificante de Gasto': 'other',
};

const DOC_TYPE_CONFIG: Record<DocType, { label: string; labelEs: string; icon: LucideIcon }> = {
  sales:    { label: 'Sales',            labelEs: 'Ventas',      icon: Send },
  purchases:{ label: 'Purchases',        labelEs: 'Compras',     icon: ShoppingCart },
  altas:    { label: 'Registrations',    labelEs: 'Altas',       icon: FilePlus },
  bank:     { label: 'Bank statements',  labelEs: 'Extractos',   icon: Landmark },
  payslips: { label: 'Payslips',         labelEs: 'Nóminas',     icon: UserRound },
  other:    { label: 'Other documents',  labelEs: 'Otros docs',  icon: Receipt },
};

export const DOC_TYPE_ORDER: DocType[] = ['sales', 'purchases', 'altas', 'bank', 'payslips', 'other'];

export const filterByDocType = (invoices: Invoice[], docType: DocType): Invoice[] =>
  invoices.filter(inv => DOC_TYPE_MAP[inv.type] === docType);

export const filterByInvoiceSubType = (invoices: Invoice[], subType: InvoiceSubType): Invoice[] => {
  if (subType === 'all') return invoices;
  if (subType === 'sales') return invoices.filter(inv => inv.type === 'Factura Emitida');
  return invoices.filter(inv => inv.type === 'Factura Recibida');
};

// ─── DocTypeTabs — first-level container navigation ──────────────────────────

export const DocTypeTabs: React.FC<{
  invoices: Invoice[];
  active: DocType;
  onChange: (t: DocType) => void;
  language: 'en' | 'es';
}> = ({ invoices, active, onChange, language }) => (
  <div className="flex border-b border-gray-100 dark:border-gray-700 flex-shrink-0 overflow-x-auto">
    {DOC_TYPE_ORDER.map(type => {
      const cfg = DOC_TYPE_CONFIG[type];
      const Icon = cfg.icon;
      const count = invoices.filter(inv => DOC_TYPE_MAP[inv.type] === type).length;
      const isActive = active === type;
      return (
        <button key={type} onClick={() => onChange(type)}
          className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap flex-shrink-0 ${
            isActive
              ? 'text-gray-900 dark:text-white border-primary-500 bg-primary-50/50 dark:bg-primary-900/10'
              : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
          }`}>
          <Icon size={14} />
          {language === 'en' ? cfg.label : cfg.labelEs}
          {count > 0 && (
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
              isActive ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
            }`}>{count}</span>
          )}
        </button>
      );
    })}
  </div>
);

// ─── InvoiceSubTypePills — Sales / Purchases filter inside Invoices container ─

export const InvoiceSubTypePills: React.FC<{
  invoices: Invoice[];   // already scoped to the Invoices container
  active: InvoiceSubType;
  onChange: (t: InvoiceSubType) => void;
  language: 'en' | 'es';
}> = ({ invoices, active, onChange, language }) => {
  const salesCount     = invoices.filter(inv => inv.type === 'Factura Emitida').length;
  const purchasesCount = invoices.filter(inv => inv.type === 'Factura Recibida').length;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <button onClick={() => onChange('all')}
        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${active === 'all' ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
        {language === 'en' ? 'All' : 'Todas'} ({invoices.length})
      </button>
      <button onClick={() => onChange('sales')}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${active === 'sales' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-400 dark:border-emerald-600' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
        <ShoppingCart size={11} />{language === 'en' ? 'Sales' : 'Emitidas'} ({salesCount})
      </button>
      <button onClick={() => onChange('purchases')}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${active === 'purchases' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-400 dark:border-amber-600' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
        <ShoppingBag size={11} />{language === 'en' ? 'Purchases' : 'Recibidas'} ({purchasesCount})
      </button>
    </div>
  );
};

// ─── TaxResultsPanel ──────────────────────────────────────────────────────────

interface TaxForm { id: string; modelo: string; informative: boolean; amount: number }

const DEFAULT_FORMS: TaxForm[] = [
  { id: 'f303', modelo: '303', informative: false, amount: 0 },
  { id: 'f130', modelo: '130', informative: false, amount: 0 },
  { id: 'f390', modelo: '390', informative: true,  amount: 0 },
  { id: 'f347', modelo: '347', informative: true,  amount: 0 },
];

const ALL_MODELOS = ['111', '115', '123', '130', '131', '180', '190', '202', '303', '347', '349', '390'];

type TaxStatus = 'processing' | 'draft' | 'sent' | 'confirmed';

const TAX_STATUS_CONFIG: Record<TaxStatus, { label: string; labelEs: string; color: string; bg: string; border: string; icon: LucideIcon }> = {
  processing: { label: 'Processing…', labelEs: 'Procesando…', color: 'text-blue-600 dark:text-blue-400',    bg: 'bg-blue-50 dark:bg-blue-900/20',    border: 'border-blue-200 dark:border-blue-800',    icon: Clock },
  draft:      { label: 'Draft',       labelEs: 'Borrador',    color: 'text-amber-600 dark:text-amber-400',  bg: 'bg-amber-50 dark:bg-amber-900/20',  border: 'border-amber-200 dark:border-amber-800',  icon: FileTextIcon },
  sent:       { label: 'Sent',        labelEs: 'Enviado',     color: 'text-purple-600 dark:text-purple-400',bg: 'bg-purple-50 dark:bg-purple-900/20',border: 'border-purple-200 dark:border-purple-800',icon: Send },
  confirmed:  { label: 'Confirmed',   labelEs: 'Confirmado',  color: 'text-emerald-600 dark:text-emerald-400',bg: 'bg-emerald-50 dark:bg-emerald-900/20',border: 'border-emerald-200 dark:border-emerald-800',icon: CheckCircle2 },
};

export const TaxResultsPanel: React.FC<{
  language: 'en' | 'es';
  compact?: boolean;
  /** Remove card border/background — for embedding inside another panel */
  flat?: boolean;
  /** Hide collapse toggle and keep content always open */
  collapsible?: boolean;
}> = ({ language, compact = false, flat = false, collapsible = true }) => {
  const [forms, setForms]       = useState<TaxForm[]>(DEFAULT_FORMS);
  const [status, setStatus]     = useState<TaxStatus>('processing');
  const [notes, setNotes]       = useState('');
  const [adding, setAdding]     = useState(false);
  const [newModelo, setNewModelo] = useState('');
  const [isOpen, setIsOpen]     = useState(true);

  const total = useMemo(() =>
    forms.filter(f => !f.informative).reduce((sum, f) => sum + f.amount, 0), [forms]);

  const statusCfg = TAX_STATUS_CONFIG[status];
  const StatusIcon = statusCfg.icon;

  const updateAmount = (id: string, raw: string) => {
    const val = parseFloat(raw) || 0;
    setForms(prev => prev.map(f => f.id === id ? { ...f, amount: val } : f));
  };

  const removeForm = (id: string) => setForms(prev => prev.filter(f => f.id !== id));

  const addForm = () => {
    if (!newModelo) return;
    setForms(prev => [...prev, { id: `f${newModelo}-${Date.now()}`, modelo: newModelo, informative: false, amount: 0 }]);
    setNewModelo(''); setAdding(false);
  };

  const cycleStatus = () => {
    const order: TaxStatus[] = ['processing', 'draft', 'sent', 'confirmed'];
    setStatus(prev => order[(order.indexOf(prev) + 1) % order.length]);
  };

  const isExpanded = !collapsible || isOpen;

  const headerContent = (
    <div className="flex items-center gap-2">
      <Calculator size={16} className="text-gray-500 dark:text-gray-400" />
      <span className="text-sm font-semibold text-gray-900 dark:text-white">{language === 'en' ? 'Tax Results' : 'Resultados Fiscales'}</span>
      <button onClick={e => { e.stopPropagation(); cycleStatus(); }}
        className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border transition-colors ${statusCfg.bg} ${statusCfg.color} ${statusCfg.border}`}>
        <StatusIcon size={10} />
        {language === 'en' ? statusCfg.label : statusCfg.labelEs}
      </button>
    </div>
  );

  return (
    <div className={flat ? 'flex flex-col h-full' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden flex-shrink-0'}>
      {/* Header */}
      {collapsible ? (
        <button onClick={() => setIsOpen(o => !o)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
          {headerContent}
          {isOpen ? <ChevronDown size={14} className="text-gray-400" /> : <ChevronRight size={14} className="text-gray-400" />}
        </button>
      ) : (
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          {headerContent}
        </div>
      )}

      {isExpanded && (
        <div className={`${flat ? 'flex-1 overflow-y-auto' : 'border-t border-gray-100 dark:border-gray-700'} ${compact ? 'px-4 py-3' : 'px-4 py-4'} space-y-3`}>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {language === 'en'
              ? 'These details will be shared with the client to obtain their formal approval.'
              : 'Estos datos se compartirán con el cliente para obtener su aprobación formal.'}
          </p>

          {/* Total a pagar */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{language === 'en' ? 'Total to pay' : 'Total a pagar'}</label>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
              <span className="text-xs text-gray-500 dark:text-gray-400">€</span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Forms list */}
          <div className="space-y-2">
            {forms.map(form => (
              <div key={form.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    Mod.{form.modelo}
                    {form.informative && (
                      <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600">
                        {language === 'en' ? 'Informative' : 'Informativo'}
                      </span>
                    )}
                  </label>
                  <button onClick={() => removeForm(form.id)} className="ml-auto text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition-colors p-0.5 rounded">
                    <Trash2 size={12} />
                  </button>
                </div>
                {!form.informative && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 focus-within:border-primary-400 dark:focus-within:border-primary-600 transition-colors">
                    <span className="text-xs text-gray-400">€</span>
                    <input
                      type="number" step="0.01" value={form.amount || ''} placeholder="0.00"
                      onChange={e => updateAmount(form.id, e.target.value)}
                      className="flex-1 text-sm text-gray-900 dark:text-white bg-transparent outline-none min-w-0"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add form */}
          {adding ? (
            <div className="flex items-center gap-2">
              <select value={newModelo} onChange={e => setNewModelo(e.target.value)}
                className="flex-1 text-xs px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:border-primary-400 dark:focus:border-primary-600">
                <option value="">{language === 'en' ? 'Select modelo…' : 'Seleccionar modelo…'}</option>
                {ALL_MODELOS.filter(m => !forms.find(f => f.modelo === m)).map(m => <option key={m} value={m}>Mod.{m}</option>)}
              </select>
              <button onClick={addForm} disabled={!newModelo} className="px-3 py-1.5 text-xs font-medium bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-40">OK</button>
              <button onClick={() => setAdding(false)} className="px-2 py-1.5 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">✕</button>
            </div>
          ) : (
            <button onClick={() => setAdding(true)}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-xs font-medium text-gray-500 dark:text-gray-400 hover:border-primary-400 dark:hover:border-primary-600 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              <Plus size={13} />{language === 'en' ? 'Add form' : 'Añadir modelo'}
            </button>
          )}

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700 dark:text-gray-300">{language === 'en' ? 'Notes' : 'Notas'}</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={compact ? 2 : 3}
              placeholder={language === 'en' ? 'Add results explanations…' : 'Añadir explicaciones sobre los resultados…'}
              className="w-full text-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:border-primary-400 dark:focus:border-primary-600 resize-none transition-colors" />
          </div>
        </div>
      )}
    </div>
  );
};

// ─── QuarterStepper ──────────────────────────────────────────────────────────

type StepStatus = 'complete' | 'active' | 'pending';

interface QuarterStep { label: string; labelEs: string; desc: string; descEs: string; status: StepStatus }

const QUARTER_STEPS: QuarterStep[] = [
  { label: 'Document upload',                    labelEs: 'Carga de documentos',      desc: 'Client uploads documents. Due Jul 10.',                           descEs: 'El cliente carga documentos. Límite: 10 jul.',         status: 'complete' },
  { label: 'Processing & results sharing',       labelEs: 'Procesado y resultados',   desc: 'Send results once reviews and calculations are complete.',        descEs: 'Envía resultados cuando las revisiones estén listas.', status: 'active' },
  { label: 'Client results confirmation',        labelEs: 'Confirmación del cliente', desc: 'Pending client confirmation.',                                    descEs: 'Pendiente de confirmación del cliente.',               status: 'pending' },
  { label: 'Form filing',                        labelEs: 'Presentación de modelos',  desc: 'Confirm once all items from the checklist are complete.',         descEs: 'Confirma cuando todos los ítems del checklist estén OK.',status: 'pending' },
];

export const QuarterStepper: React.FC<{ language: 'en' | 'es' }> = ({ language }) => (
  <div className="grid grid-cols-4 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
    {QUARTER_STEPS.map((step, idx) => (
      <div key={idx} className={`px-4 py-3 border-l first:border-l-0 border-gray-100 dark:border-gray-700 ${step.status === 'active' ? 'border-t-2 border-t-primary-500' : step.status === 'complete' ? 'border-t-2 border-t-emerald-500' : 'border-t-2 border-t-transparent'}`}>
        <div className="flex items-center gap-2 mb-1">
          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${step.status === 'complete' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : step.status === 'active' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'}`}>
            {step.status === 'complete' ? '✓' : idx + 1}
          </div>
          <p className={`text-xs font-semibold ${step.status === 'active' ? 'text-gray-900 dark:text-white' : step.status === 'complete' ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-400 dark:text-gray-500'}`}>
            {language === 'en' ? step.label : step.labelEs}
          </p>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-snug">
          {language === 'en' ? step.desc : step.descEs}
        </p>
      </div>
    ))}
  </div>
);
