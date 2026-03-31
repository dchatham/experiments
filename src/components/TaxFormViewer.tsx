import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';

interface TaxFormViewerProps {
  modelo: string;
  obligationId: string;
  name: string;
  nameEs: string;
  period: string;
  periodEs: string;
  dueDate: Date;
  status: 'pending' | 'filed' | 'overdue';
  customerName: string;
  language: 'en' | 'es';
}

// Seeded PRNG for deterministic form values
const seededRandom = (seed: number): number => {
  const x = Math.sin(seed + 7) * 10000;
  return x - Math.floor(x);
};
const hashStr = (s: string): number => {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; }
  return Math.abs(h);
};
const fmtEur = (n: number) =>
  new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' €';
const fmtInt = (n: number) =>
  new Intl.NumberFormat('es-ES').format(Math.round(n));

// ─── shared sub-components ─────────────────────────────────────────────────

const FormHeader: React.FC<{ modelo: string; title: string; period: string; customerName: string; status: 'pending' | 'filed' | 'overdue' }> =
  ({ modelo, title, period, customerName, status }) => (
    <div className="flex-shrink-0">
      {/* AEAT-style top bar */}
      <div className="bg-gray-900 dark:bg-gray-950 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white rounded px-2 py-1">
            <span className="text-gray-900 text-xs font-black tracking-widest">AEAT</span>
          </div>
          <span className="text-white text-xs font-medium tracking-wide">AGENCIA TRIBUTARIA</span>
        </div>
        <div className="flex items-center gap-2">
          {status === 'filed' ? (
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-900/50 px-2 py-0.5 rounded-full border border-emerald-700">
              <CheckCircle2 size={11} /> Presentado
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-900/50 px-2 py-0.5 rounded-full border border-amber-700">
              <Clock size={11} /> Pendiente
            </span>
          )}
        </div>
      </div>
      {/* Form ID row */}
      <div className="bg-primary-600 px-5 py-2.5 flex items-center justify-between">
        <div>
          <span className="text-white text-2xl font-black tracking-tight">Modelo {modelo}</span>
          <p className="text-primary-200 text-xs mt-0.5">{title}</p>
        </div>
        <div className="text-right">
          <p className="text-white text-sm font-semibold">{period}</p>
        </div>
      </div>
      {/* Declarant row */}
      <div className="bg-primary-50 dark:bg-primary-900/20 border-b border-primary-200 dark:border-primary-800 px-5 py-2 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-primary-500 dark:text-primary-400 font-medium">NIF</p>
          <p className="text-xs font-mono font-semibold text-gray-900 dark:text-white">B{Math.abs(hashStr(customerName) % 90000000) + 10000000}</p>
        </div>
        <div>
          <p className="text-xs text-primary-500 dark:text-primary-400 font-medium">Razón Social</p>
          <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{customerName}</p>
        </div>
        <div>
          <p className="text-xs text-primary-500 dark:text-primary-400 font-medium">Período</p>
          <p className="text-xs font-semibold text-gray-900 dark:text-white">{period}</p>
        </div>
      </div>
    </div>
  );

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <div className="bg-gray-100 dark:bg-gray-700/50 px-4 py-1.5 border-t border-b border-gray-200 dark:border-gray-600">
    <p className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">{title}</p>
  </div>
);

