/**
 * Main onboarding WhatsApp conversation script — WA-compliant redesign
 *
 * WA constraints applied:
 *  ✓ Template messages for conversation initiation + payment + refusals
 *  ✓ List messages for region + plan (4 options, exceeds 3-button limit)
 *  ✓ Button messages for binary / ternary choices (≤ 3 options)
 *  ✓ WhatsApp Flows for multi-field data collection (replaces back-and-forth)
 *  ✓ document-request instead of OCR (manual photo → team reviews)
 *  ✓ link-cta for payment (Stripe link) and Calendly
 *  ✓ Button labels ≤ 20 chars; list row titles ≤ 24 chars
 */

import { type WaStepDefG, type Lang } from './types';
import { type WaMainStepId } from './computeWaSteps';
import { type Region, type Plan } from '../onboarding/store';

type L = Lang;
const t = (lang: L, es: string, en: string) => (lang === 'es' ? es : en);

const PLAN_FLOW_ID: Record<string, string> = {
  'existing-sl':       'existing-sl-data',
  'alta-sl':           'new-sl-data',
  'existing-autonomo': 'existing-auto-data',
  'alta-autonomo':     'new-auto-data',
};

const PLAN_FLOW_LABEL: Record<string, { es: string; en: string }> = {
  'existing-sl':       { es: 'Datos de tu SL',               en: 'Your company data' },
  'alta-sl':           { es: 'Constitución de tu SL',         en: 'SL incorporation' },
  'existing-autonomo': { es: 'Tu actividad como autónomo',    en: 'Your self-employed activity' },
  'alta-autonomo':     { es: 'Tu alta como autónomo',         en: 'Your registration' },
};

/* ─── Steps ──────────────────────────────────────────────────────────────── */

const waWelcome: WaStepDefG<WaMainStepId> = {
  id: 'wa-welcome',
  getExchanges: (_fd, lang) => [{
    messageType: 'template',
    messages: [
      t(lang,
        '¡Hola! 👋 Soy el asistente de *Candosa*, tu gestoría fiscal española.\n\nTe ayudaré a completar tu registro en unos minutos, directamente desde WhatsApp.',
        'Hi! 👋 I\'m the *Candosa* assistant — your Spanish tax management service.\n\nI\'ll guide you through your registration in a few minutes, right here in WhatsApp.'),
      t(lang,
        '📋 Necesitarás:\n• Tu DNI/NIE o pasaporte\n• Tu IBAN\n• Tu número de Seguridad Social (si lo tienes)\n\n¿Empezamos?',
        '📋 You will need:\n• Your ID (DNI, NIE or passport)\n• Your IBAN\n• Your Social Security number (if you have one)\n\nReady to start?'),
    ],
    input: { type: 'buttons', options: [{ label: t(lang, '✅ Empezar', '✅ Let\'s start'), value: 'start' }] },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '✅ Empezar', '✅ Let\'s start'),
  }],
};

const waRegion: WaStepDefG<WaMainStepId> = {
  id: 'wa-region',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '📍 ¿En qué régimen fiscal tributas?', '📍 Which tax regime are you under?')],
    input: {
      type: 'list',
      title: t(lang, 'Ver regímenes', 'See regimes'),
      items: [
        { value: 'comun',     label: t(lang, 'Régimen común', 'Common regime'),         sublabel: t(lang, 'Resto de España', 'Rest of Spain') },
        { value: 'canarias',  label: t(lang, 'Islas Canarias', 'Canary Islands'),        sublabel: 'IGIC · no IVA' },
        { value: 'navarra',   label: 'Navarra',                                          sublabel: t(lang, 'Hacienda Foral de Navarra', 'Foral Treasury of Navarra') },
        { value: 'pais-vasco', label: t(lang, 'País Vasco', 'Basque Country'),           sublabel: t(lang, 'Hacienda Foral del País Vasco', 'Foral Treasury of Basque Country') },
      ],
    },
    onAnswer: (v, up) => up({ region: v as Region }),
    formatAnswer: (v) => ({ comun: 'Régimen común', canarias: 'Islas Canarias', navarra: 'Navarra', 'pais-vasco': 'País Vasco' }[v] ?? v),
  }],
};

const waRegionRefused: WaStepDefG<WaMainStepId> = {
  id: 'wa-region-refused',
  getExchanges: (_fd, lang) => [{
    messageType: 'template',
    messages: [
      t(lang,
        '❌ Lo sentimos, actualmente no operamos en *Navarra*.\n\nDamos servicio en:\n• Régimen Común\n• Islas Canarias\n• País Vasco (solo autónomos)',
        '❌ Sorry, we don\'t currently operate in *Navarra*.\n\nWe serve:\n• Common Regime\n• Canary Islands\n• Basque Country (self-employed only)'),
    ],
    input: { type: 'buttons', options: [{ label: t(lang, '🔄 Cambiar región', '🔄 Change region'), value: 'back' }] },
    onAnswer: () => {},
  }],
};

