import { useState } from 'react';
import {
  Pencil, Check, X,
  User, CreditCard, Landmark, Shield, Heart, Phone,
  Building2, Briefcase, MapPin, Users, ShieldCheck, Clock, Banknote,
} from 'lucide-react';
import {
  useOnboardingStore,
  type Region, type Plan, type IdType, type MaritalRegime,
  type GovernanceType, type ActivityType, type ClientType, type ActivityArea, type Gender,
} from '../store';

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

// ─── Display formatters ──────────────────────────────────────────────────────

function fmt(map: Record<string, { es: string; en: string }>, key: string | null, lang: 'es' | 'en'): string {
  return key ? (map[key]?.[lang] ?? key) : '—';
}

const fmtRegion = (v: Region, l: 'es' | 'en') => fmt({
  comun: { es: 'Régimen común', en: 'Common regime' },
  canarias: { es: 'Islas Canarias', en: 'Canary Islands' },
  navarra: { es: 'Navarra', en: 'Navarra' },
  'pais-vasco': { es: 'País Vasco', en: 'Basque Country' },
}, v, l);

const fmtPlan = (v: Plan, l: 'es' | 'en') => fmt({
  'alta-autonomo': { es: 'Alta de Autónomo', en: 'New self-employment' },
  'alta-sl': { es: 'Alta de SL', en: 'New SL company' },
  'existing-autonomo': { es: 'Autónomo existente', en: 'Existing self-employed' },
  'existing-sl': { es: 'SL existente', en: 'Existing SL company' },
}, v, l);

const fmtIdType = (v: IdType, l: 'es' | 'en') => fmt({
  spanish: { es: 'DNI español', en: 'Spanish ID' },
  eu: { es: 'Documento UE', en: 'EU document' },
  'outside-eu': { es: 'Pasaporte / ID no UE', en: 'Passport / non-EU ID' },
}, v, l);

const fmtGender = (v: Gender, l: 'es' | 'en') => fmt({
  male:   { es: 'Hombre',    en: 'Male' },
  female: { es: 'Mujer',     en: 'Female' },
  other:  { es: 'Otro / N/A', en: 'Other / N/A' },
}, v, l);

const fmtMarital = (v: MaritalRegime, l: 'es' | 'en') => fmt({
  'separacion-bienes': { es: 'Separación de bienes', en: 'Separation of assets' },
  gananciales: { es: 'Sociedad de gananciales', en: 'Community property' },
  participacion: { es: 'Régimen de participación', en: 'Participation regime' },
}, v, l);

const fmtGovernance = (v: GovernanceType, l: 'es' | 'en') => fmt({
  sole: { es: 'Administrador único', en: 'Sole administrator' },
  solidary: { es: 'Administradores solidarios', en: 'Solidary administrators' },
  joint: { es: 'Administradores mancomunados', en: 'Joint administrators' },
}, v, l);

const ACTIVITY_TYPE_MAP: Record<ActivityType, { es: string; en: string }> = {
  goods: { es: 'Bienes', en: 'Goods' },
  services: { es: 'Servicios', en: 'Services' },
};
const CLIENT_TYPE_MAP: Record<ClientType, { es: string; en: string }> = {
  b2b: { es: 'Empresas (B2B)', en: 'Businesses (B2B)' },
  b2c: { es: 'Consumidores (B2C)', en: 'Consumers (B2C)' },
};
const AREA_MAP: Record<ActivityArea, { es: string; en: string }> = {
  spain: { es: 'España', en: 'Spain' },
  eu: { es: 'Unión Europea', en: 'European Union' },
  worldwide: { es: 'Internacional', en: 'Worldwide' },
};
const fmtArr = <T extends string>(map: Record<T, { es: string; en: string }>, arr: T[], l: 'es' | 'en') =>
  arr.length > 0 ? arr.map((v) => map[v]?.[l] ?? v).join(', ') : '—';

const fmtIban = (v: string) => v.match(/.{1,4}/g)?.join(' ') ?? v;

const yes = (l: 'es' | 'en') => l === 'es' ? 'Sí' : 'Yes';
const no = (l: 'es' | 'en') => l === 'es' ? 'No' : 'No';

