/**
 * GestorChurnedClients.tsx  —  Churned Clients (Admin / Gestor view)
 *
 * Two task types:
 *   1. Company Ceasing   → 3 steps: AEAT filing · Revoke access · Schedule audit
 *   2. Service Migration → 4 steps: Contact client · Send document · Migration date · Revoke access
 */

import React, { useState } from 'react';
import {
  Home, CheckSquare, Users, UserCheck, Search, Bell, MessageCircle,
  ChevronRight, ArrowLeft, X, Check, File, ChevronDown, CalendarClock,
  Phone, Send, CalendarDays,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type CeaseStep   = 'aeat' | 'revoke' | 'audit' | 'done';
type MigrateStep = 'contact' | 'document' | 'countdown' | 'revoke' | 'done';

interface TabStep {
  id: string;
  title:       { en: string; es: string };
  description: { en: string; es: string };
}

interface WorkflowStep extends TabStep {
  heading:      { en: string; es: string };
  instructions: { en: string; es: string }[];
  cta:          { en: string; es: string };
}

// ─── Company Ceasing step definitions ─────────────────────────────────────────

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 'aeat',
    title:       { en: 'Send document to AEAT',     es: 'Enviar documento a AEAT' },
    description: { en: 'Confirm filing in AEAT/SS portals and upload stamped termination document', es: 'Confirmar presentación en portales AEAT/SS y subir el documento sellado' },
    heading:     { en: 'How to send documents to AEAT', es: 'Cómo enviar documentos a AEAT' },
    instructions: [
      {
        en: 'Log in to AEAT\'s Sede Electrónica (sede.agenciatributaria.gob.es) using the client\'s digital certificate or Cl@ve PIN.',
        es: 'Accede a la Sede Electrónica de AEAT (sede.agenciatributaria.gob.es) con el certificado digital del cliente o Cl@ve PIN.',
      },
      {
        en: 'Navigate to "Modelos y formularios" → Modelo 036. Select "Baja en el Censo de Empresarios" and enter the cessation date (5 Mar 2026).',
        es: 'Ve a "Modelos y formularios" → Modelo 036. Selecciona "Baja en el Censo de Empresarios" e introduce la fecha de cese (5 Mar 2026).',
      },
      {
        en: 'Attach the stamped dissolution deed (escritura de disolución) received from the notary. Verify all CIF and signatory details are correct.',
        es: 'Adjunta la escritura de disolución sellada por el notario. Verifica que el CIF y los datos del firmante son correctos.',
      },
      {
        en: 'Submit the form and download the AEAT confirmation receipt (justificante de presentación). Upload it to the client\'s document vault.',
        es: 'Presenta el formulario y descarga el justificante de presentación de AEAT. Súbelo al expediente del cliente.',
      },
    ],
    cta: { en: 'Done, continue', es: 'Hecho, continuar' },
  },
  {
    id: 'revoke',
    title:       { en: 'Revoke client access',  es: 'Revocar acceso del cliente' },
    description: { en: 'Configure platform permissions to "Read-Only"; disable future invoice ingestion', es: 'Configurar permisos a "Solo lectura"; desactivar ingesta de facturas futuras' },
    heading:     { en: 'What access will be revoked', es: 'Qué accesos se revocarán' },
    instructions: [],
    cta: { en: 'Apply new access rules', es: 'Aplicar nuevas reglas de acceso' },
  },
  {
    id: 'audit',
    title:       { en: 'Schedule yearly audit', es: 'Programar auditoría anual' },
    description: { en: 'Set the post-dissolution compliance audit and archive all client documents', es: 'Fijar la auditoría post-disolución y archivar todos los documentos del cliente' },
    heading:     { en: 'How to schedule the post-dissolution audit', es: 'Cómo programar la auditoría post-disolución' },
    instructions: [
      {
        en: 'Open the Compliance Calendar and create a new audit event for 5 Mar 2027 — exactly 12 months post-dissolution. Assign it to the compliance team.',
        es: 'Abre el Calendario de Cumplimiento y crea un evento de auditoría para el 5 Mar 2027, exactamente 12 meses post-disolución. Asígnalo al equipo de cumplimiento.',
      },
      {
        en: 'Add the dissolution certificate reference number and the AEAT confirmation receipt number to the audit record for full traceability.',
        es: 'Añade el número de referencia de la escritura de disolución y el justificante de AEAT al registro de auditoría para trazabilidad completa.',
      },
      {
        en: 'Move all client documents to cold storage and confirm that the 7-year statutory retention policy (Ley 58/2003, art. 70) is applied.',
        es: 'Mueve todos los documentos del cliente a almacenamiento frío y confirma que se aplica la política de retención de 7 años (Ley 58/2003, art. 70).',
      },
    ],
    cta: { en: 'Complete off-boarding', es: 'Completar baja' },
  },
];