const waPlan: WaStepDefG<WaMainStepId> = {
  id: 'wa-plan',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '📋 ¿Qué servicio necesitas?', '📋 What service do you need?')],
    input: {
      type: 'list',
      title: t(lang, 'Ver planes', 'See plans'),
      items: [
        { value: 'alta-autonomo',    label: t(lang, 'Alta de Autónomo', 'Register self-employed'),   sublabel: t(lang, 'Quiero darme de alta', 'I want to register') },
        { value: 'alta-sl',          label: t(lang, 'Constituir una SL', 'Incorporate a company'),   sublabel: t(lang, 'Nueva sociedad limitada', 'New limited company') },
        { value: 'existing-autonomo', label: t(lang, 'Ya soy autónomo', 'I\'m already self-employed'), sublabel: t(lang, 'Cambiar de gestor', 'Switch accountant') },
        { value: 'existing-sl',      label: t(lang, 'Tengo una SL', 'I have a company'),             sublabel: t(lang, 'Cambiar de gestor', 'Switch accountant') },
      ],
    },
    onAnswer: (v, up) => up({ plan: v as Plan }),
    formatAnswer: (v) => ({
      'alta-autonomo':    'Alta de Autónomo',
      'alta-sl':          'Constituir una SL',
      'existing-autonomo': 'Ya soy autónomo',
      'existing-sl':      'Tengo una SL',
    }[v] ?? v),
  }],
};

const waPlanRefused: WaStepDefG<WaMainStepId> = {
  id: 'wa-plan-refused',
  getExchanges: (_fd, lang) => [{
    messageType: 'template',
    messages: [
      t(lang,
        '❌ En *País Vasco*, Candosa solo gestiona autónomos.\n\nPara constituir o gestionar una SL en el País Vasco debes usar el Régimen Común.\n\n¿Quieres cambiar el régimen o el plan?',
        '❌ In the *Basque Country*, Candosa only manages self-employed.\n\nTo incorporate or manage a company (SL) in the Basque Country you must use the Common Regime.\n\nDo you want to change?'),
    ],
    input: {
      type: 'buttons',
      options: [
        { label: t(lang, '🔄 Cambiar plan', '🔄 Change plan'),         value: 'change-plan' },
        { label: t(lang, '🗺️ Cambiar región', '🗺️ Change region'),     value: 'change-region' },
      ],
    },
    onAnswer: () => {},
  }],
};

const waPayment: WaStepDefG<WaMainStepId> = {
  id: 'wa-payment',
  getExchanges: (fd, lang) => {
    const prices: Record<string, string> = {
      'alta-autonomo':    '€149',
      'alta-sl':          '€499',
      'existing-autonomo': '€49/mes',
      'existing-sl':      '€99/mes',
    };
    const planLabel = (p: string) => ({
      'alta-autonomo':    t(lang, 'Alta de Autónomo', 'Self-employed registration'),
      'alta-sl':          t(lang, 'Constitución de SL', 'Company incorporation'),
      'existing-autonomo': t(lang, 'Gestión mensual — Autónomo', 'Monthly management — Self-employed'),
      'existing-sl':      t(lang, 'Gestión mensual — SL', 'Monthly management — SL'),
    }[p] ?? p);

    const plan = fd.plan ?? 'alta-autonomo';
    const price = prices[plan] ?? '—';

    return [{
      messageType: 'template',
      messages: [
        t(lang,
          `💳 *Resumen de tu pedido*\n\n📌 Plan: ${planLabel(plan)}\n💰 Importe: *${price}*\n\nCompleta el pago de forma segura con Stripe para activar tu cuenta.`,
          `💳 *Order summary*\n\n📌 Plan: ${planLabel(plan)}\n💰 Amount: *${price}*\n\nComplete your payment securely via Stripe to activate your account.`),
      ],
      input: { type: 'link-cta', label: t(lang, `💳 Pagar ${price}`, `💳 Pay ${price}`) },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, '✅ Pago completado', '✅ Payment completed'),
    }];
  },
};

