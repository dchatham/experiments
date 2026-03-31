import { Link } from 'react-router-dom';
import { ArrowLeft, GitFork, XCircle, CheckCircle2 } from 'lucide-react';

/* ─── Primitives ─── */

function StepNode({ to, label, index, variant = 'default' }: { to: string; label: string; index?: number; variant?: 'default' | 'terminal' | 'complete' }) {
  const styles = {
    default: 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:border-candosa-orange hover:text-candosa-orange',
    terminal: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:border-red-400',
    complete: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:border-emerald-400',
  };
  return (
    <Link
      to={to}
      className={`flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors ${styles[variant]}`}
    >
      {variant === 'terminal' && <XCircle size={14} className="shrink-0" />}
      {variant === 'complete' && <CheckCircle2 size={14} className="shrink-0" />}
      {variant === 'default' && index != null && (
        <span className="w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-700 text-[10px] font-semibold flex items-center justify-center text-gray-500 dark:text-gray-400 shrink-0">
          {index}
        </span>
      )}
      <span className="font-mono text-xs">{label}</span>
    </Link>
  );
}

function Connector({ fork }: { fork?: boolean }) {
  return (
    <div className="flex items-center pl-[18px] h-5">
      <div className={`w-0.5 h-full ${fork ? 'bg-candosa-orange' : 'bg-gray-200 dark:bg-gray-700'}`} />
    </div>
  );
}

function ForkLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 pl-2 py-1">
      <GitFork size={13} className="text-candosa-orange shrink-0" />
      <span className="text-xs font-semibold text-candosa-orange">{children}</span>
    </div>
  );
}

function ConditionBranch({ condition, to, label }: { condition: string; to: string; label: string }) {
  return (
    <div className="flex items-center gap-3 ml-10 py-1">
      <div className="w-8 h-0.5 bg-red-300 dark:bg-red-700 shrink-0" />
      <span className="text-[11px] text-gray-400 dark:text-gray-500 italic whitespace-nowrap">{condition}</span>
      <div className="w-4 h-0.5 bg-red-300 dark:bg-red-700 shrink-0" />
      <StepNode to={to} label={label} variant="terminal" />
    </div>
  );
}