// ─── Sub-components ──────────────────────────────────────────────────────────

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
        <span className="text-gray-500 dark:text-gray-400">{icon}</span>
        <span className="text-sm font-semibold text-gray-900 dark:text-white">{title}</span>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {children}
      </div>
    </div>
  );
}

function Field({
  label, value, displayValue, type = 'text', onSave,
}: {
  label: string;
  value: string;
  displayValue?: string;
  type?: 'text' | 'email' | 'date' | 'number';
  onSave?: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const save = () => { onSave?.(draft); setEditing(false); };
  const cancel = () => { setDraft(value); setEditing(false); };

  return (
    <div className="flex items-center justify-between px-4 py-3 min-h-[48px] gap-4">
      <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">{label}</span>
      <div className="flex items-center gap-2 min-w-0">
        {editing ? (
          <>
            <input
              type={type}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel(); }}
              className="h-8 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white text-right focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent min-w-[120px]"
            />
            <button onClick={save} className="text-emerald-600 hover:text-emerald-700 shrink-0"><Check size={14} /></button>
            <button onClick={cancel} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 shrink-0"><X size={14} /></button>
          </>
        ) : (
          <>
            <span className="text-sm font-medium text-gray-900 dark:text-white truncate text-right">
              {displayValue ?? (value || '—')}
            </span>
            {onSave && (
              <button onClick={() => { setDraft(value); setEditing(true); }} className="text-gray-400 hover:text-candosa-brand transition-colors shrink-0">
                <Pencil size={14} />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SelectField({
  label, value, displayValue, options, onSave,
}: {
  label: string;
  value: string;
  displayValue?: string;
  options: { value: string; label: string }[];
  onSave: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="flex items-center justify-between px-4 py-3 min-h-[48px] gap-4">
      <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">{label}</span>
      <div className="flex items-center gap-2 min-w-0">
        {editing ? (
          <>
            <select
              value={value}
              onChange={(e) => { onSave(e.target.value); setEditing(false); }}
              autoFocus
              className="h-8 px-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
            >
              {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 shrink-0"><X size={14} /></button>
          </>
        ) : (
          <>
            <span className="text-sm font-medium text-gray-900 dark:text-white truncate text-right">
              {displayValue ?? (value || '—')}
            </span>
            <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-candosa-brand transition-colors shrink-0">
              <Pencil size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function BoolField({ label, value, onChange, language }: { label: string; value: boolean; onChange: (v: boolean) => void; language: 'es' | 'en' }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 min-h-[48px] gap-4">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-900 dark:text-white">{value ? yes(language) : no(language)}</span>
        <button onClick={() => onChange(!value)} className="text-gray-400 hover:text-candosa-brand transition-colors shrink-0"><Pencil size={14} /></button>
      </div>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export function StepSummary({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();
  const l = language;
  const up = updateFormData;

  const isSL = formData.plan === 'existing-sl' || formData.plan === 'alta-sl';
  const isNewSL = formData.plan === 'alta-sl';
  const isExistingSL = formData.plan === 'existing-sl';
  const isAutonomo = formData.plan === 'existing-autonomo' || formData.plan === 'alta-autonomo';
  const isExistingAutonomo = formData.plan === 'existing-autonomo';
  const isNewAutonomo = formData.plan === 'alta-autonomo';

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {l === 'es' ? 'Resumen de tu información' : 'Review your information'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {l === 'es'
            ? 'Revisa que todos los datos sean correctos antes de enviar. Puedes editar cualquier campo.'
            : 'Review that all data is correct before submitting. You can edit any field.'}
        </p>
      </div>

      {/* 1. Personal */}
      <Section title={l === 'es' ? 'Datos personales' : 'Personal information'} icon={<User size={16} />}>
        <Field label={l === 'es' ? 'Nombre' : 'First name'} value={formData.firstName} onSave={(v) => up({ firstName: v })} />
        <Field label={l === 'es' ? 'Apellidos' : 'Last name'} value={formData.lastName} onSave={(v) => up({ lastName: v })} />
        <Field label={l === 'es' ? 'Fecha de nacimiento' : 'Date of birth'} value={formData.dob} type="date" onSave={(v) => up({ dob: v })} />
        <SelectField
          label={l === 'es' ? 'Género' : 'Gender'}
          value={formData.gender ?? ''}
          displayValue={fmtGender(formData.gender, l)}
          options={[
            { value: 'male',   label: l === 'es' ? 'Hombre'    : 'Male' },
            { value: 'female', label: l === 'es' ? 'Mujer'     : 'Female' },
            { value: 'other',  label: l === 'es' ? 'Otro / N/A' : 'Other / N/A' },
          ]}
          onSave={(v) => up({ gender: v as Gender })}
        />
        <Field label={l === 'es' ? 'Nacionalidad' : 'Nationality'} value={formData.nationality} onSave={(v) => up({ nationality: v })} />
        <Field label="Email" value={formData.email} type="email" onSave={(v) => up({ email: v })} />
        <Field label={l === 'es' ? 'Teléfono' : 'Phone'} value={formData.phone} onSave={(v) => up({ phone: v })} />
        <SelectField
          label={l === 'es' ? 'Región fiscal' : 'Tax region'}
          value={formData.region ?? ''}
          displayValue={fmtRegion(formData.region, l)}
          options={[
            { value: 'comun', label: l === 'es' ? 'Régimen común' : 'Common regime' },
            { value: 'canarias', label: l === 'es' ? 'Islas Canarias' : 'Canary Islands' },
            { value: 'navarra', label: 'Navarra' },
            { value: 'pais-vasco', label: l === 'es' ? 'País Vasco' : 'Basque Country' },
          ]}
          onSave={(v) => up({ region: v as Region })}
        />
        <SelectField
          label={l === 'es' ? 'Plan' : 'Plan'}
          value={formData.plan ?? ''}
          displayValue={fmtPlan(formData.plan, l)}
          options={[
            { value: 'alta-autonomo', label: l === 'es' ? 'Alta de Autónomo' : 'New self-employment' },
            { value: 'alta-sl', label: l === 'es' ? 'Alta de SL' : 'New SL company' },
            { value: 'existing-autonomo', label: l === 'es' ? 'Autónomo existente' : 'Existing self-employed' },
            { value: 'existing-sl', label: l === 'es' ? 'SL existente' : 'Existing SL company' },
          ]}
          onSave={(v) => up({ plan: v as Plan })}
        />
      </Section>

      {/* 1b. Call booking */}
      <Section title={l === 'es' ? 'Llamada de onboarding' : 'Onboarding call'} icon={<Phone size={16} />}>
        <BoolField label={l === 'es' ? 'Llamada reservada' : 'Call booked'} value={formData.callBooked} onChange={(v) => up({ callBooked: v })} language={l} />
      </Section>

      {/* 2. Identity */}
      <Section title={l === 'es' ? 'Documento de identidad' : 'Identity document'} icon={<CreditCard size={16} />}>
        <SelectField
          label={l === 'es' ? 'Tipo de documento' : 'Document type'}
          value={formData.idType ?? ''}
          displayValue={fmtIdType(formData.idType, l)}
          options={[
            { value: 'spanish', label: l === 'es' ? 'DNI español' : 'Spanish ID' },
            { value: 'eu', label: l === 'es' ? 'Documento UE' : 'EU document' },
            { value: 'outside-eu', label: l === 'es' ? 'Pasaporte / ID no UE' : 'Passport / non-EU ID' },
          ]}
          onSave={(v) => up({ idType: v as IdType })}
        />
        <Field label={l === 'es' ? 'Nombre completo' : 'Full name'} value={formData.idExtracted.name} onSave={(v) => up({ idExtracted: { ...formData.idExtracted, name: v } })} />
        <Field label={l === 'es' ? 'Fecha de nacimiento' : 'Date of birth'} value={formData.idExtracted.dob} type="date" onSave={(v) => up({ idExtracted: { ...formData.idExtracted, dob: v } })} />
        <Field label={l === 'es' ? 'Lugar de nacimiento' : 'Place of birth'} value={formData.idExtracted.placeOfBirth} onSave={(v) => up({ idExtracted: { ...formData.idExtracted, placeOfBirth: v } })} />
        <Field label={l === 'es' ? 'Dirección' : 'Address'} value={formData.idExtracted.address} onSave={(v) => up({ idExtracted: { ...formData.idExtracted, address: v } })} />
      </Section>

      {/* 3. Banking */}
      <Section title={l === 'es' ? 'Datos bancarios' : 'Banking details'} icon={<Landmark size={16} />}>
        <Field label="IBAN" value={formData.iban} displayValue={fmtIban(formData.iban)} onSave={(v) => up({ iban: v.replace(/\s/g, '').toUpperCase() })} />
        <BoolField label={l === 'es' ? 'Domiciliación bancaria' : 'Direct debit'} value={formData.ibanDirectDebit} onChange={(v) => up({ ibanDirectDebit: v })} language={l} />
        <BoolField label={l === 'es' ? 'Titular de la cuenta' : 'Account owner'} value={formData.ibanOwner} onChange={(v) => up({ ibanOwner: v })} language={l} />
      </Section>

      {/* 4. Social Security */}
      <Section title={l === 'es' ? 'Seguridad Social' : 'Social Security'} icon={<Shield size={16} />}>
        <BoolField label={l === 'es' ? 'No tengo número' : "I don't have a number"} value={formData.noSocialSecurity} onChange={(v) => up({ noSocialSecurity: v })} language={l} />
        {!formData.noSocialSecurity && (
          <Field label={l === 'es' ? 'Número' : 'Number'} value={formData.socialSecurity} onSave={(v) => up({ socialSecurity: v })} />
        )}
      </Section>

      {/* 5. Marital */}
      <Section title={l === 'es' ? 'Estado civil' : 'Marital status'} icon={<Heart size={16} />}>
        <BoolField label={l === 'es' ? 'Casado/a' : 'Married'} value={formData.isMarried} onChange={(v) => up({ isMarried: v })} language={l} />
        {formData.isMarried && (
          <>
            <SelectField
              label={l === 'es' ? 'Régimen matrimonial' : 'Marital regime'}
              value={formData.maritalRegime ?? ''}
              displayValue={fmtMarital(formData.maritalRegime, l)}
              options={[
                { value: 'separacion-bienes', label: l === 'es' ? 'Separación de bienes' : 'Separation of assets' },
                { value: 'gananciales', label: l === 'es' ? 'Sociedad de gananciales' : 'Community property' },
                { value: 'participacion', label: l === 'es' ? 'Régimen de participación' : 'Participation regime' },
              ]}
              onSave={(v) => up({ maritalRegime: v as MaritalRegime })}
            />
            {formData.maritalRegime === 'gananciales' && (
              <>
                <Field label={l === 'es' ? 'Nombre del cónyuge' : 'Spouse name'} value={formData.spouseIdExtracted.name} onSave={(v) => up({ spouseIdExtracted: { ...formData.spouseIdExtracted, name: v } })} />
                <Field label={l === 'es' ? 'Fecha de nacimiento (cónyuge)' : 'Spouse date of birth'} value={formData.spouseIdExtracted.dob} type="date" onSave={(v) => up({ spouseIdExtracted: { ...formData.spouseIdExtracted, dob: v } })} />
              </>
            )}
          </>
        )}
      </Section>

      {/* 6. Company — SL only */}
      {isSL && (
        <Section title={l === 'es' ? 'Empresa' : 'Company'} icon={<Building2 size={16} />}>
          {isExistingSL && (
            <>
              <Field label={l === 'es' ? 'Nombre de la empresa' : 'Company name'} value={formData.companyName} onSave={(v) => up({ companyName: v })} />
              <Field label="CIF" value={formData.cifExtracted.cif} onSave={(v) => up({ cifExtracted: { ...formData.cifExtracted, cif: v } })} />
              <Field label={l === 'es' ? 'Razón social' : 'Legal name'} value={formData.cifExtracted.legalName} onSave={(v) => up({ cifExtracted: { ...formData.cifExtracted, legalName: v } })} />
              <Field label={l === 'es' ? 'Domicilio fiscal (CIF)' : 'Fiscal address (CIF)'} value={formData.cifExtracted.fiscalAddress} onSave={(v) => up({ cifExtracted: { ...formData.cifExtracted, fiscalAddress: v } })} />
              <Field label={l === 'es' ? 'Fecha de emisión' : 'Date of issuance'} value={formData.cifExtracted.dateOfIssuance} type="date" onSave={(v) => up({ cifExtracted: { ...formData.cifExtracted, dateOfIssuance: v } })} />
              <SelectField
                label={l === 'es' ? 'Estado del CIF' : 'CIF status'}
                value={formData.cifExtracted.status}
                displayValue={formData.cifExtracted.status === 'provisional' ? 'Provisional' : formData.cifExtracted.status === 'definitivo' ? 'Definitivo' : '—'}
                options={[
                  { value: 'provisional', label: 'Provisional' },
                  { value: 'definitivo', label: 'Definitivo' },
                ]}
                onSave={(v) => up({ cifExtracted: { ...formData.cifExtracted, status: v as 'provisional' | 'definitivo' | '' } })}
              />
              <Field label={l === 'es' ? 'Socios (escritura)' : 'Shareholders (deed)'} value={formData.notaryExtracted.shareholders} onSave={(v) => up({ notaryExtracted: { ...formData.notaryExtracted, shareholders: v } })} />
              <Field label={l === 'es' ? 'Objeto social' : 'Corporate purpose'} value={formData.notaryExtracted.corporatePurpose} onSave={(v) => up({ notaryExtracted: { ...formData.notaryExtracted, corporatePurpose: v } })} />
              <Field label={l === 'es' ? 'Capital social (escritura)' : 'Share capital (deed)'} value={formData.notaryExtracted.shareCapital} onSave={(v) => up({ notaryExtracted: { ...formData.notaryExtracted, shareCapital: v } })} />
              <Field label={l === 'es' ? 'Órgano de gobierno' : 'Governance body'} value={formData.notaryExtracted.governance} onSave={(v) => up({ notaryExtracted: { ...formData.notaryExtracted, governance: v } })} />
              <Field label={l === 'es' ? 'Administrador' : 'Administrator'} value={formData.notaryExtracted.administrator} onSave={(v) => up({ notaryExtracted: { ...formData.notaryExtracted, administrator: v } })} />
            </>
          )}
          {isNewSL && (
            <>
              <Field label={l === 'es' ? 'Opciones de nombre' : 'Name options'} value={formData.companyNameOptions.filter(Boolean).join(', ')} onSave={(v) => up({ companyNameOptions: v.split(',').map((s) => s.trim()).concat(Array(5).fill('')).slice(0, 5) })} />
              <SelectField
                label={l === 'es' ? 'Gobernanza' : 'Governance'}
                value={formData.governanceType ?? ''}
                displayValue={fmtGovernance(formData.governanceType, l)}
                options={[
                  { value: 'sole', label: l === 'es' ? 'Administrador único' : 'Sole administrator' },
                  { value: 'solidary', label: l === 'es' ? 'Administradores solidarios' : 'Solidary administrators' },
                  { value: 'joint', label: l === 'es' ? 'Administradores mancomunados' : 'Joint administrators' },
                ]}
                onSave={(v) => up({ governanceType: v as GovernanceType })}
              />
              <Field label={l === 'es' ? 'Administradores' : 'Administrators'} value={formData.administrators.filter(Boolean).join(', ')} onSave={(v) => up({ administrators: v.split(',').map((s) => s.trim()) })} />
              <Field label={l === 'es' ? 'Capital social' : 'Share capital'} value={formData.capitalAmount} type="number" onSave={(v) => up({ capitalAmount: v })} />
              {formData.socios.filter((s) => s.name).map((s, i) => (
                <Field key={i} label={`${l === 'es' ? 'Socio' : 'Shareholder'} ${i + 1}`} value={`${s.name} — ${s.percentage}%`} onSave={(v) => {
                  const match = v.match(/^(.+?)\s*—\s*(\d+)%?$/);
                  if (match) {
                    const newSocios = [...formData.socios];
                    newSocios[i] = { ...newSocios[i], name: match[1].trim(), percentage: Number(match[2]) };
                    up({ socios: newSocios });
                  }
                }} />
              ))}
            </>
          )}
        </Section>
      )}

      {/* 7. Activity */}
      <Section title={l === 'es' ? 'Actividad' : 'Activity'} icon={<Briefcase size={16} />}>
        {formData.activities.length > 0 && (
          <Field label={l === 'es' ? 'Actividades' : 'Activities'} value={formData.activities.join(', ')} onSave={(v) => up({ activities: v.split(',').map((s) => s.trim()).filter(Boolean) })} />
        )}
        <Field
          label={l === 'es' ? 'Tipo de actividad' : 'Activity type'}
          value={fmtArr(ACTIVITY_TYPE_MAP, formData.activityType, l)}
          onSave={() => {}}
        />
        <Field
          label={l === 'es' ? 'Tipo de cliente' : 'Client type'}
          value={fmtArr(CLIENT_TYPE_MAP, formData.clientType, l)}
          onSave={() => {}}
        />
        <Field
          label={l === 'es' ? 'Ámbito geográfico' : 'Geographic area'}
          value={fmtArr(AREA_MAP, formData.activityArea, l)}
          onSave={() => {}}
        />
        <Field label={l === 'es' ? 'Beneficio estimado (€)' : 'Estimated benefit (€)'} value={formData.estimatedBenefit} onSave={(v) => up({ estimatedBenefit: v })} />
        {isAutonomo && (
          <Field label={l === 'es' ? 'Fecha de alta' : 'Registration date'} value={formData.registrationDate} type="date" onSave={(v) => up({ registrationDate: v })} />
        )}
      </Section>

      {/* 8. Address */}
      <Section title={l === 'es' ? 'Dirección' : 'Address'} icon={<MapPin size={16} />}>
        <BoolField label={l === 'es' ? 'Domicilio = dirección fiscal' : 'Home = fiscal address'} value={formData.homeSameAsFiscal} onChange={(v) => up({ homeSameAsFiscal: v })} language={l} />
        {!formData.homeSameAsFiscal && (
          <>
            <Field label={l === 'es' ? 'Calle y número' : 'Street and number'} value={formData.fiscalStreet} onSave={(v) => up({ fiscalStreet: v })} />
            <Field label={l === 'es' ? 'Piso / puerta' : 'Floor / door'} value={formData.fiscalFloor} onSave={(v) => up({ fiscalFloor: v })} />
            <Field label={l === 'es' ? 'Código postal' : 'Postal code'} value={formData.fiscalCP} onSave={(v) => up({ fiscalCP: v })} />
            <Field label={l === 'es' ? 'Ciudad' : 'City'} value={formData.fiscalCity} onSave={(v) => up({ fiscalCity: v })} />
            <Field label={l === 'es' ? 'Provincia' : 'Province'} value={formData.fiscalProvince} onSave={(v) => up({ fiscalProvince: v })} />
          </>
        )}
        <BoolField label={l === 'es' ? 'Dirección de notificación diferente' : 'Different notification address'} value={formData.hasDifferentNotificationAddress} onChange={(v) => up({ hasDifferentNotificationAddress: v })} language={l} />
        {formData.hasDifferentNotificationAddress && (
          <Field label={l === 'es' ? 'Dirección de notificación' : 'Notification address'} value={formData.notificationAddress} onSave={(v) => up({ notificationAddress: v })} />
        )}
        <BoolField label={l === 'es' ? 'Local / establecimiento físico' : 'Physical premises'} value={formData.hasPremises ?? false} onChange={(v) => up({ hasPremises: v })} language={l} />
        {formData.hasPremises && (
          <Field label={l === 'es' ? 'Dirección del local' : 'Premises address'} value={formData.premisesAddress} onSave={(v) => up({ premisesAddress: v })} />
        )}
        <BoolField label={l === 'es' ? 'Otro local' : 'Other premises'} value={formData.hasOtherLocal} onChange={(v) => up({ hasOtherLocal: v })} language={l} />
        {formData.hasOtherLocal && (
          <Field label={l === 'es' ? 'Dirección del otro local' : 'Other premises address'} value={formData.otherLocalAddress} onSave={(v) => up({ otherLocalAddress: v })} />
        )}
        <BoolField label={l === 'es' ? 'Licencia de apertura' : 'Opening licence'} value={formData.needsOpeningLicence} onChange={(v) => up({ needsOpeningLicence: v })} language={l} />
      </Section>

      {/* 9. Employees */}
      <Section title={l === 'es' ? 'Empleados' : 'Employees'} icon={<Users size={16} />}>
        <BoolField label={l === 'es' ? 'Tiene empleados' : 'Has employees'} value={formData.hasEmployees} onChange={(v) => up({ hasEmployees: v })} language={l} />
        {formData.hasEmployees && (
          <Field label={l === 'es' ? 'Número de empleados' : 'Number of employees'} value={formData.employeeCount} onSave={(v) => up({ employeeCount: v })} />
        )}
        <BoolField label={l === 'es' ? 'Planea contratar' : 'Plans to hire'} value={formData.planningEmployees} onChange={(v) => up({ planningEmployees: v })} language={l} />
        {formData.planningEmployees && (
          <Field label={l === 'es' ? 'Desde cuándo' : 'Starting from'} value={formData.employeesFrom} type="date" onSave={(v) => up({ employeesFrom: v })} />
        )}
        <BoolField label={l === 'es' ? 'Necesita nóminas' : 'Needs payroll'} value={formData.needsPayroll} onChange={(v) => up({ needsPayroll: v })} language={l} />
      </Section>

      {/* 10. Benefits — autonomo only */}
      {isAutonomo && (
        <Section title={l === 'es' ? 'Prestaciones' : 'Benefits'} icon={<Banknote size={16} />}>
          <BoolField label={l === 'es' ? 'Prestación por desempleo' : 'Unemployment benefit'} value={formData.hasUnemploymentBenefits} onChange={(v) => up({ hasUnemploymentBenefits: v })} language={l} />
          <BoolField label={l === 'es' ? 'Otra prestación' : 'Other benefit'} value={formData.hasOtherBenefits} onChange={(v) => up({ hasOtherBenefits: v })} language={l} />
          {formData.hasOtherBenefits && (
            <Field label={l === 'es' ? 'Descripción' : 'Description'} value={formData.otherBenefitsDescription} onSave={(v) => up({ otherBenefitsDescription: v })} />
          )}
          <BoolField label={l === 'es' ? 'Trabaja por cuenta ajena' : 'Also employed'} value={formData.hasEmployer} onChange={(v) => up({ hasEmployer: v })} language={l} />
        </Section>
      )}

      {/* 11. Digital Certificate */}
      <Section title={l === 'es' ? 'Certificado digital' : 'Digital certificate'} icon={<ShieldCheck size={16} />}>
        <BoolField label={l === 'es' ? 'Tiene certificado digital' : 'Has digital certificate'} value={formData.hasDigitalCert} onChange={(v) => up({ hasDigitalCert: v })} language={l} />
        <Field label={l === 'es' ? 'Contraseña' : 'Password'} value={formData.certPassword} displayValue={formData.certPassword ? '••••••••' : '—'} onSave={(v) => up({ certPassword: v })} />
        <Field label={l === 'es' ? 'Contraseña (titular)' : 'Password (owner)'} value={formData.ownerCertPassword} displayValue={formData.ownerCertPassword ? '••••••••' : '—'} onSave={(v) => up({ ownerCertPassword: v })} />
        <Field label={l === 'es' ? 'Contraseña (empresa)' : 'Password (company)'} value={formData.companyCertPassword} displayValue={formData.companyCertPassword ? '••••••••' : '—'} onSave={(v) => up({ companyCertPassword: v })} />
      </Section>

      {/* 12. Previous History */}
      {(isExistingSL || isExistingAutonomo || isNewAutonomo) && (
        <Section title={l === 'es' ? 'Historial previo' : 'Previous history'} icon={<Clock size={16} />}>
          {(isExistingSL || isExistingAutonomo) && (
            <>
              <BoolField label={l === 'es' ? 'Tiene gestor anterior' : 'Has previous accountant'} value={formData.hasClientHistory} onChange={(v) => up({ hasClientHistory: v })} language={l} />
              {formData.hasClientHistory && (
                <Field label={l === 'es' ? 'Email del gestor anterior' : 'Previous accountant email'} value={formData.oldGestorEmail} type="email" onSave={(v) => up({ oldGestorEmail: v })} />
              )}
            </>
          )}
          {isNewAutonomo && (
            <>
              <BoolField label={l === 'es' ? 'Fue autónomo antes' : 'Was self-employed before'} value={formData.wasAutonomoBefore ?? false} onChange={(v) => up({ wasAutonomoBefore: v })} language={l} />
              {formData.wasAutonomoBefore && (
                <Field label={l === 'es' ? 'Fecha de baja' : 'Deregistration date'} value={formData.previousAutonomoDate} type="date" onSave={(v) => up({ previousAutonomoDate: v })} />
              )}
            </>
          )}
        </Section>
      )}

      {/* Hidden form for step-form submit pattern */}
      <form id="step-form" onSubmit={(e) => { e.preventDefault(); onValid?.(); }} />
    </div>
  );
}
