import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Type, LayoutGrid, List, Upload, CreditCard, Info,
  XCircle, AlertCircle, MessageSquare, ExternalLink, FileText,
  ChevronDown, ChevronRight as ChevronRightIcon, Layers, GitBranch,
} from 'lucide-react';
import { waStepDefs } from './waStepDefinitions';
import { sociosStepDefs } from './sociosStepDefs';
import { softStepDefs } from './softStepDefs';
import { computeWaSociosSteps, computeWaSoftSteps } from './computeWaSteps';
import { getFlowDef } from './flowDefinitions';
import {
  type WaInputDef, type WaExchange, type Lang,
  type WaFlowComponent,
} from './types';
import { type WaStepDefG } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFd = Record<string, any>;
const EMPTY_FD: AnyFd = {};

/* ─── Flow tabs ───────────────────────────────────────────────────────────── */

type FlowTab = 'main' | 'socios' | 'soft';

const FLOW_TABS: { id: FlowTab; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: 'main',   label: 'Main Onboarding', icon: <MessageSquare size={14} />, desc: 'New & existing clients — all plans' },
  { id: 'socios', label: 'Socios',          icon: <LayoutGrid size={14} />,    desc: 'Invited shareholders flow' },
  { id: 'soft',   label: 'Soft Onboarding', icon: <Layers size={14} />,        desc: 'Liberfy migration flow' },
];

/* ─── Plan variants for the wa-plan-data selector ────────────────────────── */

const PLAN_VARIANTS = [
  { id: 'alta-autonomo',     label: 'New Autónomo',      flowId: 'new-auto-data',      activeCls: 'bg-emerald-600 border-emerald-600 text-white', dotCls: 'bg-emerald-500' },
  { id: 'existing-autonomo', label: 'Existing Autónomo', flowId: 'existing-auto-data', activeCls: 'bg-blue-600 border-blue-600 text-white',     dotCls: 'bg-blue-500' },
  { id: 'alta-sl',           label: 'New SL',            flowId: 'new-sl-data',        activeCls: 'bg-violet-600 border-violet-600 text-white', dotCls: 'bg-violet-500' },
  { id: 'existing-sl',       label: 'Existing SL',       flowId: 'existing-sl-data',   activeCls: 'bg-orange-500 border-orange-500 text-white', dotCls: 'bg-orange-400' },
];

/* ─── Input type metadata ─────────────────────────────────────────────────── */

