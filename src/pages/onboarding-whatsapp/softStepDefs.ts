/**
 * Soft onboarding — WhatsApp conversation script
 *
 * For existing Liberfy clients migrating to Candosa.
 * Data is pre-loaded from the Liberfy migration. The client confirms,
 * pays the first Candosa subscription, and updates any changed details.
 *
 * WA constraints applied:
 *  ✓ Template for the migration notification (outside 24h window)
 *  ✓ WA Flow for data confirmation / update (3 screens)
 *  ✓ link-cta for the payment step
 *  ✓ ≤ 3 buttons per interactive message
 */

import { type WaStepDefG, type Lang } from './types';
import { type WaSoftStepId } from './computeWaSteps';

type L = Lang;
const t = (lang: L, es: string, en: string) => (lang === 'es' ? es : en);

const wsftWelcome: WaStepDefG<WaSoftStepId> = {
  id: 'wsft-welcome',
  getExchanges: (fd, lang) => [{
    messageType: 'template',
    messages: [
      t(lang,
        `¡Hola, ${fd.firstName ?? ''}! 👋\n\nTu cuenta de *Liberfy* ha sido migrada a *Candosa*, tu nuevo servicio de gestoría fiscal.\n\nEl proceso es sencillo — solo necesitas confirmar tus datos y activar tu nueva suscripción.`,
        `Hi ${fd.firstName ?? ''}! 👋\n\nYour *Liberfy* account has been migrated to *Candosa*, your new tax management service.\n\nThe process is simple — you just need to confirm your details and activate your new subscription.`),
    ],
    input: {
      type: 'buttons',
      options: [
        { label: t(lang, '✅ Activar mi cuenta', '✅ Activate my account'), value: 'start' },
        { label: t(lang, '❓ Más información', '❓ More information'),       value: 'info' },
        { label: t(lang, '🚫 No soy yo', '🚫 Not me'),                      value: 'wrong-user' },
      ],
    },
    onAnswer: (v, up) => { if (v === 'start') up({}); },
    formatAnswer: (v, l) => v === 'start'
      ? t(l, '✅ Activar mi cuenta', '✅ Activate my account')
      : v === 'wrong-user'
        ? t(l, '🚫 No soy yo', '🚫 Not me')
        : t(l, '❓ Más información', '❓ More information'),
  }],
};

const wsftMigrationSummary: WaStepDefG<WaSoftStepId> = {
  id: 'wsft-migration-summary',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '✅ *Hemos migrado lo siguiente de tu cuenta Liberfy:*\n\n• Tu información fiscal y personal\n• Historial de declaraciones (IRPF, IVA, modelos)\n• Documentos y escrituras\n• Tu asesor asignado',
        '✅ *We have migrated the following from your Liberfy account:*\n\n• Your tax and personal information\n• Filing history (IRPF, VAT, models)\n• Documents and deeds\n• Your assigned advisor'),
      t(lang,
        'Lo único que necesitas hacer es:\n1️⃣ Confirmar y actualizar tus datos de contacto\n2️⃣ Activar tu nueva suscripción mensual\n\n¿Continuamos?',
        'All you need to do is:\n1️⃣ Confirm and update your contact details\n2️⃣ Activate your new monthly subscription\n\nShall we continue?'),
    ],
    input: {
      type: 'buttons',
      options: [{ label: t(lang, '➡️ Continuar', '➡️ Continue'), value: 'continue' }],
    },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '➡️ Continuar', '➡️ Continue'),
  }],
};

const wsftPayment: WaStepDefG<WaSoftStepId> = {
  id: 'wsft-payment',
  getExchanges: (_fd, lang) => [{
    messageType: 'template',
    messages: [
      t(lang,
        '💳 *Tu nueva suscripción Candosa*\n\n📌 Plan: Gestión mensual (migración Liberfy)\n💰 Precio: *€39/mes* (precio especial de migración)\n\nEl primer cobro se realizará hoy. Cancela cuando quieras.',
        '💳 *Your new Candosa subscription*\n\n📌 Plan: Monthly management (Liberfy migration)\n💰 Price: *€39/month* (special migration price)\n\nFirst charge today. Cancel anytime.'),
    ],
    input: { type: 'link-cta', label: t(lang, '💳 Activar suscripción', '💳 Activate subscription') },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '✅ Suscripción activada', '✅ Subscription activated'),
  }],
};