const Row: React.FC<{ casilla: string | number; label: string; value: string; bold?: boolean; highlight?: boolean }> =
  ({ casilla, label, value, bold, highlight }) => (
    <div className={`flex items-center gap-2 px-4 py-1.5 border-b border-gray-100 dark:border-gray-700/50 last:border-0 ${highlight ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
      <span className="w-8 text-center text-xs font-mono bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded px-1 py-0.5 flex-shrink-0">{casilla}</span>
      <span className={`flex-1 text-xs ${bold ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>{label}</span>
      <span className={`text-xs font-mono w-32 text-right flex-shrink-0 ${highlight || bold ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-200'}`}>{value}</span>
    </div>
  );

const ResultBox: React.FC<{ label: string; value: string; positive: boolean }> = ({ label, value, positive }) => (
  <div className={`mx-4 mb-4 mt-3 rounded-lg p-3 flex items-center justify-between ${positive ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800'}`}>
    <span className={`text-sm font-bold uppercase tracking-wide ${positive ? 'text-red-700 dark:text-red-300' : 'text-emerald-700 dark:text-emerald-300'}`}>{label}</span>
    <span className={`text-xl font-black font-mono ${positive ? 'text-red-700 dark:text-red-300' : 'text-emerald-700 dark:text-emerald-300'}`}>{value}</span>
  </div>
);

// ─── Modelo 303 ─────────────────────────────────────────────────────────────

const Modelo303: React.FC<{ customerName: string; period: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, status }) => {
  const s = hashStr(customerName + '303');
  const base21 = Math.round(seededRandom(s) * 80000 + 15000);
  const base10 = Math.round(seededRandom(s + 1) * 30000 + 5000);
  const base4  = Math.round(seededRandom(s + 2) * 10000 + 1000);
  const c21 = Math.round(base21 * 0.21);
  const c10 = Math.round(base10 * 0.10);
  const c4  = Math.round(base4  * 0.04);
  const totalDev = c21 + c10 + c4;
  const baseDed  = Math.round(seededRandom(s + 3) * 50000 + 8000);
  const cDed     = Math.round(baseDed * 0.21);
  const cInv     = Math.round(seededRandom(s + 4) * 5000);
  const totalDed = cDed + cInv;
  const resultado = totalDev - totalDed;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="303" title="IVA — Autoliquidación Trimestral" period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="I — IVA Devengado (Régimen General)" />
        <Row casilla="01" label="Base imponible tipo general 21%" value={fmtEur(base21)} />
        <Row casilla="02" label="Cuota devengada tipo general 21%" value={fmtEur(c21)} />
        <Row casilla="03" label="Base imponible tipo reducido 10%" value={fmtEur(base10)} />
        <Row casilla="04" label="Cuota devengada tipo reducido 10%" value={fmtEur(c10)} />
        <Row casilla="05" label="Base imponible tipo superreducido 4%" value={fmtEur(base4)} />
        <Row casilla="06" label="Cuota devengada tipo superreducido 4%" value={fmtEur(c4)} />
        <Row casilla="27" label="Total cuotas IVA devengado" value={fmtEur(totalDev)} bold />

        <SectionHeader title="II — IVA Deducible" />
        <Row casilla="28" label="Cuotas soportadas — bienes y servicios corrientes" value={fmtEur(cDed)} />
        <Row casilla="29" label="Cuotas soportadas — bienes de inversión" value={fmtEur(cInv)} />
        <Row casilla="36" label="Total cuotas IVA deducible" value={fmtEur(totalDed)} bold />

        <SectionHeader title="III — Resultado" />
        <Row casilla="46" label="Diferencia (Cas. 27 − 36)" value={fmtEur(resultado)} highlight />
        <Row casilla="64" label="Suma de resultados anteriores" value={fmtEur(resultado)} />
        <Row casilla="69" label="Resultado declaración (antes de compensaciones)" value={fmtEur(resultado)} highlight />
        <ResultBox label={resultado >= 0 ? 'Cuota a ingresar' : 'A devolver'} value={fmtEur(Math.abs(resultado))} positive={resultado >= 0} />
      </div>
    </div>
  );
};

// ─── Modelo 130 ─────────────────────────────────────────────────────────────

