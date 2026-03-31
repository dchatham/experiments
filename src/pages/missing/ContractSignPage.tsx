import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { Check, Info, ChevronLeft, FileText, Shield, User, Building2 } from 'lucide-react';

const steps = [
  { labelEn: 'Account',  labelEs: 'Cuenta',   done: true,   path: '/signup' },
  { labelEn: 'Contract', labelEs: 'Contrato',  active: true, path: '/contract-sign' },
  { labelEn: 'Payment',  labelEs: 'Pago',      done: false,  path: '/onboarding-payment' },
  { labelEn: 'Done',     labelEs: 'Listo',     done: false,  path: '/onboarding-done' },
];

type ClientType = 'autonomo' | 'sociedad';

const DOCS: Record<ClientType, { nameEn: string; nameEs: string; required: boolean }[]> = {
  autonomo: [
    { nameEn: 'Service Contract — Autónomo', nameEs: 'Contrato de Servicios — Autónomo', required: true },
    { nameEn: 'Certificate Authorization', nameEs: 'Autorización Certificado Digital', required: true },
  ],
  sociedad: [
    { nameEn: 'Service Contract — Sociedad', nameEs: 'Contrato de Servicios — Sociedad', required: true },
    { nameEn: 'Certificate Authorization', nameEs: 'Autorización Certificado Digital', required: true },
  ],
};

const WHAT_SIGNING_EN = [
  'Access to your tax and accounting data',
  'Representation before the AEAT',
  'Authorization to file tax returns',
  'Monthly recurring billing',
];
const WHAT_SIGNING_ES = [
  'Acceso a tus datos fiscales y contables',
  'Representación ante la AEAT',
  'Autorización de presentación de modelos',
  'Facturación mensual recurrente',
];

// Mock client data (pre-filled from onboarding step)
const CLIENT = {
  name: 'María García López',
  email: 'maria@techsolutions.es',
  nif: '12345678A',
  address: 'Calle Gran Vía 42, 2ºB, Madrid, 28013',
  plan: 'Autónomo · €49/mes',
};