const waHub: WaStepDefG<WaMainStepId> = {
  id: 'wa-hub',
  getExchanges: (_fd, lang) => [
    {
      messages: [
        t(lang,
          '🎉 ¡Pago recibido! Hemos activado tu cuenta y te hemos asignado un gestor personal.',
          '🎉 Payment received! We\'ve activated your account and assigned you a personal accountant.'),
        t(lang,
          '👤 *Fernando Ramírez*\nEspecialista fiscal · Madrid\n\n📱 WhatsApp · ✉️ Email · 🎥 Videollamada\n\nFernando revisará tu expediente y se pondrá en contacto contigo en las próximas 24h.',
          '👤 *Fernando Ramírez*\nTax specialist · Madrid\n\n📱 WhatsApp · ✉️ Email · 🎥 Video call\n\nFernando will review your file and contact you within 24h.'),
      ],
      input: { type: 'buttons', options: [{ label: t(lang, '➡️ Continuar', '➡️ Continue'), value: 'continue' }] },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, '➡️ Continuar', '➡️ Continue'),
    },
    {
      messages: [t(lang,
        '📅 ¿Te gustaría reservar una llamada de bienvenida con Fernando? (15 min, totalmente gratuita)',
        '📅 Would you like to book a welcome call with Fernando? (15 min, completely free)')],
      input: {
        type: 'buttons',
        options: [
          { label: t(lang, '📅 Sí, reservar', '📅 Yes, book call'), value: 'book' },
          { label: t(lang, '➡️ No, gracias', '➡️ No, thanks'),     value: 'skip' },
        ],
      },
      onAnswer: (v, up) => up({ callBooked: v === 'book' }),
      formatAnswer: (v, l) => v === 'book' ? t(l, '📅 Sí, reservar', '📅 Yes, book call') : t(l, '➡️ No, gracias', '➡️ No, thanks'),
    },
    {
      shouldSkip: (fd) => !fd.callBooked,
      messages: [
        t(lang,
          '¡Perfecto! Reserva tu franja horaria preferida en el calendario de Fernando. 👇',
          'Great! Pick your preferred time slot in Fernando\'s calendar. 👇'),
      ],
      input: { type: 'link-cta', label: t(lang, '🗓️ Ver disponibilidad', '🗓️ See availability') },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, '🗓️ Llamada reservada', '🗓️ Call booked'),
    },
  ],
};

const waPersonalInfo: WaStepDefG<WaMainStepId> = {
  id: 'wa-personal-info',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '📋 Ahora necesitamos tus datos personales.\n\nHemos preparado un formulario rápido — solo te llevará 2 minutos.',
        '📋 Now we need your personal details.\n\nWe\'ve prepared a quick form — it will take about 2 minutes.'),
    ],
    input: { type: 'wa-flow', flowId: 'personal-info', ctaLabel: t(lang, '📋 Completar datos', '📋 Fill in details') },
    onAnswer: (v, up) => {
      try {
        const d = JSON.parse(v);
        up({
          firstName:       d.first_name ?? '',
          lastName:        d.last_name ?? '',
          iban:            d.iban ?? '',
          ibanDirectDebit: !!d.iban_auth,
          ibanOwner:       !!d.iban_auth,
          socialSecurity:  d.social_security ?? '',
          noSocialSecurity: !!d.no_social_security,
          isMarried:       d.married === 'yes',
          maritalRegime:   d.marital_regime ?? null,
        });
      } catch {}
    },
    formatAnswer: (_v, l) => t(l, '✅ Formulario completado', '✅ Form completed'),
  }],
};

const waDocId: WaStepDefG<WaMainStepId> = {
  id: 'wa-doc-id',
  getExchanges: (fd, lang) => [{
    messages: [
      t(lang,
        `📸 Para verificar tu identidad, necesitamos una foto de tu *${fd.idType === 'outside-eu' ? 'pasaporte' : 'documento de identidad'}*.\n\nEnvía directamente aquí la imagen:`,
        `📸 To verify your identity, we need a photo of your *${fd.idType === 'outside-eu' ? 'passport' : 'ID document'}*.\n\nSend the image directly here:`),
    ],
    input: {
      type: 'document-request',
      docLabel: t(lang,
        fd.idType === 'outside-eu' ? 'Foto del pasaporte' : 'Anverso del DNI/NIE',
        fd.idType === 'outside-eu' ? 'Passport photo' : 'Front of DNI/NIE'),
      instructions: lang === 'es' ? [
        '✅ Foto clara y bien iluminada',
        '✅ Todos los datos legibles',
        '✅ Sin reflejos ni dedos tapando el documento',
        '✅ Formato JPG o PNG',
      ] : [
        '✅ Clear, well-lit photo',
        '✅ All details readable',
        '✅ No reflections or fingers covering the document',
        '✅ JPG or PNG format',
      ],
    },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '📄 Documento enviado', '📄 Document sent'),
  }],
};

