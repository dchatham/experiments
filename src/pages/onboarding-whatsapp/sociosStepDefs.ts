/**
 * Socios onboarding — WhatsApp conversation script
 *
 * Triggered by a template sent from Candosa to each invited shareholder after
 * the lead client completes the main SL registration flow.
 *
 * WA constraints applied:
 *  ✓ Template for the invitation (outside 24h window)
 *  ✓ WA Flow replaces 7-step back-and-forth (ID, address, IBAN, SS, marital)
 *  ✓ document-request for ID photo verification
 *  ✓ Button labels ≤ 20 chars
 */

import { type WaStepDefG, type Lang } from './types';
import { type WaSociosStepId } from './computeWaSteps';
import { type FormData } from '../onboarding/store';

type L = Lang;
const t = (lang: L, es: string, en: string) => (lang === 'es' ? es : en);

const wsWelcome: WaStepDefG<WaSociosStepId> = {
  id: 'ws-welcome',
  getExchanges: (fd, lang) => [{
    messageType: 'template',
    messages: [
      t(lang,
        `¡Hola! 👋 *${fd.companyName ?? 'Una empresa'}* te ha añadido como socio en su proceso de constitución de SL con *Candosa*.\n\nNecesitamos algunos datos tuyos para completar la escritura notarial. Solo te llevará 3 minutos.`,
        `Hi! 👋 *${fd.companyName ?? 'A company'}* has added you as a shareholder in their SL incorporation process with *Candosa*.\n\nWe need a few details from you to complete the notarial deed. It will only take 3 minutes.`),
    ],
    input: {
      type: 'buttons',
      options: [
        { label: t(lang, '✅ Completar perfil', '✅ Complete profile'), value: 'start' },
        { label: t(lang, '❓ Más información', '❓ More information'),  value: 'info' },
      ],
    },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '✅ Completar perfil', '✅ Complete profile'),
  }],
};

const wsIntro: WaStepDefG<WaSociosStepId> = {
  id: 'ws-intro',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '🔒 *Tu información es confidencial.*\n\nSolo la compartimos con el notario y las autoridades registrales necesarias para la constitución de la sociedad. Nunca con terceros.',
        '🔒 *Your information is confidential.*\n\nWe only share it with the notary and the registry authorities required for the incorporation. Never with third parties.'),
    ],
    input: { type: 'buttons', options: [{ label: t(lang, '➡️ Entendido', '➡️ Understood'), value: 'ok' }] },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '➡️ Entendido', '➡️ Understood'),
  }],
};

const wsPersonalInfo: WaStepDefG<WaSociosStepId> = {
  id: 'ws-personal-info',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '📋 Rellena el formulario con tus datos personales, bancarios y estado civil.',
        '📋 Fill in the form with your personal, banking and marital status details.'),
    ],
    input: { type: 'wa-flow', flowId: 'socios-info', ctaLabel: t(lang, '📋 Mis datos', '📋 My details') },
    onAnswer: (v, up) => {
      try {
        const d = JSON.parse(v);
        up({
          firstName:       d.first_name ?? '',
          lastName:        d.last_name ?? '',
          iban:            d.iban ?? '',
          ibanDirectDebit: !!d.iban_auth,
          socialSecurity:  d.social_security ?? '',
          noSocialSecurity: !!d.no_ss,
          isMarried:       d.married === 'yes',
          maritalRegime:   d.marital_regime ?? null,
        });
      } catch {}
    },
    formatAnswer: (_v, l) => t(l, '✅ Formulario completado', '✅ Form completed'),
  }],
};

const wsDocId: WaStepDefG<WaSociosStepId> = {
  id: 'ws-doc-id',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '📸 Necesitamos verificar tu documento de identidad.\n\nEnvía aquí una foto del *anverso* de tu DNI, NIE o pasaporte:',
        '📸 We need to verify your ID document.\n\nSend a photo of the *front* of your DNI, NIE or passport here:'),
    ],
    input: {
      type: 'document-request',
      docLabel: t(lang, 'Anverso del documento de identidad', 'Front of ID document'),
      instructions: lang === 'es' ? [
        '✅ Imagen clara y bien iluminada',
        '✅ Todos los datos y la foto legibles',
        '✅ Sin reflejos ni partes tapadas',
      ] : [
        '✅ Clear, well-lit image',
        '✅ All details and photo readable',
        '✅ No reflections or covered parts',
      ],
    },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '📄 Documento enviado', '📄 Document sent'),
  }],
};

const wsSpouseDoc: WaStepDefG<WaSociosStepId> = {
  id: 'ws-spouse-doc',
  getExchanges: (_fd, lang) => [{
    shouldSkip: (fd: Partial<FormData>) => !(fd.isMarried && fd.maritalRegime === 'gananciales'),
    messages: [
      t(lang,
        '📸 Como tienes régimen de *gananciales*, también necesitamos el DNI/NIE de tu cónyuge.\n\nEnvíalo aquí:',
        '📸 Since you have *community property* regime, we also need your spouse\'s ID.\n\nSend it here:'),
    ],
    input: {
      type: 'document-request',
      docLabel: t(lang, 'DNI/NIE del cónyuge', 'Spouse\'s ID'),
      instructions: lang === 'es' ? [
        '✅ Anverso del DNI o NIE',
        '✅ Imagen clara y legible',
      ] : [
        '✅ Front of DNI or NIE',
        '✅ Clear, readable image',
      ],
    },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '📄 Documento del cónyuge enviado', '📄 Spouse\'s document sent'),
  }],
};

const wsComplete: WaStepDefG<WaSociosStepId> = {
  id: 'ws-complete',
  getExchanges: (fd, lang) => [{
    messages: [
      t(lang,
        `✅ *¡Perfecto, ${fd.firstName ?? ''}!*\n\nHemos recibido todos tus datos y documentos. Los remitiremos al notario junto con los del resto de socios.\n\nTe mantendremos informado del proceso. ¡Gracias por tu confianza! 🙌`,
        `✅ *Perfect, ${fd.firstName ?? ''}!*\n\nWe've received all your details and documents. We'll forward them to the notary along with the other shareholders' information.\n\nWe'll keep you updated on the process. Thank you! 🙌`),
    ],
    input: { type: 'terminal' },
    onAnswer: () => {},
  }],
};

/* ─── Exported step array ─────────────────────────────────────────────────── */

export const sociosStepDefs: WaStepDefG<WaSociosStepId>[] = [
  wsWelcome,
  wsIntro,
  wsPersonalInfo,
  wsDocId,
  wsSpouseDoc,
  wsComplete,
];