const INPUT_META: Record<string, { icon: React.ReactNode; label: string; cls: string }> = {
  text:               { icon: <Type size={10} />,         label: 'Text input',    cls: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300' },
  buttons:            { icon: <LayoutGrid size={10} />,   label: 'Quick replies', cls: 'bg-[#e8f8ef] dark:bg-[#25D366]/20 text-[#128c5e] dark:text-[#25D366]' },
  list:               { icon: <List size={10} />,         label: 'List message',  cls: 'bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-300' },
  'file-upload':      { icon: <Upload size={10} />,       label: 'File upload',   cls: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300' },
  payment:            { icon: <CreditCard size={10} />,   label: 'Payment',       cls: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300' },
  info:               { icon: <Info size={10} />,         label: 'Info CTA',      cls: 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-300' },
  terminal:           { icon: <XCircle size={10} />,      label: 'Terminal',      cls: 'bg-rose-50 dark:bg-rose-900/30 text-rose-500 dark:text-rose-300' },
  'link-cta':         { icon: <ExternalLink size={10} />, label: 'Link CTA',      cls: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300' },
  'document-request': { icon: <FileText size={10} />,     label: 'Doc request',   cls: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300' },
  'wa-flow':          { icon: <Layers size={10} />,       label: 'WA Flow',       cls: 'bg-[#e8f8ef] dark:bg-[#25D366]/30 text-[#128c5e] dark:text-[#25D366] font-semibold' },
  'checkbox-group':   { icon: <LayoutGrid size={10} />,   label: 'Checkboxes',    cls: 'bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-300' },
  'multi-text':       { icon: <Type size={10} />,         label: 'Multi-text',    cls: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300' },
  calendar:           { icon: <Info size={10} />,         label: 'Calendar',      cls: 'bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300' },
};

function InputTypeBadge({ type }: { type: WaInputDef['type'] }) {
  const m = INPUT_META[type] ?? { icon: null, label: type, cls: 'bg-gray-100 text-gray-500' };
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${m.cls}`}>
      {m.icon}{m.label}
    </span>
  );
}

/* ─── WA Flow panel ───────────────────────────────────────────────────────── */

const FLOW_COMP_META: Record<string, { label: string; cls: string }> = {
  TextInput:    { label: 'Text',     cls: 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400' },
  DatePicker:   { label: 'Date',     cls: 'bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400' },
  RadioButtons: { label: 'Radio',    cls: 'bg-[#e8f8ef] dark:bg-[#25D366]/20 text-[#128c5e] dark:text-[#25D366]' },
  Checkboxes:   { label: 'Check',    cls: 'bg-violet-50 dark:bg-violet-900/30 text-violet-500 dark:text-violet-400' },
  Dropdown:     { label: 'Select',   cls: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' },
  OptIn:        { label: 'Opt-in',   cls: 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400' },
  TextBody:     { label: 'Text',     cls: 'bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500' },
  TextCaption:  { label: 'Caption',  cls: 'bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500' },
};

function FlowComponentRow({ comp }: { comp: WaFlowComponent }) {
  if (comp.type === 'TextBody' || comp.type === 'TextCaption') return null;
  const meta = FLOW_COMP_META[comp.type] ?? { label: comp.type, cls: 'bg-gray-100 text-gray-500' };
  return (
    <div className="flex items-start gap-2 px-2 py-1.5 rounded-lg bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide shrink-0 mt-0.5 ${meta.cls}`}>
        {meta.label}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-gray-800 dark:text-gray-200 font-medium">
            {'label' in comp ? comp.label : ''}
          </span>
          {'required' in comp && comp.required && (
            <span className="text-[9px] text-red-400 font-semibold">required</span>
          )}
        </div>
        {(comp.type === 'RadioButtons' || comp.type === 'Checkboxes') && (
          <div className="flex flex-wrap gap-1 mt-1">
            {comp.options.map(opt => (
              <span key={opt.id} className="text-[10px] px-1.5 py-0.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-mono">
                {opt.title}
              </span>
            ))}
            {comp.type === 'RadioButtons' && comp.routing && (
              <span className="text-[9px] text-amber-500 dark:text-amber-400 font-semibold ml-1">→ conditional routing</span>
            )}
          </div>
        )}
        {comp.type === 'Dropdown' && (
          <div className="flex flex-wrap gap-1 mt-1">
            {comp.options.map(opt => (
              <span key={opt.id} className="text-[10px] px-1.5 py-0.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-mono">
                {opt.title}
              </span>
            ))}
          </div>
        )}
        {'helperText' in comp && comp.helperText && (
          <p className="text-[9px] text-gray-400 dark:text-gray-500 mt-0.5">{comp.helperText}</p>
        )}
        {'inputType' in comp && comp.inputType && comp.inputType !== 'text' && (
          <span className="text-[9px] text-gray-400 dark:text-gray-500 font-mono block mt-0.5">type: {comp.inputType}</span>
        )}
      </div>
    </div>
  );
}

function WaFlowPanel({ flowId, lang }: { flowId: string; lang: Lang }) {
  const [expandedScreen, setExpandedScreen] = useState<string | null>(null);
  const flow = getFlowDef(flowId, lang);
  if (!flow) return (
    <div className="mt-2 px-2 py-1.5 bg-gray-50 dark:bg-gray-800 rounded text-[10px] text-gray-400">Flow not found: {flowId}</div>
  );
  return (
    <div className="mt-2.5 rounded-xl border border-[#25D366]/30 overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 bg-[#e8f8ef] dark:bg-[#25D366]/10 border-b border-[#25D366]/20">
        <Layers size={12} className="text-[#128c5e] dark:text-[#25D366]" />
        <span className="text-[11px] font-semibold text-[#128c5e] dark:text-[#25D366]">{flow.name}</span>
        <span className="ml-auto text-[10px] text-[#128c5e]/60 dark:text-[#25D366]/60">{flow.screens.length} screens</span>
      </div>
      {flow.description && (
        <div className="px-3 py-1.5 bg-[#f2fcf6] dark:bg-[#25D366]/5 border-b border-[#25D366]/10">
          <p className="text-[10px] text-[#128c5e]/70 dark:text-[#25D366]/70 leading-snug">{flow.description}</p>
        </div>
      )}
      <div className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
        {flow.screens.map((screen, si) => {
          const isOpen = expandedScreen === screen.id;
          const inputComps  = screen.components.filter(c => c.type !== 'TextBody' && c.type !== 'TextCaption');
          const infoComps   = screen.components.filter(c => c.type === 'TextBody' || c.type === 'TextCaption');
          return (
            <div key={screen.id}>
              <button onClick={() => setExpandedScreen(isOpen ? null : screen.id)}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left">
                <span className="w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-[9px] font-semibold text-gray-500 shrink-0">{si + 1}</span>
                <span className="text-[11px] font-semibold text-gray-800 dark:text-gray-200 flex-1">{screen.title}</span>
                {screen.terminal && <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Submit</span>}
                <span className="text-[9px] text-gray-400">{inputComps.length} fields</span>
                {isOpen ? <ChevronDown size={12} className="text-gray-400 shrink-0" /> : <ChevronRightIcon size={12} className="text-gray-400 shrink-0" />}
              </button>
              {isOpen && (
                <div className="px-3 pb-3 flex flex-col gap-1.5 bg-gray-50/60 dark:bg-gray-800/30">
                  {infoComps.map((comp, i) => (
                    <p key={i} className="text-[10px] text-gray-500 italic leading-snug pt-1">{(comp as { text: string }).text}</p>
                  ))}
                  {inputComps.map((comp, i) => <FlowComponentRow key={i} comp={comp} />)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Input detail renderer ───────────────────────────────────────────────── */

function InputDetail({ input, lang }: { input: WaInputDef; lang: Lang }) {
  switch (input.type) {
    case 'text':
      return (
        <div className="mt-2 flex flex-col gap-1">
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <span className="text-[11px] text-gray-400 font-mono flex-1 truncate">{input.placeholder}</span>
            <span className="text-[9px] text-gray-300">placeholder</span>
          </div>
          {input.validation && (
            <div className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400">
              <AlertCircle size={9} /><span className="font-mono">{input.validation.source}</span>
              {input.errorMsg && <span className="text-gray-400 ml-1">— "{input.errorMsg}"</span>}
            </div>
          )}
        </div>
      );

    case 'buttons':
      return (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {input.options.map(opt => (
            <div key={opt.value} className="flex flex-col">
              <span className="px-2.5 py-1 rounded-xl border border-[#25D366] text-[#128c5e] dark:text-[#25D366] text-[11px] font-medium bg-white dark:bg-gray-900">
                {opt.label}
              </span>
              <span className="text-[9px] text-gray-300 font-mono pl-1 mt-0.5">{opt.value}</span>
            </div>
          ))}
        </div>
      );

    case 'list':
      return (
        <div className="mt-2 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center gap-1.5">
            <List size={10} className="text-gray-400" />
            <span className="text-[10px] font-semibold text-gray-500">{input.title}</span>
            <span className="ml-auto text-[9px] text-gray-400">max 24 chars/title</span>
          </div>
          {input.items.map((item, i) => (
            <div key={item.value} className={`flex items-center gap-2 px-2.5 py-1.5 bg-white dark:bg-gray-900 ${i < input.items.length - 1 ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}>
              <div className="flex-1">
                <span className="text-[11px] text-gray-900 dark:text-gray-100">{item.label}</span>
                {item.sublabel && <span className="text-[10px] text-gray-400 ml-2">— {item.sublabel}</span>}
              </div>
              <span className="text-[9px] font-mono text-gray-300">{item.value}</span>
            </div>
          ))}
        </div>
      );

    case 'link-cta':
      return (
        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-blue-200 dark:border-blue-700/50 text-blue-600 dark:text-blue-400 text-[11px] font-medium bg-blue-50 dark:bg-blue-900/20">
          <ExternalLink size={11} />{input.label}
          {input.url && <span className="text-[9px] font-mono text-blue-400/60 ml-1">{input.url}</span>}
        </div>
      );

    case 'document-request':
      return (
        <div className="mt-2 flex flex-col gap-1">
          <div className="flex items-center gap-2 px-2.5 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-700/40">
            <FileText size={11} className="text-amber-500 shrink-0" />
            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">{input.docLabel}</span>
          </div>
          <div className="flex flex-col gap-0.5 pl-1">
            {input.instructions.map((inst, i) => (
              <span key={i} className="text-[10px] text-gray-500 leading-snug">{inst}</span>
            ))}
          </div>
          <p className="text-[9px] text-gray-400 italic mt-0.5">⚠️ No OCR — reviewed manually by Candosa team</p>
        </div>
      );

    case 'wa-flow':
      return <WaFlowPanel flowId={input.flowId} lang={lang} />;

    case 'info':
      return (
        <div className="mt-2">
          <span className="inline-flex px-2.5 py-1 rounded-xl border border-[#25D366] text-[#128c5e] dark:text-[#25D366] text-[11px] font-medium bg-white dark:bg-gray-900">
            {input.actionLabel}
          </span>
        </div>
      );

    case 'terminal':
      return input.actionLabel ? (
        <div className="mt-2">
          <span className="inline-flex px-2.5 py-1 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-400 text-[11px] opacity-60">{input.actionLabel}</span>
        </div>
      ) : (
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-rose-400">
          <XCircle size={10} /> End of conversation
        </div>
      );

    default:
      return null;
  }
}

/* ─── Exchange row ────────────────────────────────────────────────────────── */

function ExchangeRow({ exch, index, lang }: { exch: WaExchange; index: number; lang: Lang }) {
  const isConditional = !!exch.shouldSkip;
  const isTemplate    = exch.messageType === 'template';
  return (
    <div className={`relative pl-4 border-l-2 ${isConditional ? 'border-amber-300 dark:border-amber-600/60' : 'border-gray-200 dark:border-gray-700'}`}>
      <div className="flex items-center flex-wrap gap-1.5 mb-2">
        <span className="text-[10px] font-mono text-gray-300 dark:text-gray-600">#{index}</span>
        {isTemplate && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide"
            style={{ background: '#FFF3CD', color: '#856404' }}>Template</span>
        )}
        <InputTypeBadge type={exch.input.type} />
        {isConditional && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-700/50">
            <AlertCircle size={9} />Conditional
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5 mb-2.5">
        {exch.messages.map((msg, i) => (
          <div key={i} className="self-start px-3 py-2 bg-white dark:bg-gray-800 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 dark:border-gray-700 text-[12px] text-gray-900 dark:text-gray-100 leading-relaxed whitespace-pre-line max-w-md">
            {msg}
          </div>
        ))}
      </div>
      <InputDetail input={exch.input} lang={lang} />
    </div>
  );
}

/* ─── Step card (standalone — no path/index needed) ──────────────────────── */

function StepCard({ stepId, def, fd, lang }: {
  stepId: string;
  def: WaStepDefG<string> | undefined;
  fd: AnyFd;
  lang: Lang;
}) {
  if (!def) return null;
  const exchanges   = def.getExchanges(fd, lang);
  const hasTemplate = exchanges.some(e => e.messageType === 'template');
  return (
    <div id={`step-${stepId}`} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden scroll-mt-28">
      <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-gray-100 dark:border-gray-800">
        <span className="font-mono text-[13px] font-semibold text-gray-900 dark:text-white">{stepId}</span>
        {hasTemplate && (
          <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded"
            style={{ background: '#FFF3CD', color: '#856404' }}>Template</span>
        )}
        <span className="ml-auto text-[10px] text-gray-300 dark:text-gray-600 font-mono">{exchanges.length} exchange{exchanges.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="px-4 py-4 flex flex-col gap-5">
        {exchanges.map((exch, i) => <ExchangeRow key={i} exch={exch} index={i + 1} lang={lang} />)}
      </div>
    </div>
  );
}

/* ─── Layout primitives ───────────────────────────────────────────────────── */

function PhaseHeader({ label, sublabel }: { label: string; sublabel?: string }) {
  return (
    <div className="flex items-center gap-3 pt-2 pb-1">
      <div className="h-px w-6 bg-gray-300 dark:bg-gray-700" />
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">{label}</span>
        {sublabel && <span className="text-[10px] text-gray-300 dark:text-gray-600">{sublabel}</span>}
      </div>
      <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
    </div>
  );
}

/** A branch that exits the main flow (terminal). Collapsible. */
function BranchExit({ condition, terminalLabel = '→ END', children }: {
  condition: string;
  terminalLabel?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative ml-4">
      {/* Connecting line */}
      <div className="absolute -left-4 top-3.5 w-4 h-px bg-rose-300 dark:bg-rose-700/60" />
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 mb-2 group"
      >
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 text-rose-600 dark:text-rose-400 text-[11px] font-semibold transition-colors group-hover:bg-rose-100 dark:group-hover:bg-rose-900/30">
          <GitBranch size={10} />
          {condition}
        </span>
        <span className="text-[10px] font-bold text-rose-400 dark:text-rose-500 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 px-1.5 py-0.5 rounded">{terminalLabel}</span>
        {open
          ? <ChevronDown size={12} className="text-rose-400 shrink-0" />
          : <ChevronRightIcon size={12} className="text-rose-400 shrink-0" />}
        <span className="text-[10px] text-gray-400 ml-1">{open ? 'collapse' : 'expand'}</span>
      </button>
      {open && (
        <div className="ml-2 pl-3 border-l-2 border-rose-200 dark:border-rose-800/50 flex flex-col gap-3 mb-2">
          {children}
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-rose-200 dark:bg-rose-800/40" />
            <span className="text-[10px] font-bold text-rose-400 dark:text-rose-500 uppercase tracking-wide">Conversation ends here</span>
            <div className="h-px flex-1 bg-rose-200 dark:bg-rose-800/40" />
          </div>
        </div>
      )}
    </div>
  );
}

/** An optional step that only appears under certain conditions. */
function ConditionalStep({ condition, children }: { condition: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative ml-4">
      <div className="absolute -left-4 top-3.5 w-4 h-px border-t-2 border-dashed border-amber-300 dark:border-amber-600/60" />
      <button onClick={() => setOpen(o => !o)} className="flex items-center gap-2 mb-2 group">
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 text-amber-700 dark:text-amber-400 text-[11px] font-semibold transition-colors group-hover:bg-amber-100 dark:group-hover:bg-amber-900/30">
          <AlertCircle size={10} />
          {condition}
        </span>
        {open
          ? <ChevronDown size={12} className="text-amber-400 shrink-0" />
          : <ChevronRightIcon size={12} className="text-amber-400 shrink-0" />}
      </button>
      {open && (
        <div className="ml-2 pl-3 border-l-2 border-dashed border-amber-200 dark:border-amber-800/50 flex flex-col gap-3 mb-2">
          {children}
        </div>
      )}
    </div>
  );
}

/* ─── Main flow content (structured tree) ────────────────────────────────── */

function findMainDef(id: string): WaStepDefG<string> | undefined {
  return waStepDefs.find(d => d.id === id) as WaStepDefG<string> | undefined;
}

function MainFlowContent({ lang }: { lang: Lang }) {
  const [planId, setPlanId] = useState('alta-autonomo');
  const planFd = { region: 'comun', plan: planId };

  return (
    <div className="flex flex-col gap-3">

      {/* ── Entry ───────────────────────────── */}
      <PhaseHeader label="Entry" />
      <StepCard stepId="wa-welcome" def={findMainDef('wa-welcome')} fd={EMPTY_FD} lang={lang} />
      <StepCard stepId="wa-region"  def={findMainDef('wa-region')}  fd={EMPTY_FD} lang={lang} />

      <BranchExit condition="If region = Navarra">
        <StepCard stepId="wa-region-refused" def={findMainDef('wa-region-refused')} fd={{ region: 'navarra' }} lang={lang} />
      </BranchExit>

      {/* ── Plan selection ──────────────────── */}
      <PhaseHeader label="Plan selection" />
      <StepCard stepId="wa-plan" def={findMainDef('wa-plan')} fd={{ region: 'comun' }} lang={lang} />

      <BranchExit condition="If País Vasco + SL plan">
        <StepCard stepId="wa-plan-refused" def={findMainDef('wa-plan-refused')} fd={{ region: 'pais-vasco', plan: 'existing-sl' }} lang={lang} />
      </BranchExit>

      {/* ── Payment & onboarding ────────────── */}
      <PhaseHeader label="Payment & onboarding" />
      <StepCard stepId="wa-payment"      def={findMainDef('wa-payment')}      fd={planFd}    lang={lang} />
      <StepCard stepId="wa-hub"          def={findMainDef('wa-hub')}          fd={EMPTY_FD}  lang={lang} />
      <StepCard stepId="wa-personal-info" def={findMainDef('wa-personal-info')} fd={EMPTY_FD} lang={lang} />
      <StepCard stepId="wa-doc-id"       def={findMainDef('wa-doc-id')}       fd={EMPTY_FD}  lang={lang} />

      <ConditionalStep condition="If married + gananciales regime">
        <StepCard stepId="wa-spouse-doc" def={findMainDef('wa-spouse-doc')} fd={{ isMarried: true, maritalRegime: 'gananciales' }} lang={lang} />
      </ConditionalStep>

      {/* ── Plan-specific data ──────────────── */}
      <PhaseHeader label="Plan-specific data" sublabel="— varies by plan" />

      {/* Plan picker */}
      <div className="flex items-center gap-1.5 flex-wrap px-1">
        <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 mr-0.5">Plan:</span>
        {PLAN_VARIANTS.map(v => (
          <button
            key={v.id}
            onClick={() => setPlanId(v.id)}
            className={`shrink-0 flex items-center gap-1.5 px-2.5 h-7 rounded-full text-[11px] font-semibold transition-colors border ${
              planId === v.id ? v.activeCls : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400'
            }`}
          >
            {planId === v.id && <span className={`w-1.5 h-1.5 rounded-full bg-white opacity-80 shrink-0`} />}
            {v.label}
          </button>
        ))}
      </div>
      <StepCard stepId="wa-plan-data" def={findMainDef('wa-plan-data')} fd={{ plan: planId }} lang={lang} />

      {/* ── Completion ──────────────────────── */}
      <PhaseHeader label="Completion" />
      <StepCard stepId="wa-summary"  def={findMainDef('wa-summary')}  fd={{ ...planFd, firstName: 'María', email: 'maria@example.com', iban: 'ES9121000418450200051332', socialSecurity: '281234567890' }} lang={lang} />
      <StepCard stepId="wa-complete" def={findMainDef('wa-complete')} fd={{ firstName: 'María' }} lang={lang} />
    </div>
  );
}

/* ─── Simple flow content (Socios & Soft) ────────────────────────────────── */

function SimpleFlowContent({ defs, steps, lang }: {
  defs: WaStepDefG<string>[];
  steps: string[];
  lang: Lang;
}) {
  return (
    <div className="flex flex-col gap-3">
      {steps.map((stepId, i) => {
        const def = defs.find(d => d.id === stepId);
        return (
          <div key={stepId}>
            {(i === 0 || stepId.includes('complete')) && (
              <PhaseHeader label={stepId.includes('complete') ? 'Completion' : 'Flow'} />
            )}
            <StepCard stepId={stepId} def={def} fd={EMPTY_FD} lang={lang} />
          </div>
        );
      })}
    </div>
  );
}

/* ─── Sidebar ─────────────────────────────────────────────────────────────── */

function SidebarNavItem({ id, label, isTemplate, isBranch, isConditional, indent = false }: {
  id: string; label?: string; isTemplate?: boolean; isBranch?: boolean; isConditional?: boolean; indent?: boolean;
}) {
  return (
    <a
      href={`#step-${id}`}
      className={`flex items-center gap-2 px-2 py-1 rounded-lg text-[11px] group transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${indent ? 'ml-4' : ''}`}
    >
      {isBranch && <GitBranch size={9} className="text-rose-400 shrink-0" />}
      {isConditional && <AlertCircle size={9} className="text-amber-400 shrink-0" />}
      {!isBranch && !isConditional && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isTemplate ? 'bg-amber-400' : 'bg-gray-400 dark:bg-gray-600'}`} />}
      <span className={`font-mono truncate ${isBranch ? 'text-rose-500 dark:text-rose-400' : isConditional ? 'text-amber-600 dark:text-amber-400' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white'}`}>
        {label ?? id}
      </span>
      {isTemplate && !isBranch && (
        <span className="ml-auto text-[8px] font-bold uppercase px-1 py-0.5 rounded" style={{ background: '#FFF3CD', color: '#856404' }}>T</span>
      )}
    </a>
  );
}

function SidebarSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <div className="px-2 pt-3 pb-0.5">
        <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 dark:text-gray-600">{label}</span>
      </div>
      {children}
    </div>
  );
}

function MainFlowSidebar() {
  return (
    <nav className="flex flex-col">
      <SidebarSection label="Entry">
        <SidebarNavItem id="wa-welcome" isTemplate />
        <SidebarNavItem id="wa-region" />
        <SidebarNavItem id="wa-region-refused" label="wa-region-refused" isBranch indent />
      </SidebarSection>
      <SidebarSection label="Plan selection">
        <SidebarNavItem id="wa-plan" />
        <SidebarNavItem id="wa-plan-refused" label="wa-plan-refused" isBranch indent />
      </SidebarSection>
      <SidebarSection label="Payment & onboarding">
        <SidebarNavItem id="wa-payment" isTemplate />
        <SidebarNavItem id="wa-hub" />
        <SidebarNavItem id="wa-personal-info" />
        <SidebarNavItem id="wa-doc-id" />
        <SidebarNavItem id="wa-spouse-doc" isConditional indent />
      </SidebarSection>
      <SidebarSection label="Plan data">
        <SidebarNavItem id="wa-plan-data" />
      </SidebarSection>
      <SidebarSection label="Completion">
        <SidebarNavItem id="wa-summary" />
        <SidebarNavItem id="wa-complete" />
      </SidebarSection>
    </nav>
  );
}

function SimpleFlowSidebar({ steps }: { steps: string[] }) {
  return (
    <nav className="flex flex-col pt-3 px-2 gap-0.5">
      {steps.map(id => (
        <SidebarNavItem key={id} id={id} />
      ))}
    </nav>
  );
}

/* ─── Rules callout ───────────────────────────────────────────────────────── */

function RulePill({ label, desc, color }: { label: string; desc: string; color: string }) {
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-semibold ${color}`}>
      <span>{label}</span>
      <span className="opacity-60 font-normal">— {desc}</span>
    </div>
  );
}

/* ─── Main page ───────────────────────────────────────────────────────────── */

export function WhatsAppScriptPage() {
  const [lang, setLang]         = useState<Lang>('es');
  const [activeFlow, setActiveFlow] = useState<FlowTab>('main');

  const sociosSteps = computeWaSociosSteps(EMPTY_FD);
  const softSteps   = computeWaSoftSteps(EMPTY_FD);

  return (
    <div className="min-h-screen bg-[#f0f2f5] dark:bg-gray-950">

      {/* Sticky header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 h-14 flex items-center gap-4">
        <Link to="/onboarding-map" className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366" className="shrink-0">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          <h1 className="text-base font-semibold text-gray-900 dark:text-white">WhatsApp Conversation Script</h1>
        </div>
        {/* Lang toggle */}
        <div className="ml-auto flex items-center rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden h-8 bg-white dark:bg-gray-800">
          {(['es', 'en'] as Lang[]).map((l, i) => (
            <button key={l} onClick={() => setLang(l)}
              className={`px-3 h-full text-xs font-semibold transition-colors ${lang === l ? 'bg-[#25D366] text-white' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'} ${i > 0 ? 'border-l border-gray-200 dark:border-gray-700' : ''}`}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      {/* Flow tabs */}
      <div className="sticky top-14 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 flex items-center gap-1 h-11">
        {FLOW_TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveFlow(tab.id)}
            className={`shrink-0 flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold transition-colors ${
              activeFlow === tab.id
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}>
            {tab.icon}{tab.label}
          </button>
        ))}
        <span className="ml-3 text-xs text-gray-400 dark:text-gray-500">{FLOW_TABS.find(t => t.id === activeFlow)?.desc}</span>
      </div>

      {/* Two-column layout */}
      <div className="flex">
        {/* Left sidebar */}
        <aside className="hidden lg:flex flex-col w-52 shrink-0 sticky top-[88px] h-[calc(100vh-88px)] overflow-y-auto border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          {activeFlow === 'main'   && <MainFlowSidebar />}
          {activeFlow === 'socios' && <SimpleFlowSidebar steps={sociosSteps as string[]} />}
          {activeFlow === 'soft'   && <SimpleFlowSidebar steps={softSteps   as string[]} />}
        </aside>

        {/* Main content */}
        <main className="flex-1 py-5 px-4 lg:px-6 max-w-3xl">

          {/* Legend */}
          <div className="flex flex-wrap gap-2 mb-4">
            <RulePill label="Template" desc="Outbound initiation" color="bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-700/40 text-yellow-700 dark:text-yellow-400" />
            <RulePill label="Quick replies" desc="≤ 3 buttons · ≤ 20 chars" color="bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700/40 text-green-700 dark:text-green-400" />
            <RulePill label="List message" desc="1 button → up to 10 rows" color="bg-violet-50 border-violet-200 dark:bg-violet-900/20 dark:border-violet-700/40 text-violet-700 dark:text-violet-400" />
            <RulePill label="WA Flow" desc="Multi-screen in-app form" color="bg-[#e8f8ef] border-[#25D366]/30 dark:bg-[#25D366]/10 dark:border-[#25D366]/20 text-[#128c5e] dark:text-[#25D366]" />
            <RulePill label="Doc request" desc="No OCR — manual review" color="bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-700/40 text-amber-700 dark:text-amber-400" />
          </div>

          {/* Branch legend */}
          {activeFlow === 'main' && (
            <div className="flex flex-wrap gap-3 mb-4 text-[11px]">
              <div className="flex items-center gap-1.5 text-rose-500 dark:text-rose-400">
                <GitBranch size={11} />
                <span className="font-semibold">Branch exit</span>
                <span className="text-gray-400">— click to expand terminal path</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertCircle size={11} />
                <span className="font-semibold">Conditional</span>
                <span className="text-gray-400">— step only shown when condition is met</span>
              </div>
            </div>
          )}

          {/* Flow content */}
          {activeFlow === 'main' && <MainFlowContent lang={lang} />}
          {activeFlow === 'socios' && (
            <SimpleFlowContent
              defs={sociosStepDefs as WaStepDefG<string>[]}
              steps={sociosSteps as string[]}
              lang={lang}
            />
          )}
          {activeFlow === 'soft' && (
            <SimpleFlowContent
              defs={softStepDefs as WaStepDefG<string>[]}
              steps={softSteps as string[]}
              lang={lang}
            />
          )}

          <div className="h-16" />
        </main>
      </div>
    </div>
  );
}