export const ContractSignPage = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const [clientType, setClientType] = useState<ClientType>('autonomo');
  const [signatureText, setSignatureText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <BackLink />

        {/* Stepper */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => step.path && navigate(step.path)}
                disabled={!step.done && !step.active}
                className={`flex items-center gap-1.5 transition-opacity ${
                  step.active ? 'text-[#1a1a18] dark:text-white font-semibold cursor-default'
                  : step.done ? 'text-[#3B6D11] dark:text-green-400 hover:opacity-70 cursor-pointer'
                  : 'text-[#9c9a92] dark:text-gray-500 cursor-not-allowed opacity-50'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  step.active ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900'
                  : step.done ? 'bg-[#EAF3DE] dark:bg-green-900 text-[#3B6D11] dark:text-green-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-[#9c9a92] dark:text-gray-500'
                }`}>
                  {step.done ? <Check size={12} /> : i + 1}
                </div>
                <span className="text-sm">{lang === 'en' ? step.labelEn : step.labelEs}</span>
              </button>
              {i < steps.length - 1 && (
                <div className="w-8 h-px bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>

        {/* Client type toggle */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setClientType('autonomo')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              clientType === 'autonomo'
                ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 border-transparent'
                : 'bg-white dark:bg-gray-800 text-[#6b6b66] dark:text-gray-400 border-black/[0.09] dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <User size={12} />
            {lang === 'en' ? 'Autónomo' : 'Autónomo'}
          </button>
          <button
            onClick={() => setClientType('sociedad')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              clientType === 'sociedad'
                ? 'bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 border-transparent'
                : 'bg-white dark:bg-gray-800 text-[#6b6b66] dark:text-gray-400 border-black/[0.09] dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Building2 size={12} />
            {lang === 'en' ? 'Sociedad' : 'Sociedad'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Document viewer */}
          <div className="md:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-dashed border-black/20 dark:border-gray-600 min-h-[500px] flex flex-col p-8">
              {/* Pre-filled client data header */}
              <div className="border-b border-black/[0.06] dark:border-gray-700 pb-5 mb-5">
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={16} className="text-[#9c9a92] dark:text-gray-500" />
                  <span className="text-xs font-semibold text-[#9c9a92] dark:text-gray-500 uppercase tracking-wide">
                    {lang === 'en' ? 'Tax Services Contract — Candosa' : 'Contrato de Servicios Fiscales — Candosa'}
                  </span>
                  <span className="ml-auto text-xs text-[#9c9a92] dark:text-gray-500">v2.4 · 1 Jan 2026</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#9c9a92] dark:text-gray-500 mb-0.5">{lang === 'en' ? 'Client name' : 'Nombre del cliente'}</p>
                    <p className="font-medium text-[#1a1a18] dark:text-white">{CLIENT.name}</p>
                  </div>
                  <div>
                    <p className="text-[#9c9a92] dark:text-gray-500 mb-0.5">NIF</p>
                    <p className="font-medium text-[#1a1a18] dark:text-white">{CLIENT.nif}</p>
                  </div>
                  <div>
                    <p className="text-[#9c9a92] dark:text-gray-500 mb-0.5">{lang === 'en' ? 'Email' : 'Correo'}</p>
                    <p className="font-medium text-[#1a1a18] dark:text-white">{CLIENT.email}</p>
                  </div>
                  <div>
                    <p className="text-[#9c9a92] dark:text-gray-500 mb-0.5">{lang === 'en' ? 'Plan' : 'Plan'}</p>
                    <p className="font-medium text-[#1a1a18] dark:text-white">{CLIENT.plan}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[#9c9a92] dark:text-gray-500 mb-0.5">{lang === 'en' ? 'Address' : 'Dirección'}</p>
                    <p className="font-medium text-[#1a1a18] dark:text-white">{CLIENT.address}</p>
                  </div>
                </div>
              </div>
              {/* Contract body placeholder */}
              <div className="space-y-2 mb-8">
                {[80, 100, 90, 70, 100, 85, 75, 95, 60, 100, 88, 72].map((w, i) => (
                  <div key={i} className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full" style={{ width: `${w}%` }} />
                ))}
              </div>

              {/* Signature area */}
              <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&display=swap" />
              <div className="mt-auto border-t border-black/[0.06] dark:border-gray-700 pt-6">
                <p className="text-xs text-[#9c9a92] dark:text-gray-500 mb-3">
                  {lang === 'en' ? 'Type your full name to sign' : 'Escribe tu nombre completo para firmar'}
                </p>
                {/* Signature display */}
                <div
                  onClick={() => inputRef.current?.focus()}
                  className="h-16 border border-black/[0.09] dark:border-gray-600 rounded-lg bg-[#fafaf9] dark:bg-gray-800 flex items-center px-4 cursor-text mb-2"
                >
                  {signatureText ? (
                    <span
                      style={{ fontFamily: "'Dancing Script', cursive", fontSize: '28px', color: '#1a1a18', lineHeight: 1 }}
                      className="dark:text-white select-none"
                    >
                      {signatureText}
                    </span>
                  ) : (
                    <span className="text-sm text-[#c4c2ba] dark:text-gray-600 select-none">
                      {lang === 'en' ? 'Your signature…' : 'Tu firma…'}
                    </span>
                  )}
                </div>
                {/* Hidden input */}
                <input
                  ref={inputRef}
                  type="text"
                  value={signatureText}
                  onChange={e => setSignatureText(e.target.value)}
                  className="sr-only"
                  aria-label={lang === 'en' ? 'Type your signature' : 'Escribe tu firma'}
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                    {lang === 'en' ? 'Auto-populated via YouSign · Review before signing' : 'Generado automáticamente vía YouSign · Revisar antes de firmar'}
                  </p>
                  {signatureText && (
                    <button
                      onClick={() => setSignatureText('')}
                      className="text-xs text-[#9c9a92] dark:text-gray-500 hover:text-[#1a1a18] dark:hover:text-white transition-colors"
                    >
                      {lang === 'en' ? 'Clear' : 'Borrar'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-3">
                {lang === 'en' ? 'Documents to sign' : 'Documentos a firmar'}
              </h3>
              <ul className="space-y-2">
                {DOCS[clientType].map((doc, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-[#6b6b66] dark:text-gray-400">
                    <FileText size={14} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0" />
                    {lang === 'en' ? doc.nameEn : doc.nameEs}
                    {doc.required && <span className="ml-auto text-xs text-[#A32D2D] dark:text-red-400">*</span>}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-3">
                {lang === 'en' ? "What you're signing" : 'Qué estás firmando'}
              </h3>
              <ul className="space-y-2">
                {(lang === 'en' ? WHAT_SIGNING_EN : WHAT_SIGNING_ES).map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#6b6b66] dark:text-gray-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#9c9a92] dark:bg-gray-500 mt-1.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-start gap-2 bg-[#E6F1FB] dark:bg-blue-900/20 border border-[#185FA5]/20 dark:border-blue-700 rounded-lg p-3">
              <Info size={14} className="text-[#185FA5] dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-[#185FA5] dark:text-blue-300">
                {lang === 'en'
                  ? 'The signature is digital and legally binding under EU eIDAS Regulation.'
                  : 'La firma es digital y legalmente vinculante según el Reglamento eIDAS de la UE.'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => navigate('/onboarding-payment')}
                disabled={!signatureText.trim()}
                className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Shield size={14} />
                {lang === 'en' ? 'Sign your contract' : 'Firmar y continuar'}
              </button>
              <button
                onClick={() => navigate('/onboarding')}
                className="w-full px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors"
              >
                <ChevronLeft size={14} />
                {lang === 'en' ? 'Go back' : 'Volver'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