const CEASE_STEP_ORDER: CeaseStep[] = ['aeat', 'revoke', 'audit', 'done'];
function ceaseStepIndex(s: CeaseStep) { return CEASE_STEP_ORDER.indexOf(s); }

// ─── Service Migration step definitions ───────────────────────────────────────

const MIGRATE_TABS: TabStep[] = [
  {
    id: 'contact',
    title:       { en: 'Contact client',  es: 'Contactar cliente' },
    description: { en: 'Reach out, understand the reason and try to retain them', es: 'Contacta, entiende la razón e intenta retener al cliente' },
  },
  {
    id: 'document',
    title:       { en: 'Send document',   es: 'Enviar documento' },
    description: { en: 'Capture stated reason and send off-boarding doc for signing', es: 'Registra el motivo y envía el documento de baja para firma' },
  },
  {
    id: 'countdown',
    title:       { en: 'Migration date',  es: 'Fecha de migración' },
    description: { en: '2-month countdown starts; notify client of closure date', es: 'Cuenta atrás de 2 meses; notifica al cliente la fecha de cierre' },
  },
  {
    id: 'revoke',
    title:       { en: 'Revoke access',   es: 'Revocar acceso' },
    description: { en: 'Restrict platform access and disable integrations', es: 'Restringir acceso a la plataforma y desactivar integraciones' },
  },
];

const MIGRATE_STEP_ORDER: MigrateStep[] = ['contact', 'document', 'countdown', 'revoke', 'done'];
function migrateStepIndex(s: MigrateStep) { return MIGRATE_STEP_ORDER.indexOf(s); }

const CLOSURE_DATE_EN = (() => {
  const d = new Date('2026-03-03');
  d.setMonth(d.getMonth() + 2);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
})();

const CLOSURE_DATE_ES = (() => {
  const d = new Date('2026-03-03');
  d.setMonth(d.getMonth() + 2);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
})();

// ─── Sub-components ───────────────────────────────────────────────────────────

function SidebarItem({ icon: Icon, label, active }: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
}) {
  return (
    <button className={cn(
      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
      active
        ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white',
    )}>
      <Icon size={18} />
      <span className="flex-1 text-left">{label}</span>
    </button>
  );
}

// ─── Generic step tabs ────────────────────────────────────────────────────────