const Modelo130: React.FC<{ customerName: string; period: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, status }) => {
  const s = hashStr(customerName + '130');
  const ingresos  = Math.round(seededRandom(s) * 60000 + 10000);
  const gastos    = Math.round(seededRandom(s + 1) * 30000 + 5000);
  const rn        = ingresos - gastos;
  const reduccion = rn > 12000 ? Math.round(rn * 0.02) : 0;
  const rnr       = rn - reduccion;
  const pago20    = Math.round(rnr * 0.20);
  const retenciones = Math.round(seededRandom(s + 2) * 3000);
  const pagosPrev   = Math.round(seededRandom(s + 3) * 4000);
  const resultado   = Math.max(0, pago20 - retenciones - pagosPrev);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="130" title="IRPF — Pago Fraccionado (Estimación Directa)" period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="Apartado I — Actividades en Estimación Directa" />
        <Row casilla="01" label="Ingresos computables del período" value={fmtEur(ingresos)} />
        <Row casilla="02" label="Gastos fiscalmente deducibles del período" value={fmtEur(gastos)} />
        <Row casilla="03" label="Rendimiento neto (01 − 02)" value={fmtEur(rn)} bold />
        <Row casilla="04" label="Reducción R.N. actividades de escasa cuantía" value={fmtEur(reduccion)} />
        <Row casilla="05" label="Rendimiento neto reducido (03 − 04)" value={fmtEur(rnr)} />
        <Row casilla="06" label="20% del rendimiento neto reducido" value={fmtEur(pago20)} highlight />

        <SectionHeader title="Apartado II — Deducciones y Pagos Previos" />
        <Row casilla="07" label="Retenciones soportadas en el trimestre" value={fmtEur(retenciones)} />
        <Row casilla="08" label="Pagos fraccionados de trimestres anteriores" value={fmtEur(pagosPrev)} />

        <SectionHeader title="Liquidación" />
        <Row casilla="09" label="Resultado (06 − 07 − 08)" value={fmtEur(resultado)} highlight bold />
        <ResultBox label={resultado > 0 ? 'Cuota a ingresar' : 'Sin cuota (negativo = 0)'} value={fmtEur(resultado)} positive={resultado > 0} />
      </div>
    </div>
  );
};

// ─── Modelo 111 ─────────────────────────────────────────────────────────────

const Modelo111: React.FC<{ customerName: string; period: string; obligationId: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, obligationId, status }) => {
  const isProfessional = obligationId === 'mod111b2b';
  const s = hashStr(customerName + '111' + obligationId);
  const numEmp     = isProfessional ? Math.floor(seededRandom(s) * 10) + 2 : Math.floor(seededRandom(s) * 20) + 3;
  const baseEmp    = Math.round(seededRandom(s + 1) * 60000 + 15000);
  const cuotaEmp   = Math.round(baseEmp * 0.155);
  const numProf    = isProfessional ? Math.floor(seededRandom(s + 2) * 5) + 1 : 0;
  const baseProf   = isProfessional ? Math.round(seededRandom(s + 3) * 20000 + 3000) : 0;
  const cuotaProf  = Math.round(baseProf * 0.15);
  const total = cuotaEmp + cuotaProf;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="111" title={isProfessional ? 'Retenciones — Actividades Profesionales' : 'Retenciones — Rendimientos del Trabajo'} period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="I — Rendimientos del Trabajo (Nóminas)" />
        <Row casilla="01" label="Nº de perceptores" value={fmtInt(numEmp)} />
        <Row casilla="02" label="Base de retenciones e ingresos a cuenta" value={fmtEur(baseEmp)} />
        <Row casilla="03" label="Retenciones e ingresos a cuenta" value={fmtEur(cuotaEmp)} highlight />

        {isProfessional && (
          <>
            <SectionHeader title="II — Rendimientos de Actividades Económicas (Profesionales)" />
            <Row casilla="07" label="Nº de perceptores" value={fmtInt(numProf)} />
            <Row casilla="08" label="Base de retenciones e ingresos a cuenta" value={fmtEur(baseProf)} />
            <Row casilla="09" label="Retenciones e ingresos a cuenta" value={fmtEur(cuotaProf)} highlight />
          </>
        )}

        <SectionHeader title="Resultado" />
        <Row casilla="28" label="Total retenciones e ingresos a cuenta" value={fmtEur(total)} bold />
        <Row casilla="29" label="Ingresos a cuenta previos (declaración complementaria)" value={fmtEur(0)} />
        <ResultBox label="Total a ingresar" value={fmtEur(total)} positive={true} />
      </div>
    </div>
  );
};

// ─── Modelo 115 ─────────────────────────────────────────────────────────────