const waSpouseDoc: WaStepDefG<WaMainStepId> = {
  id: 'wa-spouse-doc',
  getExchanges: (_fd, lang) => [{
    shouldSkip: (fd) => !(fd.isMarried && fd.maritalRegime === 'gananciales'),
    messages: [
      t(lang,
        '📸 Como tienes régimen de *gananciales*, también necesitamos el DNI/NIE de tu cónyuge.\n\nEnvíalo aquí:',
        '📸 Since you have *community property* regime, we also need your spouse\'s ID.\n\nSend it here:'),
    ],
    input: {
      type: 'document-request',
      docLabel: t(lang, 'DNI/NIE del cónyuge', 'Spouse\'s ID'),
      instructions: lang === 'es' ? [
        '✅ Anverso del DNI o NIE del cónyuge',
        '✅ Foto clara y legible',
      ] : [
        '✅ Front of spouse\'s DNI or NIE',
        '✅ Clear, readable photo',
      ],
    },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '📄 Documento del cónyuge enviado', '📄 Spouse\'s document sent'),
  }],
};

const waPlanData: WaStepDefG<WaMainStepId> = {
  id: 'wa-plan-data',
  getExchanges: (fd, lang) => {
    const planKey = fd.plan ?? '';
    const flowId  = PLAN_FLOW_ID[planKey] ?? 'existing-auto-data';
    const label   = PLAN_FLOW_LABEL[planKey];
    const flowLabel = label ? t(lang, label.es, label.en) : t(lang, 'Datos del plan', 'Plan details');

    return [{
      messages: [
        t(lang,
          `📝 *Última sección* — necesitamos algunos datos específicos de tu plan.\n\n_${flowLabel}_\n\nSerá rápido, promesa. 🙏`,
          `📝 *Last section* — we need a few more details specific to your plan.\n\n_${flowLabel}_\n\nAlmost done, we promise. 🙏`),
      ],
      input: { type: 'wa-flow', flowId, ctaLabel: t(lang, `📝 ${flowLabel}`, `📝 ${flowLabel}`) },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, '✅ Información completada', '✅ Information completed'),
    }];
  },
};

const waSummary: WaStepDefG<WaMainStepId> = {
  id: 'wa-summary',
  getExchanges: (fd, lang) => [{
    messages: [
      t(lang, '📋 *Resumen de tu registro:*', '📋 *Registration summary:*'),
      [
        `${t(lang, 'Nombre', 'Name')}: ${fd.firstName ?? '—'} ${fd.lastName ?? ''}`.trim(),
        `Email: ${fd.email ?? '—'}`,
        `${t(lang, 'Región', 'Region')}: ${fd.region ?? '—'}`,
        `Plan: ${fd.plan ?? '—'}`,
        `IBAN: ${fd.iban ? `···${fd.iban.slice(-4)}` : '—'}`,
        `SS: ${fd.noSocialSecurity ? t(lang, 'Sin número', 'No number') : (fd.socialSecurity ? `···${fd.socialSecurity.slice(-4)}` : '—')}`,
      ].join('\n'),
    ],
    input: {
      type: 'buttons',
      options: [
        { label: t(lang, '✅ Todo correcto', '✅ All correct'), value: 'confirm' },
        { label: t(lang, '✏️ Necesito editar', '✏️ I need to edit'), value: 'edit' },
      ],
    },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '✅ Confirmado', '✅ Confirmed'),
  }],
};

const waComplete: WaStepDefG<WaMainStepId> = {
  id: 'wa-complete',
  getExchanges: (fd, lang) => [{
    messages: [
      t(lang,
        `🎉 *¡Registro completado, ${fd.firstName ?? ''}!*\n\nHemos recibido toda tu información. Fernando Ramírez revisará tu expediente y se pondrá en contacto contigo en menos de 24h.\n\nBienvenido/a a Candosa. 🙌`,
        `🎉 *Registration complete, ${fd.firstName ?? ''}!*\n\nWe've received all your information. Fernando Ramírez will review your file and contact you within 24h.\n\nWelcome to Candosa. 🙌`),
    ],
    input: { type: 'terminal' },
    onAnswer: () => {},
  }],
};

/* ─── Exported step array ─────────────────────────────────────────────────── */

export const waStepDefs: WaStepDefG<WaMainStepId>[] = [
  waWelcome,
  waRegion,
  waRegionRefused,
  waPlan,
  waPlanRefused,
  waPayment,
  waHub,
  waPersonalInfo,
  waDocId,
  waSpouseDoc,
  waPlanData,
  waSummary,
  waComplete,
];