function StepTabs({ steps, currentStepId, lang }: {
  steps: TabStep[];
  currentStepId: string;
  lang: 'en' | 'es';
}) {
  const currentIdx = steps.findIndex(s => s.id === currentStepId);
  return (
    <div className="flex-shrink-0 flex border-b border-gray-200 dark:border-gray-800">
      {steps.map((s, i) => {
        const isActive = s.id === currentStepId;
        const isPast   = i < currentIdx;
        return (
          <div
            key={s.id}
            className={cn(
              'flex-1 px-6 py-4 border-r last:border-r-0 border-gray-200 dark:border-gray-800',
              isActive ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800/40',
            )}
          >
            <p className={cn(
              'text-sm font-semibold mb-1',
              isActive ? 'text-gray-900 dark:text-white'
              : isPast ? 'text-gray-400 dark:text-gray-500 line-through'
              :          'text-gray-500 dark:text-gray-400',
            )}>
              {s.title[lang]}
            </p>
            <p className={cn(
              'text-xs leading-snug',
              isActive ? 'text-gray-500 dark:text-gray-400' : 'text-gray-400 dark:text-gray-600',
            )}>
              {s.description[lang]}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Cease: numbered instructions ────────────────────────────────────────────

function StepInstructions({ step, lang }: { step: CeaseStep; lang: 'en' | 'es' }) {
  const data = WORKFLOW_STEPS.find(s => s.id === step);
  if (!data) return null;
  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8">
        {data.heading[lang]}
      </h2>
      <ol className="flex flex-col gap-7">
        {data.instructions.map((instruction, i) => (
          <li key={i} className="flex gap-5">
            <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 text-sm font-semibold text-gray-600 dark:text-gray-300 mt-0.5">
              {i + 1}
            </div>
            <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed pt-1">
              {instruction[lang]}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ─── Shared: revoke access cards ──────────────────────────────────────────────

const REVOKE_ITEMS = [
  {
    title:  { en: "Platform access will be changed to 'Read only'",           es: "El acceso a la plataforma pasará a 'Solo lectura'" },
    detail: { en: "The client can view existing documents and history but will be unable to submit invoices, modify records, or trigger any automations.", es: "El cliente podrá ver documentos e historial existentes, pero no podrá enviar facturas, modificar registros ni activar automatizaciones." },
  },
  {
    title:  { en: "Invoice ingestion will be disabled across all integrations", es: "La ingesta de facturas se desactivará en todas las integraciones" },
    detail: { en: "All active data connectors, API keys, and automated invoice feeds linked to this account will be stopped and invalidated.", es: "Todos los conectores de datos, claves API y flujos de facturas automatizados vinculados a esta cuenta se detendrán e invalidarán." },
  },
  {
    title:  { en: "Client credentials will be deactivated in Certibox",        es: "Las credenciales del cliente se desactivarán en Certibox" },
    detail: { en: "Active sessions will be terminated immediately. New logins will be blocked. Data remains accessible in read-only mode for 90 days.", es: "Las sesiones activas se cerrarán de inmediato. Los nuevos inicios de sesión quedarán bloqueados. Los datos permanecen accesibles en modo lectura durante 90 días." },
  },
] as const;

function StepRevokeAccess({ lang, applied }: { lang: 'en' | 'es'; applied: boolean }) {
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
        {lang === 'en' ? 'What access will be revoked' : 'Qué accesos se revocarán'}
      </h2>
      <p className="text-base text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
        {lang === 'en'
          ? 'As part of the off-boarding process we have to revoke some access from the platform. Please review the changes below and confirm.'
          : 'Como parte del proceso de baja, debemos revocar algunos accesos de la plataforma. Revisa los cambios a continuación y confirma.'}
      </p>
      <div className="grid grid-cols-3 gap-4">
        {REVOKE_ITEMS.map((item, i) => (
          <div key={i} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden flex flex-col">
            <div className="p-5 flex-1">
              <div className={cn(
                'w-10 h-10 rounded-full border-2 flex items-center justify-center mb-4 transition-colors',
                applied
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                  : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800',
              )}>
                <Check size={16} className={applied ? 'text-emerald-500' : 'text-gray-400 dark:text-gray-500'} />
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-white leading-snug">
                {item.title[lang]}
              </p>
              {expanded === i && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                  {item.detail[lang]}
                </p>
              )}
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 px-5 py-3">
              <button
                onClick={() => setExpanded(expanded === i ? null : i)}
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                {expanded === i
                  ? (lang === 'en' ? 'Hide details' : 'Ocultar detalles')
                  : (lang === 'en' ? 'More details'  : 'Más detalles')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Cease: audit auto-schedule ───────────────────────────────────────────────

function StepAuditSchedule({ lang }: { lang: 'en' | 'es' }) {
  const COVERS = [
    { en: 'Verification that all dissolution documents are correctly filed with AEAT and the Registro Mercantil', es: 'Verificación de que todos los documentos de disolución están correctamente presentados en AEAT y el Registro Mercantil' },
    { en: 'Confirmation of 7-year document retention compliance (Ley 58/2003, art. 70)', es: 'Confirmación del cumplimiento de retención de documentos durante 7 años (Ley 58/2003, art. 70)' },
    { en: 'Final review of any outstanding tax obligations or pending refunds', es: 'Revisión final de las obligaciones fiscales pendientes o devoluciones en trámite' },
  ];
  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
        {lang === 'en' ? 'Yearly audit will be scheduled automatically' : 'La auditoría anual se programará automáticamente'}
      </h2>
      <p className="text-base text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
        {lang === 'en'
          ? 'No action needed. Once you complete the off-boarding, the system will automatically create the compliance audit and assign it to your team.'
          : 'No se requiere ninguna acción. Al completar la baja, el sistema creará automáticamente la auditoría de cumplimiento y la asignará a tu equipo.'}
      </p>
      <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 flex items-center gap-5 max-w-lg mb-8">
        <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
          <CalendarClock size={24} className="text-gray-600 dark:text-gray-400" />
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-0.5">
            {lang === 'en' ? 'Auto-scheduled' : 'Programada automáticamente'}
          </p>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            {lang === 'en' ? 'Yearly Obligations Audit' : 'Auditoría de Obligaciones Anuales'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {lang === 'en' ? 'January 30, 2027' : '30 de enero de 2027'}
          </p>
        </div>
      </div>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
        {lang === 'en' ? 'The audit will cover:' : 'La auditoría incluirá:'}
      </p>
      <ul className="flex flex-col gap-2.5 max-w-lg">
        {COVERS.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-gray-500 dark:text-gray-400">
            <Check size={14} className="text-gray-400 dark:text-gray-500 mt-0.5 flex-shrink-0" />
            {item[lang]}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Migrate: step 1 — contact client ────────────────────────────────────────

function StepContactClient({ lang }: { lang: 'en' | 'es' }) {
  const instructions = [
    {
      en: 'Call or email the client directly. Reference their account and express that we value their business and want to understand their decision before proceeding with the off-boarding.',
      es: 'Llama o envía un correo al cliente directamente. Menciona su cuenta y expresa que valoramos su relación y queremos entender su decisión antes de continuar con la baja.',
    },
    {
      en: 'Ask open-ended questions: What prompted this decision? Are there specific issues with pricing, service quality, or platform features? Document their answers accurately.',
      es: 'Haz preguntas abiertas: ¿Qué motivó esta decisión? ¿Hay problemas concretos con el precio, la calidad del servicio o las funcionalidades? Documenta sus respuestas con precisión.',
    },
    {
      en: 'Present retention options where applicable — a pricing adjustment, a dedicated account manager, or a service upgrade. If they confirm their decision to migrate, acknowledge it professionally and proceed to the next step.',
      es: 'Presenta opciones de retención si procede — ajuste de precio, gestor de cuenta dedicado o mejora de servicio. Si confirman su decisión de migrar, acéptalo de forma profesional y continúa al siguiente paso.',
    },
  ];
  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
          <Phone size={20} className="text-gray-600 dark:text-gray-400" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {lang === 'en' ? 'Contact the client' : 'Contacta al cliente'}
        </h2>
      </div>
      <p className="text-base text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
        {lang === 'en'
          ? 'Before starting the off-boarding, reach out to understand why the client is leaving and explore whether they can be retained.'
          : 'Antes de iniciar la baja, contacta al cliente para entender por qué se va y explorar si se puede retener.'}
      </p>
      <ol className="flex flex-col gap-7">
        {instructions.map((instr, i) => (
          <li key={i} className="flex gap-5">
            <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 text-sm font-semibold text-gray-600 dark:text-gray-300 mt-0.5">
              {i + 1}
            </div>
            <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed pt-1">
              {instr[lang]}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ─── Migrate: step 2 — capture reason + send document ────────────────────────

function StepClientDocument({ lang, clientReason, setClientReason, docSent, setDocSent }: {
  lang: 'en' | 'es';
  clientReason: string;
  setClientReason: (v: string) => void;
  docSent: boolean;
  setDocSent: (v: boolean) => void;
}) {
  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
          <Send size={20} className="text-gray-600 dark:text-gray-400" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {lang === 'en' ? 'Capture reason & send document' : 'Registra el motivo y envía el documento'}
        </h2>
      </div>
      <p className="text-base text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
        {lang === 'en'
          ? "Enter the client's stated reason for migrating, then send them the off-boarding document to sign."
          : 'Introduce el motivo indicado por el cliente para migrar y envíale el documento de baja para que lo firme.'}
      </p>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          {lang === 'en' ? "Client's stated reason" : 'Motivo indicado por el cliente'}
        </label>
        <textarea
          value={clientReason}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setClientReason(e.target.value)}
          placeholder={lang === 'en'
            ? 'e.g. Found a cheaper provider, moving to a local gestoría…'
            : 'p. ej. Encontró un proveedor más barato, se muda a una gestoría local…'}
          rows={4}
          className="w-full px-4 py-3 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:ring-offset-0 resize-none"
        />
      </div>

      {!docSent ? (
        <button
          onClick={() => setDocSent(true)}
          disabled={!clientReason.trim()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={15} />
          {lang === 'en' ? 'Send off-boarding document' : 'Enviar documento de baja'}
        </button>
      ) : (
        <div className="flex items-center gap-3 px-5 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
          <Check size={16} className="text-emerald-600 flex-shrink-0" />
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {lang === 'en'
              ? 'Document sent — waiting for client signature'
              : 'Documento enviado — esperando la firma del cliente'}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Migrate: step 3 — countdown + notify ────────────────────────────────────

function StepMigrationCountdown({ lang, notified, setNotified }: {
  lang: 'en' | 'es';
  notified: boolean;
  setNotified: (v: boolean) => void;
}) {
  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
          <CalendarDays size={20} className="text-gray-600 dark:text-gray-400" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {lang === 'en' ? '2-month migration period starts' : 'Comienza el período de migración de 2 meses'}
        </h2>
      </div>
      <p className="text-base text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
        {lang === 'en'
          ? 'The client has signed the off-boarding document. A 2-month migration window has been automatically calculated from today. Notify the client of their service closure date.'
          : 'El cliente ha firmado el documento de baja. Se ha calculado automáticamente un período de migración de 2 meses desde hoy. Notifica al cliente su fecha de cierre del servicio.'}
      </p>

      <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 flex items-center gap-5 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
          <CalendarClock size={24} className="text-gray-600 dark:text-gray-400" />
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-0.5">
            {lang === 'en' ? 'Service closure date' : 'Fecha de cierre del servicio'}
          </p>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            {lang === 'en' ? CLOSURE_DATE_EN : CLOSURE_DATE_ES}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {lang === 'en' ? '60 days from today (3 Mar 2026)' : '60 días desde hoy (3 mar 2026)'}
          </p>
        </div>
      </div>

      <ul className="flex flex-col gap-2.5 mb-8">
        {([
          { en: 'Client retains full platform access until the closure date', es: 'El cliente mantiene acceso completo a la plataforma hasta la fecha de cierre' },
          { en: 'All data export tools are available during this window', es: 'Todas las herramientas de exportación de datos están disponibles durante este período' },
          { en: 'Access will be automatically restricted on the closure date', es: 'El acceso se restringirá automáticamente en la fecha de cierre' },
        ] as { en: string; es: string }[]).map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-gray-500 dark:text-gray-400">
            <Check size={14} className="text-gray-400 dark:text-gray-500 mt-0.5 flex-shrink-0" />
            {item[lang]}
          </li>
        ))}
      </ul>

      {!notified ? (
        <button
          onClick={() => setNotified(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg transition-colors"
        >
          <Send size={15} />
          {lang === 'en' ? 'Notify client' : 'Notificar al cliente'}
        </button>
      ) : (
        <div className="flex items-center gap-3 px-5 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
          <Check size={16} className="text-emerald-600 flex-shrink-0" />
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {lang === 'en'
              ? `Client notified — closure date set to ${CLOSURE_DATE_EN}`
              : `Cliente notificado — fecha de cierre fijada el ${CLOSURE_DATE_ES}`}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Done screen (shared) ─────────────────────────────────────────────────────

function DoneScreen({ lang, clientName, steps, onDone }: {
  lang: 'en' | 'es';
  clientName: string;
  steps: TabStep[];
  onDone: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-5">
        <Check size={32} className="text-emerald-600" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {lang === 'en' ? 'Off-boarding complete!' : '¡Baja completada!'}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-8">
        {lang === 'en'
          ? `All tasks for '${clientName}' have been completed.`
          : `Todas las tareas de '${clientName}' han sido completadas.`}
      </p>
      <div className="flex flex-col gap-2 text-sm text-gray-500 dark:text-gray-400 mb-8">
        {steps.map(s => (
          <div key={s.id} className="flex items-center gap-2">
            <Check size={14} className="text-emerald-600" />
            {s.title[lang]}
          </div>
        ))}
      </div>
      <button
        onClick={onDone}
        className="px-6 py-2.5 bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg transition-colors"
      >
        {lang === 'en' ? 'Done' : 'Hecho'}
      </button>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function GestorChurnedClients() {
  const { theme } = useTheme();
  const [lang, setLang] = useState<'en' | 'es'>('en');

  // Cease modal
  const [ceaseModalOpen, setCeaseModalOpen] = useState(false);
  const [ceaseStep, setCeaseStep]           = useState<CeaseStep>('aeat');
  const [ceaseDone, setCeaseDone]           = useState(false);
  const [revokeApplied, setRevokeApplied]   = useState(false);

  // Migrate modal
  const [migrateModalOpen, setMigrateModalOpen]         = useState(false);
  const [migrateStep, setMigrateStep]                   = useState<MigrateStep>('contact');
  const [migrateDone, setMigrateDone]                   = useState(false);
  const [migrateRevokeApplied, setMigrateRevokeApplied] = useState(false);
  const [clientReason, setClientReason]                 = useState('');
  const [docSent, setDocSent]                           = useState(false);
  const [clientNotified, setClientNotified]             = useState(false);

  // ── Cease handlers ──────────────────────────────────────────────────────────
  const openCeaseModal  = () => { setCeaseStep('aeat'); setRevokeApplied(false); setCeaseModalOpen(true); };
  const closeCeaseModal = () => setCeaseModalOpen(false);

  const handleCeaseContinue = () => {
    if (ceaseStep === 'revoke' && !revokeApplied) {
      setRevokeApplied(true);
      setTimeout(() => { setCeaseStep('audit'); setRevokeApplied(false); }, 1200);
      return;
    }
    const idx = ceaseStepIndex(ceaseStep);
    if (ceaseStep === 'audit') setCeaseStep('done');
    else if (idx < CEASE_STEP_ORDER.length - 2) setCeaseStep(CEASE_STEP_ORDER[idx + 1]);
  };

  const ceaseCurrentStepData = WORKFLOW_STEPS.find(s => s.id === ceaseStep);

  // ── Migrate handlers ────────────────────────────────────────────────────────
  const openMigrateModal = () => {
    setMigrateStep('contact');
    setMigrateRevokeApplied(false);
    setClientReason('');
    setDocSent(false);
    setClientNotified(false);
    setMigrateModalOpen(true);
  };
  const closeMigrateModal = () => setMigrateModalOpen(false);

  const handleMigrateContinue = () => {
    if (migrateStep === 'revoke' && !migrateRevokeApplied) {
      setMigrateRevokeApplied(true);
      setTimeout(() => { setMigrateStep('done'); setMigrateRevokeApplied(false); }, 1200);
      return;
    }
    const idx = migrateStepIndex(migrateStep);
    if (idx < MIGRATE_STEP_ORDER.length - 2) setMigrateStep(MIGRATE_STEP_ORDER[idx + 1]);
  };

  const migrateContinueDisabled = (): boolean => {
    if (migrateStep === 'document')  return !docSent;
    if (migrateStep === 'countdown') return !clientNotified;
    if (migrateStep === 'revoke')    return migrateRevokeApplied;
    return false;
  };

  const migrateCTA = (): string => {
    if (migrateStep === 'revoke') return lang === 'en' ? 'Apply new access rules' : 'Aplicar nuevas reglas de acceso';
    return lang === 'en' ? 'Done, continue' : 'Hecho, continuar';
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="w-60 flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
        <div className="px-4 py-5 border-b border-gray-100 dark:border-gray-800">
          <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-7" />
        </div>
        <nav className="flex-1 p-3 flex flex-col gap-1">
          <SidebarItem icon={Home}        label={lang === 'en' ? 'Home'      : 'Inicio'}    />
          <SidebarItem icon={CheckSquare} label={lang === 'en' ? 'Tasks'     : 'Tareas'}    active />
          <SidebarItem icon={Users}       label={lang === 'en' ? 'Clients'   : 'Clientes'}  />
          <SidebarItem icon={UserCheck}   label={lang === 'en' ? 'Employees' : 'Empleados'} />
        </nav>
        <div className="p-3 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gray-900 dark:bg-white flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-semibold text-white dark:text-gray-900">LB</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">Lori Bryson</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Admin</p>
            </div>
            <ChevronDown size={14} className="text-gray-400 flex-shrink-0" />
          </div>
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-3 flex items-center gap-4">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={lang === 'en' ? 'Ask, search, or take action…' : 'Buscar o ejecutar una acción…'}
              className="w-full max-w-md pl-9 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-0"
            />
            <span className="absolute top-1/2 -translate-y-1/2 text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded" style={{ left: 'calc(min(100%, 384px) - 60px)' }}>
              Ctrl+A
            </span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <MessageCircle size={18} />
            </button>
            <button className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Bell size={18} />
            </button>
            <ThemeToggle />
            <button
              onClick={() => setLang(l => l === 'en' ? 'es' : 'en')}
              className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white px-2 py-1 rounded border border-gray-200 dark:border-gray-700 transition-colors"
            >
              {lang === 'en' ? 'ES' : 'EN'}
            </button>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {lang === 'en' ? 'Tasks' : 'Tareas'}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {lang === 'en' ? 'Your active and upcoming work items' : 'Tus tareas activas y próximas'}
            </p>
          </div>

          <div className="flex flex-col gap-4">

            {/* Task 1: Company ceasing */}
            {ceaseDone ? (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-6 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center flex-shrink-0">
                  <Check size={20} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    {lang === 'en' ? 'Off-boarding complete' : 'Baja completada'}
                  </p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {lang === 'en' ? "Telefonia LTD has been successfully off-boarded." : "Telefonia LTD ha sido dado de baja correctamente."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <File size={20} className="text-gray-500 dark:text-gray-400" />
                  </div>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 px-2.5 py-1 rounded-full">
                    5 Mar 2026
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  {lang === 'en' ? 'Company ceasing' : 'Cese de empresa'}
                </p>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 leading-snug">
                  {lang === 'en' ? "Off-board 'Telefonia LTD' due to company ceasing" : "Dar de baja a 'Telefonia LTD' por cese de empresa"}
                </h3>
                <button
                  onClick={openCeaseModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg transition-colors"
                >
                  {lang === 'en' ? 'Start' : 'Iniciar'}
                  <ChevronRight size={14} />
                </button>
              </div>
            )}

            {/* Task 2: Service migration */}
            {migrateDone ? (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-6 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center flex-shrink-0">
                  <Check size={20} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    {lang === 'en' ? 'Migration off-boarding complete' : 'Baja por migración completada'}
                  </p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {lang === 'en' ? "Globex Corp has been successfully off-boarded." : "Globex Corp ha sido dado de baja correctamente."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <File size={20} className="text-gray-500 dark:text-gray-400" />
                  </div>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 px-2.5 py-1 rounded-full">
                    3 Mar 2026
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  {lang === 'en' ? 'Service migration' : 'Migración de servicio'}
                </p>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 leading-snug">
                  {lang === 'en'
                    ? "Off-board 'Globex Corp' due to service migration to another gestoría"
                    : "Dar de baja a 'Globex Corp' por migración de servicio a otra gestoría"}
                </h3>
                <button
                  onClick={openMigrateModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg transition-colors"
                >
                  {lang === 'en' ? 'Start' : 'Iniciar'}
                  <ChevronRight size={14} />
                </button>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* ── Cease workflow modal ─────────────────────────────────────────── */}
      {ceaseModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900">
          <div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={closeCeaseModal} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <ArrowLeft size={16} />
              </button>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                {lang === 'en' ? "Cease 'Telefonia LTD'" : "Cese de 'Telefonia LTD'"}
              </h2>
            </div>
            <button onClick={closeCeaseModal} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <X size={16} />
            </button>
          </div>

          {ceaseStep !== 'done' && (
            <StepTabs steps={WORKFLOW_STEPS} currentStepId={ceaseStep} lang={lang} />
          )}

          <div className={cn('flex-1 overflow-y-auto py-10 w-full mx-auto', ceaseStep === 'revoke' ? 'px-12 max-w-6xl' : 'px-12 max-w-4xl')}>
            {ceaseStep === 'revoke' ? (
              <StepRevokeAccess lang={lang} applied={revokeApplied} />
            ) : ceaseStep === 'audit' ? (
              <StepAuditSchedule lang={lang} />
            ) : ceaseStep !== 'done' ? (
              <StepInstructions step={ceaseStep} lang={lang} />
            ) : (
              <DoneScreen lang={lang} clientName="Telefonia LTD" steps={WORKFLOW_STEPS} onDone={() => { setCeaseDone(true); setCeaseModalOpen(false); }} />
            )}
          </div>

          {ceaseStep !== 'done' && (
            <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 px-8 py-4 flex items-center justify-between">
              <button
                onClick={() => {
                  const idx = ceaseStepIndex(ceaseStep);
                  if (idx > 0) setCeaseStep(CEASE_STEP_ORDER[idx - 1]);
                  else closeCeaseModal();
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                {lang === 'en' ? 'Back' : 'Atrás'}
              </button>
              <button
                onClick={handleCeaseContinue}
                disabled={revokeApplied}
                className={cn(
                  'px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors',
                  revokeApplied
                    ? 'bg-emerald-600 text-white cursor-not-allowed'
                    : 'bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900',
                )}
              >
                {revokeApplied
                  ? (lang === 'en' ? 'Applying…' : 'Aplicando…')
                  : (ceaseCurrentStepData?.cta[lang] ?? (lang === 'en' ? 'Continue' : 'Continuar'))}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Migrate workflow modal ───────────────────────────────────────── */}
      {migrateModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900">
          <div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={closeMigrateModal} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <ArrowLeft size={16} />
              </button>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                {lang === 'en' ? "Migrate 'Globex Corp'" : "Migración de 'Globex Corp'"}
              </h2>
            </div>
            <button onClick={closeMigrateModal} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <X size={16} />
            </button>
          </div>

          {migrateStep !== 'done' && (
            <StepTabs steps={MIGRATE_TABS} currentStepId={migrateStep} lang={lang} />
          )}

          <div className={cn('flex-1 overflow-y-auto py-10 w-full mx-auto', migrateStep === 'revoke' ? 'px-12 max-w-6xl' : 'px-12 max-w-4xl')}>
            {migrateStep === 'contact' ? (
              <StepContactClient lang={lang} />
            ) : migrateStep === 'document' ? (
              <StepClientDocument
                lang={lang}
                clientReason={clientReason}
                setClientReason={setClientReason}
                docSent={docSent}
                setDocSent={setDocSent}
              />
            ) : migrateStep === 'countdown' ? (
              <StepMigrationCountdown lang={lang} notified={clientNotified} setNotified={setClientNotified} />
            ) : migrateStep === 'revoke' ? (
              <StepRevokeAccess lang={lang} applied={migrateRevokeApplied} />
            ) : (
              <DoneScreen lang={lang} clientName="Globex Corp" steps={MIGRATE_TABS} onDone={() => { setMigrateDone(true); setMigrateModalOpen(false); }} />
            )}
          </div>

          {migrateStep !== 'done' && (
            <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 px-8 py-4 flex items-center justify-between">
              <button
                onClick={() => {
                  const idx = migrateStepIndex(migrateStep);
                  if (idx > 0) setMigrateStep(MIGRATE_STEP_ORDER[idx - 1]);
                  else closeMigrateModal();
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                {lang === 'en' ? 'Back' : 'Atrás'}
              </button>
              <button
                onClick={handleMigrateContinue}
                disabled={migrateContinueDisabled()}
                className={cn(
                  'px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors',
                  migrateRevokeApplied
                    ? 'bg-emerald-600 text-white cursor-not-allowed'
                    : migrateContinueDisabled()
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 opacity-40 cursor-not-allowed'
                    : 'bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-gray-900',
                )}
              >
                {migrateRevokeApplied ? (lang === 'en' ? 'Applying…' : 'Aplicando…') : migrateCTA()}
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