const Modelo115: React.FC<{ customerName: string; period: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, status }) => {
  const s = hashStr(customerName + '115');
  const numPerc = Math.floor(seededRandom(s) * 4) + 1;
  const base    = Math.round(seededRandom(s + 1) * 20000 + 3000);
  const cuota   = Math.round(base * 0.19);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="115" title="Retenciones e Ingresos a Cuenta — Arrendamientos" period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="Datos de la Declaración" />
        <Row casilla="1" label="Nº de perceptores (arrendadores)" value={fmtInt(numPerc)} />
        <Row casilla="2" label="Base de las retenciones e ingresos a cuenta" value={fmtEur(base)} />
        <Row casilla="3" label="Retenciones e ingresos a cuenta (19%)" value={fmtEur(cuota)} highlight />
        <Row casilla="4" label="Importe ingresado previamente (complementaria)" value={fmtEur(0)} />
        <SectionHeader title="Resultado" />
        <Row casilla="5" label="Resultado a ingresar (Cas. 3 − 4)" value={fmtEur(cuota)} bold highlight />
        <ResultBox label="Cuota a ingresar" value={fmtEur(cuota)} positive={true} />
      </div>
    </div>
  );
};

// ─── Modelo 390 ─────────────────────────────────────────────────────────────

const Modelo390: React.FC<{ customerName: string; period: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, status }) => {
  const s = hashStr(customerName + '390');
  const volOp     = Math.round(seededRandom(s) * 500000 + 50000);
  const baseInt21 = Math.round(seededRandom(s + 1) * 300000 + 60000);
  const baseInt10 = Math.round(seededRandom(s + 2) * 100000 + 20000);
  const baseInt4  = Math.round(seededRandom(s + 3) * 40000 + 5000);
  const totalDev  = Math.round((baseInt21 * 0.21) + (baseInt10 * 0.10) + (baseInt4 * 0.04));
  const totalDed  = Math.round(totalDev * 0.72);
  const resultado = totalDev - totalDed;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="390" title="IVA — Resumen Anual" period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="Datos Estadísticos" />
        <Row casilla="99" label="CNAE de la actividad principal" value={fmtInt(6201)} />
        <Row casilla="100" label="Volumen de operaciones del ejercicio" value={fmtEur(volOp)} />
        <Row casilla="102" label="Operaciones con derecho a deducción" value={fmtEur(volOp)} />

        <SectionHeader title="IVA Devengado — Régimen General" />
        <Row casilla="01" label="Base imponible 21%" value={fmtEur(baseInt21)} />
        <Row casilla="02" label="Cuota devengada 21%" value={fmtEur(Math.round(baseInt21 * 0.21))} />
        <Row casilla="03" label="Base imponible 10%" value={fmtEur(baseInt10)} />
        <Row casilla="04" label="Cuota devengada 10%" value={fmtEur(Math.round(baseInt10 * 0.10))} />
        <Row casilla="05" label="Base imponible 4%" value={fmtEur(baseInt4)} />
        <Row casilla="06" label="Cuota devengada 4%" value={fmtEur(Math.round(baseInt4 * 0.04))} />
        <Row casilla="27" label="Total cuotas IVA devengado (anual)" value={fmtEur(totalDev)} bold />

        <SectionHeader title="IVA Deducible" />
        <Row casilla="190" label="Total cuotas IVA deducible (anual)" value={fmtEur(totalDed)} bold />

        <SectionHeader title="Resultado Liquidación Anual" />
        <Row casilla="95" label="Resultado liquidación anual" value={fmtEur(resultado)} bold highlight />
        <ResultBox label={resultado >= 0 ? 'Resultado anual a ingresar' : 'Resultado a devolver'} value={fmtEur(Math.abs(resultado))} positive={resultado >= 0} />
      </div>
    </div>
  );
};

// ─── Modelo 190 ─────────────────────────────────────────────────────────────