function BranchColumn({ title, color, steps, basePath = '/onboarding' }: { title: string; color: string; steps: string[]; basePath?: string }) {
  return (
    <div className="flex flex-col">
      <div className={`border-l-[3px] ${color} pl-4 pb-2 pt-1`}>
        <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-3">{title}</p>
        <div className="flex flex-col gap-1">
          {steps.map((s, i) => (
            <div key={s} className="flex flex-col">
              <Link
                to={`${basePath}/${s}`}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs font-mono text-gray-700 dark:text-gray-300 hover:text-candosa-orange hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <span className="w-4 h-4 rounded-full bg-gray-100 dark:bg-gray-700 text-[9px] font-semibold flex items-center justify-center text-gray-400 dark:text-gray-500 shrink-0">
                  {i + 1}
                </span>
                {s}
              </Link>
              {i < steps.length - 1 && (
                <div className="pl-[7px] h-1">
                  <div className="w-0.5 h-full bg-gray-200 dark:bg-gray-700" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Page ─── */

export function OnboardingMapPage() {
  let n = 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-candosa-cream-light to-candosa-cream dark:from-gray-900 dark:to-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 h-14 flex items-center gap-4">
        <Link
          to="/"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Onboarding Route Map</h1>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-8">

        {/* ── Legend ── */}
        <div className="flex items-center gap-5 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
            Step
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20" />
            Terminal
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20" />
            Complete
          </div>
          <div className="flex items-center gap-1.5">
            <GitFork size={11} className="text-candosa-orange" />
            Fork
          </div>
        </div>

        {/* ── ONBOARDING FLOW ── */}
        <section>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">/onboarding/:stepId</h2>

          <div className="flex flex-col">
            {/* 1. auth */}
            <StepNode to="/onboarding/auth" label="auth" index={++n} />
            <Connector />

            {/* 2. name */}
            <StepNode to="/onboarding/name" label="name" index={++n} />
            <Connector />

            {/* 3. phone */}
            <StepNode to="/onboarding/phone" label="phone" index={++n} />
            <Connector />

            {/* 4. region */}
            <StepNode to="/onboarding/region" label="region" index={++n} />
            <ConditionBranch condition="region = navarra" to="/onboarding/region-refused" label="region-refused" />
            <Connector />

            {/* 5. plan */}
            <StepNode to="/onboarding/plan" label="plan" index={++n} />
            <ConditionBranch condition="region = pais-vasco + SL" to="/onboarding/plan-refused" label="plan-refused" />
            <Connector />

            {/* 6. payment */}
            <StepNode to="/onboarding/payment" label="payment" index={++n} />
            <Connector />

            {/* 7. hub */}
            <StepNode to="/onboarding/hub" label="hub" index={++n} />
            <Connector />

            {/* 8. id-upload */}
            <StepNode to="/onboarding/id-upload" label="id-upload" index={++n} />
            <Connector />

            {/* 9. iban */}
            <StepNode to="/onboarding/iban" label="iban" index={++n} />
            <Connector />

            {/* 10. social-security */}
            <StepNode to="/onboarding/social-security" label="social-security" index={++n} />
            <Connector />

            {/* 11. marital-status */}
            <StepNode to="/onboarding/marital-status" label="marital-status" index={++n} />

            {/* Fork */}
            <Connector fork />
            <ForkLabel>Fork by plan type</ForkLabel>
            <div className="h-3" />

            {/* 4 branches in a 2×2 grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ml-2">
              <BranchColumn
                title="A — Existing SL"
                color="border-blue-500"
                steps={['sl-company-name', 'sl-cif-upload', 'sl-notary-upload', 'sl-owner-cert', 'sl-company-cert', 'sl-address', 'sl-employees', 'sl-provisions', 'sl-client-history']}
              />
              <BranchColumn
                title="B — Creating SL"
                color="border-violet-500"
                steps={['new-sl-company-names', 'new-sl-activity', 'new-sl-address', 'new-sl-socios', 'new-sl-administrators', 'new-sl-capital', 'new-sl-employees', 'new-sl-provisions', 'new-sl-digital-cert']}
              />
              <BranchColumn
                title="C — Existing Autonomo"
                color="border-amber-500"
                steps={['ea-registration-date', 'ea-activity', 'ea-address', 'ea-benefits', 'ea-employer', 'ea-provisions', 'ea-digital-cert', 'ea-client-history']}
              />
              <BranchColumn
                title="D — Creating Autonomo"
                color="border-emerald-500"
                steps={['ca-activity', 'ca-past-activity', 'ca-address', 'ca-benefits', 'ca-employer', 'ca-provisions', 'ca-digital-cert']}
              />
            </div>

            {/* Post-branch */}
            <div className="h-3" />
            <Connector fork />
            <ForkLabel>Branches merge</ForkLabel>
            <Connector />

            {/* summary */}
            <StepNode to="/onboarding/summary" label="summary" index={11} />
            <Connector />

            {/* complete */}
            <StepNode to="/onboarding/complete" label="complete" variant="complete" />
          </div>
        </section>

        {/* ── WHATSAPP SCRIPT ── */}
        <section>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">/onboarding-whatsapp</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Conversational onboarding via WhatsApp simulation.</p>
          <Link
            to="/whatsapp-script"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#25D366] text-[#128c5e] dark:text-[#25D366] bg-white dark:bg-gray-900 hover:bg-[#25D366]/5 transition-colors text-sm font-medium"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            View full conversation script
          </Link>
        </section>

        {/* ── SOCIOS FLOW ── */}
        <section>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">/socios/:stepId</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Linear — no branching. Shareholder onboarding.</p>

          <div className="flex flex-col">
            {(['auth', 'phone', 'id-upload', 'iban', 'social-security', 'marital-status'] as const).map((s, i) => (
              <div key={s} className="flex flex-col">
                <StepNode to={`/socios/${s}`} label={s} index={i + 1} />
                <Connector />
              </div>
            ))}
            <StepNode to="/socios/complete" label="complete" variant="complete" />
          </div>
        </section>
      </main>
    </div>
  );
}