const wsftUpdateData: WaStepDefG<WaSoftStepId> = {
  id: 'wsft-update-data',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '📋 Por favor, revisa y actualiza tus datos de contacto, domicilio fiscal e IBAN.\n\nHemos pre-rellenado el formulario con la información que tenemos de Liberfy.',
        '📋 Please review and update your contact details, fiscal address and IBAN.\n\nWe\'ve pre-filled the form with the information we have from Liberfy.'),
    ],
    input: { type: 'wa-flow', flowId: 'soft-update', ctaLabel: t(lang, '✏️ Revisar datos', '✏️ Review details') },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '✅ Datos actualizados', '✅ Details updated'),
  }],
};

const wsftDigitalCert: WaStepDefG<WaSoftStepId> = {
  id: 'wsft-digital-cert',
  getExchanges: (_fd, lang) => [
    {
      messages: [
        t(lang,
          '🔐 ¿Tienes un *certificado digital* personal vigente?\n\nLo necesitamos para gestionar tus declaraciones en la Agencia Tributaria.',
          '🔐 Do you have a valid personal *digital certificate*?\n\nWe need it to manage your filings with the Tax Agency.'),
      ],
      input: {
        type: 'buttons',
        options: [
          { label: t(lang, '✅ Sí, lo tengo', '✅ Yes, I have one'), value: 'yes' },
          { label: t(lang, '❌ No lo tengo', '❌ I don\'t have one'), value: 'no' },
          { label: t(lang, '❓ No sé qué es', '❓ I\'m not sure'),    value: 'info' },
        ],
      },
      onAnswer: (v, up) => up({ hasDigitalCert: v === 'yes' }),
      formatAnswer: (v, l) =>
        v === 'yes'  ? t(l, '✅ Sí, lo tengo', '✅ Yes, I have one') :
        v === 'no'   ? t(l, '❌ No lo tengo', '❌ I don\'t have one') :
                       t(l, '❓ No sé qué es', '❓ I\'m not sure'),
    },
    {
      shouldSkip: (fd) => !fd.hasDigitalCert,
      messages: [
        t(lang,
          '¿Cuál es la *contraseña* de tu certificado digital?\n\n_(Se cifra con AES-256 y nunca se almacena en texto plano)_',
          'What is the *password* for your digital certificate?\n\n_(Encrypted with AES-256, never stored in plain text)_'),
      ],
      input: {
        type: 'text',
        placeholder: t(lang, 'Contraseña del certificado', 'Certificate password'),
      },
      onAnswer: (v, up) => up({ certPassword: v }),
      formatAnswer: () => '••••••••',
    },
    {
      shouldSkip: (fd) => !!fd.hasDigitalCert,
      messages: [
        t(lang,
          '⚠️ Sin certificado digital no podemos presentar declaraciones en tu nombre.\n\nTe enviaremos una guía paso a paso para obtenerlo en la FNMT (gratis, online).',
          '⚠️ Without a digital certificate we cannot file returns on your behalf.\n\nWe\'ll send you a step-by-step guide to get one from FNMT (free, online).'),
      ],
      input: { type: 'buttons', options: [{ label: t(lang, '➡️ Entendido', '➡️ Understood'), value: 'ok' }] },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, '➡️ Entendido', '➡️ Understood'),
    },
  ],
};

const wsftComplete: WaStepDefG<WaSoftStepId> = {
  id: 'wsft-complete',
  getExchanges: (fd, lang) => [{
    messages: [
      t(lang,
        `🎉 *¡Bienvenido/a a Candosa, ${fd.firstName ?? ''}!*\n\nTu cuenta está activa. Tu gestor ya tiene acceso a tu expediente completo y se pondrá en contacto contigo pronto.\n\nSi tienes cualquier duda, escríbenos aquí directamente. 👇`,
        `🎉 *Welcome to Candosa, ${fd.firstName ?? ''}!*\n\nYour account is active. Your accountant already has access to your full file and will contact you soon.\n\nIf you have any questions, just message us here directly. 👇`),
    ],
    input: { type: 'terminal' },
    onAnswer: () => {},
  }],
};

/* ─── Exported step array ─────────────────────────────────────────────────── */

export const softStepDefs: WaStepDefG<WaSoftStepId>[] = [
  wsftWelcome,
  wsftMigrationSummary,
  wsftPayment,
  wsftUpdateData,
  wsftDigitalCert,
  wsftComplete,
];