const Modelo190: React.FC<{ customerName: string; period: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, status }) => {
  const s = hashStr(customerName + '190');
  const numPerc = Math.floor(seededRandom(s) * 25) + 5;
  const baseA   = Math.round(seededRandom(s + 1) * 250000 + 60000);
  const cuotaA  = Math.round(baseA * 0.155);
  const baseB   = Math.round(seededRandom(s + 2) * 80000 + 10000);
  const cuotaB  = Math.round(baseB * 0.15);
  const total   = cuotaA + cuotaB;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="190" title="IRPF — Resumen Anual de Retenciones e Ingresos a Cuenta" period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="Resumen del Declarante" />
        <Row casilla="01" label="Nº total de perceptores incluidos" value={fmtInt(numPerc)} />
        <Row casilla="02" label="Total percepciones dinerarias — Rentas del trabajo (Clave A)" value={fmtEur(baseA)} />
        <Row casilla="03" label="Total retenciones sobre rentas del trabajo" value={fmtEur(cuotaA)} highlight />
        <Row casilla="04" label="Total percepciones — Actividades profesionales (Clave F)" value={fmtEur(baseB)} />
        <Row casilla="05" label="Total retenciones sobre actividades profesionales" value={fmtEur(cuotaB)} highlight />

        <SectionHeader title="Resumen Global" />
        <Row casilla="06" label="Suma total de percepciones (todas las claves)" value={fmtEur(baseA + baseB)} bold />
        <Row casilla="07" label="Suma total de retenciones e ingresos a cuenta" value={fmtEur(total)} bold highlight />
        <ResultBox label="Total retenciones declaradas" value={fmtEur(total)} positive={true} />
      </div>
    </div>
  );
};

// ─── Modelo 347 ─────────────────────────────────────────────────────────────

const Modelo347: React.FC<{ customerName: string; period: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, status }) => {
  const s = hashStr(customerName + '347');
  const providers = [
    { nif: `A${Math.abs(hashStr(customerName + 'p1')) % 90000000 + 10000000}`, name: 'Proveedor Servicios, S.A.', importe: Math.round(seededRandom(s) * 40000 + 4000), clave: 'A' },
    { nif: `B${Math.abs(hashStr(customerName + 'p2')) % 90000000 + 10000000}`, name: 'Tecnologías Cloud, S.L.', importe: Math.round(seededRandom(s + 1) * 25000 + 3500), clave: 'B' },
    { nif: `A${Math.abs(hashStr(customerName + 'p3')) % 90000000 + 10000000}`, name: 'Consultoría Fiscal, S.A.', importe: Math.round(seededRandom(s + 2) * 15000 + 3000), clave: 'B' },
    { nif: `B${Math.abs(hashStr(customerName + 'p4')) % 90000000 + 10000000}`, name: 'Suministros Industriales, S.L.', importe: Math.round(seededRandom(s + 3) * 20000 + 4500), clave: 'A' },
  ];
  const totalOps = providers.reduce((acc, p) => acc + p.importe, 0);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="347" title="Declaración Anual de Operaciones con Terceros" period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="Resumen de la Declaración" />
        <Row casilla="—" label="Total de declarados incluidos" value={fmtInt(providers.length)} bold />
        <Row casilla="—" label="Importe total de operaciones declaradas" value={fmtEur(totalOps)} bold highlight />
        <div className="p-3 text-xs text-gray-500 dark:text-gray-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 mx-4 my-2 rounded">
          Se declaran operaciones superiores a 3.005,06 € con cada tercero
        </div>

        <SectionHeader title="Detalle de Operaciones por Declarado" />
        <div className="px-4 py-2">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-600">
                <th className="text-left text-gray-500 dark:text-gray-400 font-medium py-1.5 pr-2">NIF</th>
                <th className="text-left text-gray-500 dark:text-gray-400 font-medium py-1.5 pr-2">Razón Social</th>
                <th className="text-center text-gray-500 dark:text-gray-400 font-medium py-1.5 pr-2">Cl.</th>
                <th className="text-right text-gray-500 dark:text-gray-400 font-medium py-1.5">Importe Anual</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((p, i) => (
                <tr key={i} className="border-b border-gray-100 dark:border-gray-700/50 last:border-0">
                  <td className="py-1.5 pr-2 font-mono text-gray-600 dark:text-gray-300">{p.nif}</td>
                  <td className="py-1.5 pr-2 text-gray-700 dark:text-gray-200">{p.name}</td>
                  <td className="py-1.5 pr-2 text-center">
                    <span className="px-1 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded font-semibold">{p.clave}</span>
                  </td>
                  <td className="py-1.5 font-mono text-right text-gray-900 dark:text-white font-semibold">{fmtEur(p.importe)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── Modelo 180 ─────────────────────────────────────────────────────────────

const Modelo180: React.FC<{ customerName: string; period: string; status: 'pending' | 'filed' | 'overdue' }> = ({ customerName, period, status }) => {
  const s = hashStr(customerName + '180');
  const numPerc = Math.floor(seededRandom(s) * 3) + 1;
  const baseTotal = Math.round(seededRandom(s + 1) * 60000 + 12000);
  const cuotaTotal = Math.round(baseTotal * 0.19);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <FormHeader modelo="180" title="Retenciones e Ingresos a Cuenta — Arrendamientos (Resumen Anual)" period={period} customerName={customerName} status={status} />
      <div className="overflow-y-auto flex-1">
        <SectionHeader title="Resumen de Retenciones del Ejercicio" />
        <Row casilla="01" label="Nº total de perceptores (arrendadores)" value={fmtInt(numPerc)} />
        <Row casilla="02" label="Total importe de rentas satisfechas (anual)" value={fmtEur(baseTotal)} />
        <Row casilla="03" label="Total retenciones e ingresos a cuenta practicados" value={fmtEur(cuotaTotal)} bold highlight />
        <div className="p-3 text-xs text-gray-500 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 mx-4 my-2 rounded">
          Resumen consolidado de los cuatro trimestres presentados mediante Modelo 115
        </div>

        <SectionHeader title="Detalle por Perceptor" />
        <div className="px-4 py-2">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-600">
                <th className="text-left text-gray-500 dark:text-gray-400 font-medium py-1.5 pr-2">NIF Arrendador</th>
                <th className="text-left text-gray-500 dark:text-gray-400 font-medium py-1.5 pr-2">Apellidos y Nombre</th>
                <th className="text-right text-gray-500 dark:text-gray-400 font-medium py-1.5 pr-2">Rendimientos</th>
                <th className="text-right text-gray-500 dark:text-gray-400 font-medium py-1.5">Retenciones</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: numPerc }, (_, i) => {
                const base = Math.round(seededRandom(s + 10 + i) * (baseTotal / numPerc));
                return (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-700/50 last:border-0">
                    <td className="py-1.5 pr-2 font-mono text-gray-600 dark:text-gray-300">{Math.abs(hashStr(customerName + i)) % 90000000 + 10000000}Z</td>
                    <td className="py-1.5 pr-2 text-gray-700 dark:text-gray-200">{['García López, Antonio', 'Martínez Ruiz, Carmen', 'Fernández Sanz, Luis'][i]}</td>
                    <td className="py-1.5 pr-2 font-mono text-right text-gray-900 dark:text-white">{fmtEur(base)}</td>
                    <td className="py-1.5 font-mono text-right text-gray-900 dark:text-white">{fmtEur(Math.round(base * 0.19))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ResultBox label="Total retenciones anuales declaradas" value={fmtEur(cuotaTotal)} positive={true} />
      </div>
    </div>
  );
};

// ─── Main export ─────────────────────────────────────────────────────────────

export const TaxFormViewer: React.FC<TaxFormViewerProps> = ({
  modelo, obligationId, period, periodEs, status, customerName, language,
}) => {
  const displayPeriod = language === 'en' ? period : periodEs;

  switch (modelo) {
    case '303': return <Modelo303 customerName={customerName} period={displayPeriod} status={status} />;
    case '130': return <Modelo130 customerName={customerName} period={displayPeriod} status={status} />;
    case '111': return <Modelo111 customerName={customerName} period={displayPeriod} obligationId={obligationId} status={status} />;
    case '115': return <Modelo115 customerName={customerName} period={displayPeriod} status={status} />;
    case '390': return <Modelo390 customerName={customerName} period={displayPeriod} status={status} />;
    case '190': return <Modelo190 customerName={customerName} period={displayPeriod} status={status} />;
    case '347': return <Modelo347 customerName={customerName} period={displayPeriod} status={status} />;
    case '180': return <Modelo180 customerName={customerName} period={displayPeriod} status={status} />;
    default:
      return (
        <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-sm">
          Modelo {modelo} — Vista no disponible
        </div>
      );
  }
};
