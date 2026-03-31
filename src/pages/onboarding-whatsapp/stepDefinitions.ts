import { type WaStepDef, type Lang } from './types';
import { type Region, type Plan, type IdType, type MaritalRegime, type GovernanceType, type ActivityType, type ClientType, type ActivityArea } from '../onboarding/store';

type L = Lang;
const t = (lang: L, es: string, en: string) => (lang === 'es' ? es : en);

/* ─── Common steps (sections 1-3) ──────────────────────────────────────────── */

const authStep: WaStepDef = {
  id: 'auth',
  getExchanges: (_fd, lang) => [
    {
      messages: [
        t(lang, '¡Hola! 👋 Bienvenido a Candosa.', 'Hi! 👋 Welcome to Candosa.'),
        t(lang, '¿Cuál es tu correo electrónico?', "What's your email address?"),
      ],
      input: { type: 'text', placeholder: 'user@domain.com', validation: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, errorMsg: t(lang, 'Email inválido', 'Invalid email') },
      onAnswer: (v, up) => up({ email: v }),
    },
    {
      messages: [t(lang, '¿Y tu contraseña? (mínimo 8 caracteres)', 'And your password? (min 8 characters)')],
      input: { type: 'text', placeholder: t(lang, 'Contraseña', 'Password'), validation: /^.{8,}$/, errorMsg: t(lang, 'Mínimo 8 caracteres', 'Min 8 characters') },
      onAnswer: () => {},
      formatAnswer: () => '••••••••',
    },
  ],
};

const nameStep: WaStepDef = {
  id: 'name',
  getExchanges: (_fd, lang) => [
    {
      messages: [t(lang, '¿Cuál es tu nombre?', "What's your first name?")],
      input: { type: 'text', placeholder: t(lang, 'Nombre', 'First name') },
      onAnswer: (v, up) => up({ firstName: v }),
    },
    {
      messages: [t(lang, '¿Y tu apellido?', "And your last name?")],
      input: { type: 'text', placeholder: t(lang, 'Apellido', 'Last name') },
      onAnswer: (v, up) => up({ lastName: v }),
    },
  ],
};

const regionStep: WaStepDef = {
  id: 'region',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '📍 ¿En qué régimen fiscal te encuentras?', '📍 Which tax regime are you under?')],
    input: {
      type: 'list',
      title: t(lang, 'Seleccionar región', 'Select region'),
      items: [
        { label: t(lang, 'Régimen común', 'Common regime'), sublabel: t(lang, 'Resto de España', 'Rest of Spain'), value: 'comun' },
        { label: t(lang, 'Islas Canarias', 'Canary Islands'), sublabel: 'IGIC', value: 'canarias' },
        { label: 'Navarra', sublabel: t(lang, 'Hacienda Foral', 'Foral Treasury'), value: 'navarra' },
        { label: t(lang, 'País Vasco', 'Basque Country'), sublabel: t(lang, 'Hacienda Foral', 'Foral Treasury'), value: 'pais-vasco' },
      ],
    },
    onAnswer: (v, up) => up({ region: v as Region }),
    formatAnswer: (v) => ({ comun: 'Régimen común', canarias: 'Islas Canarias', navarra: 'Navarra', 'pais-vasco': 'País Vasco' }[v] ?? v),
  }],
};

const regionRefusedStep: WaStepDef = {
  id: 'region-refused',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '❌ Lo sentimos, actualmente no operamos en Navarra. Solo damos servicio en Régimen Común, Canarias y País Vasco (autónomos).',
        "❌ Sorry, we don't currently operate in Navarra. We only serve Common Regime, Canary Islands, and Basque Country (self-employed)."),
    ],
    input: { type: 'terminal', actionLabel: t(lang, 'Volver y cambiar', 'Go back and change') },
    onAnswer: () => {},
  }],
};

const planStep: WaStepDef = {
  id: 'plan',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '📋 ¿Qué servicio necesitas?', '📋 What service do you need?')],
    input: {
      type: 'list',
      title: t(lang, 'Seleccionar plan', 'Select plan'),
      items: [
        { label: t(lang, 'Alta de Autónomo', 'Register as self-employed'), sublabel: t(lang, 'Quiero darme de alta', 'I want to register'), value: 'alta-autonomo' },
        { label: t(lang, 'Alta de SL', 'Register a company (SL)'), sublabel: t(lang, 'Quiero constituir una SL', 'I want to form a company'), value: 'alta-sl' },
        { label: t(lang, 'Autónomo existente', 'Existing self-employed'), sublabel: t(lang, 'Cambiar de gestor', 'Switch accountant'), value: 'existing-autonomo' },
        { label: t(lang, 'SL existente', 'Existing company (SL)'), sublabel: t(lang, 'Cambiar de gestor', 'Switch accountant'), value: 'existing-sl' },
      ],
    },
    onAnswer: (v, up) => up({ plan: v as Plan }),
    formatAnswer: (v) => ({
      'alta-autonomo': 'Alta de Autónomo',
      'alta-sl': 'Alta de SL',
      'existing-autonomo': 'Autónomo existente',
      'existing-sl': 'SL existente',
    }[v] ?? v),
  }],
};

const planRefusedStep: WaStepDef = {
  id: 'plan-refused',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '❌ Lo sentimos, en País Vasco solo gestionamos autónomos. Las SL deben utilizar el Régimen Común.',
        '❌ Sorry, we only manage self-employed in the Basque Country. Companies (SL) must use the Common Regime.'),
    ],
    input: { type: 'terminal', actionLabel: t(lang, 'Volver y cambiar', 'Go back and change') },
    onAnswer: () => {},
  }],
};

const paymentStep: WaStepDef = {
  id: 'payment',
  getExchanges: (fd, lang) => {
    const prices: Record<string, string> = {
      'alta-autonomo': '€149', 'alta-sl': '€499',
      'existing-autonomo': '€49/mes', 'existing-sl': '€99/mes',
    };
    const planLabels: Record<string, string> = {
      'alta-autonomo': t(lang, 'Alta de Autónomo', 'Self-employed registration'),
      'alta-sl': t(lang, 'Alta de SL', 'Company registration'),
      'existing-autonomo': t(lang, 'Autónomo existente', 'Existing self-employed'),
      'existing-sl': t(lang, 'SL existente', 'Existing SL'),
    };
    return [{
      messages: [t(lang, '💳 Hora de procesar tu pago.', '💳 Time to process your payment.')],
      input: { type: 'payment', planLabel: planLabels[fd.plan ?? ''] ?? '', price: prices[fd.plan ?? ''] ?? '€0' },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, '✅ Pago completado', '✅ Payment completed'),
    }];
  },
};

const hubStep: WaStepDef = {
  id: 'hub',
  getExchanges: (_fd, lang) => [
    {
      messages: [
        t(lang,
          '🎉 ¡Pago recibido! Te hemos asignado un gestor personal.',
          '🎉 Payment received! We\'ve assigned you a personal accountant.'),
        t(lang,
          '👤 Fernando Ramirez — Especialista fiscal, Madrid. Disponible por WhatsApp, email y videollamada.',
          '👤 Fernando Ramirez — Tax specialist, Madrid. Available via WhatsApp, email and video call.'),
      ],
      input: { type: 'info', actionLabel: t(lang, 'Continuar', 'Continue') },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, 'Continuar ➜', 'Continue ➜'),
    },
    {
      messages: [t(lang, '📅 ¿Te gustaría reservar una llamada con tu gestor?', '📅 Would you like to book a call with your accountant?')],
      input: { type: 'buttons', options: [{ label: t(lang, 'Sí, reservar', 'Yes, book'), value: 'yes' }, { label: t(lang, 'No, después', 'No, later'), value: 'no' }] },
      onAnswer: (v, up) => up({ callBooked: v === 'yes' }),
      formatAnswer: (v, l) => v === 'yes' ? t(l, 'Sí, reservar', 'Yes, book') : t(l, 'No, después', 'No, later'),
    },
    {
      shouldSkip: (fd) => !fd.callBooked,
      messages: [t(lang, '📅 Perfecto. Tu llamada ha sido reservada. Te enviaremos un recordatorio.', '📅 Great. Your call has been booked. We\'ll send you a reminder.')],
      input: { type: 'info', actionLabel: t(lang, 'Continuar', 'Continue') },
      onAnswer: () => {},
      formatAnswer: (_v, l) => t(l, 'Continuar ➜', 'Continue ➜'),
    },
  ],
};

const idUploadStep: WaStepDef = {
  id: 'id-upload',
  getExchanges: (_fd, lang) => [
    {
      messages: [t(lang, '🪪 ¿Qué tipo de documento de identidad tienes?', '🪪 What type of ID do you have?')],
      input: {
        type: 'buttons',
        options: [
          { label: 'DNI / NIE', value: 'spanish' },
          { label: t(lang, 'Doc. UE', 'EU ID'), value: 'eu' },
          { label: t(lang, 'Pasaporte', 'Passport'), value: 'outside-eu' },
        ],
      },
      onAnswer: (v, up) => up({ idType: v as IdType }),
    },
    {
      messages: [t(lang, '📸 Sube una foto del anverso de tu documento.', '📸 Upload a photo of the front of your ID.')],
      input: { type: 'file-upload', label: t(lang, 'Anverso del DNI', 'ID front'), mockResult: { name: 'María García López', dob: '15/03/1988', placeOfBirth: 'Madrid, España', address: 'Calle Mayor 42, 28013 Madrid' } },
      onAnswer: (_, up) => up({ idExtracted: { name: 'María García López', dob: '15/03/1988', placeOfBirth: 'Madrid, España', address: 'Calle Mayor 42, 28013 Madrid' } }),
      formatAnswer: (_v, l) => t(l, '📄 Documento subido', '📄 Document uploaded'),
    },
  ],
};

const ibanStep: WaStepDef = {
  id: 'iban',
  getExchanges: (_fd, lang) => [
    {
      messages: [t(lang, '🏦 ¿Cuál es tu IBAN? (formato ES + 22 dígitos)', '🏦 What\'s your IBAN? (format: ES + 22 digits)')],
      input: { type: 'text', placeholder: 'ES00 0000 0000 0000 0000 0000', validation: /^ES\d{22}$/, errorMsg: t(lang, 'Formato: ES + 22 dígitos', 'Format: ES + 22 digits') },
      onAnswer: (v, up) => up({ iban: v.replace(/\s/g, '') }),
    },
    {
      messages: [t(lang, '¿Autorizas la domiciliación bancaria y confirmas ser titular?', 'Do you authorize direct debit and confirm you\'re the account owner?')],
      input: { type: 'buttons', options: [{ label: t(lang, 'Sí, autorizo', 'Yes, I authorize'), value: 'yes' }, { label: t(lang, 'No', 'No'), value: 'no' }] },
      onAnswer: (v, up) => up({ ibanDirectDebit: v === 'yes', ibanOwner: v === 'yes' }),
    },
  ],
};

const socialSecurityStep: WaStepDef = {
  id: 'social-security',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '🔢 ¿Cuál es tu número de Seguridad Social? (12 dígitos)\n\nSi no tienes, escribe "no tengo".', '🔢 What\'s your Social Security number? (12 digits)\n\nIf you don\'t have one, type "no tengo" or "none".')],
    input: { type: 'text', placeholder: t(lang, '12 dígitos o "no tengo"', '12 digits or "none"') },
    onAnswer: (v, up) => {
      const lower = v.toLowerCase().trim();
      if (lower === 'no tengo' || lower === 'none' || lower === 'no') {
        up({ noSocialSecurity: true, socialSecurity: '' });
      } else {
        up({ socialSecurity: v.replace(/\s/g, ''), noSocialSecurity: false });
      }
    },
  }],
};

const maritalStatusStep: WaStepDef = {
  id: 'marital-status',
  getExchanges: (_fd, lang) => [
    {
      messages: [t(lang, '💍 ¿Estás casado/a?', '💍 Are you married?')],
      input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
      onAnswer: (v, up) => up({ isMarried: v === 'true' }),
      formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
    },
    {
      shouldSkip: (fd) => !fd.isMarried,
      messages: [t(lang, '¿Cuál es tu régimen matrimonial?', 'What is your marital regime?')],
      input: {
        type: 'buttons',
        options: [
          { label: t(lang, 'Separación de bienes', 'Separation of assets'), value: 'separacion-bienes' },
          { label: t(lang, 'Gananciales', 'Community property'), value: 'gananciales' },
          { label: t(lang, 'Participación', 'Participation'), value: 'participacion' },
        ],
      },
      onAnswer: (v, up) => up({ maritalRegime: v as MaritalRegime }),
    },
    {
      shouldSkip: (fd) => !fd.isMarried || fd.maritalRegime !== 'gananciales',
      messages: [t(lang, '📸 Necesitamos el DNI de tu cónyuge. Sube una foto del anverso.', '📸 We need your spouse\'s ID. Upload a photo of the front.')],
      input: { type: 'file-upload', label: t(lang, 'DNI del cónyuge', "Spouse's ID"), mockResult: { name: 'Carlos Martínez Ruiz', dob: '22/07/1985' } },
      onAnswer: (_, up) => up({ spouseIdExtracted: { name: 'Carlos Martínez Ruiz', dob: '22/07/1985' } }),
      formatAnswer: (_v, l) => t(l, '📄 Documento subido', '📄 Document uploaded'),
    },
  ],
};

/* ─── 4.A — Existing SL ──────────────────────────────────────────────────── */

const slCompanyName: WaStepDef = {
  id: 'sl-company-name',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '🏢 ¿Cuál es el nombre de tu empresa?', '🏢 What\'s your company name?')],
    input: { type: 'text', placeholder: t(lang, 'Nombre de la empresa', 'Company name') },
    onAnswer: (v, up) => up({ companyName: v }),
  }],
};

const slCifUpload: WaStepDef = {
  id: 'sl-cif-upload',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '📄 Sube tu tarjeta CIF (Certificado de Identificación Fiscal).', '📄 Upload your CIF card (Tax ID Certificate).')],
    input: { type: 'file-upload', label: 'CIF', mockResult: { cif: 'B12345678', legalName: 'TechStart SL', fiscalAddress: 'Calle Gran Vía 1, Madrid' } },
    onAnswer: (_, up) => up({ cifExtracted: { cif: 'B12345678', legalName: 'TechStart SL', fiscalAddress: 'Calle Gran Vía 1, Madrid', dateOfIssuance: '01/01/2024', status: 'definitivo' } }),
    formatAnswer: (_v, l) => t(l, '📄 CIF subido', '📄 CIF uploaded'),
  }],
};

const slNotaryUpload: WaStepDef = {
  id: 'sl-notary-upload',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '📜 Sube la escritura notarial de constitución.', '📜 Upload the notary deed of incorporation.')],
    input: { type: 'file-upload', label: t(lang, 'Escritura notarial', 'Notary deed'), mockResult: { corporatePurpose: 'Consultoría tecnológica', administrator: 'María García López' } },
    onAnswer: (_, up) => up({ notaryExtracted: { shareholders: '2', corporatePurpose: 'Consultoría tecnológica', shareCapital: '3000', governance: 'sole', administrator: 'María García López' } }),
    formatAnswer: (_v, l) => t(l, '📜 Escritura subida', '📜 Deed uploaded'),
  }],
};

const slOwnerCert: WaStepDef = {
  id: 'sl-owner-cert',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '🔐 Introduce la contraseña de tu certificado digital personal.', '🔐 Enter the password for your personal digital certificate.')],
    input: { type: 'text', placeholder: t(lang, 'Contraseña del certificado', 'Certificate password') },
    onAnswer: (v, up) => up({ ownerCertPassword: v }),
    formatAnswer: () => '••••••••',
  }],
};

const slCompanyCert: WaStepDef = {
  id: 'sl-company-cert',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '🔐 Introduce la contraseña del certificado digital de la empresa.', '🔐 Enter the password for your company\'s digital certificate.')],
    input: { type: 'text', placeholder: t(lang, 'Contraseña del certificado', 'Certificate password') },
    onAnswer: (v, up) => up({ companyCertPassword: v }),
    formatAnswer: () => '••••••••',
  }],
};

/* ─── Shared: Address ─── */
function makeAddressStep(id: WaStepDef['id']): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => [
      {
        messages: [t(lang, '📍 ¿Tu domicilio fiscal es el mismo que tu domicilio personal?', '📍 Is your fiscal address the same as your home address?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
        onAnswer: (v, up) => up({ homeSameAsFiscal: v === 'true' }),
        formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
      },
      {
        shouldSkip: (fd) => fd.homeSameAsFiscal,
        messages: [t(lang, '¿Cuál es tu domicilio fiscal?', 'What\'s your fiscal address?')],
        input: { type: 'text', placeholder: t(lang, 'Calle, número, CP, ciudad', 'Street, number, zip, city') },
        onAnswer: (v, up) => up({ fiscalStreet: v }),
      },
      {
        messages: [t(lang, '¿Tienes otro local o establecimiento?', 'Do you have other premises?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
        onAnswer: (v, up) => up({ hasOtherLocal: v === 'true' }),
        formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
      },
      {
        shouldSkip: (fd) => !fd.hasOtherLocal,
        messages: [t(lang, '¿Dirección del otro local?', 'Address of other premises?')],
        input: { type: 'text', placeholder: t(lang, 'Dirección', 'Address') },
        onAnswer: (v, up) => up({ otherLocalAddress: v }),
      },
    ],
  };
}

/* ─── Shared: Employees ─── */
function makeEmployeesStep(id: WaStepDef['id']): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => [
      {
        messages: [t(lang, '👥 ¿Tienes empleados actualmente?', '👥 Do you currently have employees?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
        onAnswer: (v, up) => up({ hasEmployees: v === 'true' }),
        formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
      },
      {
        shouldSkip: (fd) => !fd.hasEmployees,
        messages: [t(lang, '¿Cuántos empleados?', 'How many employees?')],
        input: { type: 'text', placeholder: t(lang, 'Número', 'Number') },
        onAnswer: (v, up) => up({ employeeCount: v }),
      },
      {
        shouldSkip: (fd) => fd.hasEmployees,
        messages: [t(lang, '¿Tienes planes de contratar empleados?', 'Do you plan to hire employees?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
        onAnswer: (v, up) => up({ planningEmployees: v === 'true' }),
        formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
      },
    ],
  };
}

/* ─── Shared: Activity ─── */
function makeActivityStep(id: WaStepDef['id']): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => [
      {
        messages: [t(lang, '💼 ¿Cuál es tu actividad económica principal?', '💼 What\'s your main business activity?')],
        input: { type: 'text', placeholder: t(lang, 'Ej: Consultoría informática, Hostelería...', 'E.g.: IT consulting, Hospitality...') },
        onAnswer: (v, up) => up({ activities: [v] }),
      },
      {
        messages: [t(lang, '¿Vendes bienes o servicios?', 'Do you sell goods or services?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Bienes', 'Goods'), value: 'goods' }, { label: t(lang, 'Servicios', 'Services'), value: 'services' }] },
        onAnswer: (v, up) => up({ activityType: [v as ActivityType] }),
      },
    ],
  };
}

/* ─── Shared: Provisions ─── */
function makeProvisionsStep(id: WaStepDef['id']): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => [
      {
        messages: [t(lang, '📊 ¿Cuál es tu beneficio estimado anual?', '📊 What\'s your estimated annual profit?')],
        input: { type: 'text', placeholder: t(lang, 'Ej: 30000', 'E.g.: 30000') },
        onAnswer: (v, up) => up({ estimatedBenefit: v }),
      },
      {
        messages: [t(lang, '¿Tu clientela principal es B2B o B2C?', 'Is your main client base B2B or B2C?')],
        input: { type: 'buttons', options: [{ label: 'B2B', value: 'b2b' }, { label: 'B2C', value: 'b2c' }] },
        onAnswer: (v, up) => up({ clientType: [v as ClientType] }),
      },
      {
        messages: [t(lang, '¿En qué ámbito geográfico operas?', 'In which geographic area do you operate?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'España', 'Spain'), value: 'spain' }, { label: 'UE / EU', value: 'eu' }, { label: t(lang, 'Mundial', 'Worldwide'), value: 'worldwide' }] },
        onAnswer: (v, up) => up({ activityArea: [v as ActivityArea] }),
      },
    ],
  };
}

/* ─── Shared: Digital Certificate ─── */
function makeDigitalCertStep(id: WaStepDef['id'], mandatory: boolean): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => mandatory
      ? [{
          messages: [t(lang, '🔐 Introduce la contraseña de tu certificado digital.', '🔐 Enter your digital certificate password.')],
          input: { type: 'text', placeholder: t(lang, 'Contraseña', 'Password') },
          onAnswer: (v, up) => up({ certPassword: v, hasDigitalCert: true }),
          formatAnswer: () => '••••••••',
        }]
      : [
          {
            messages: [t(lang, '🔐 ¿Tienes un certificado digital?', '🔐 Do you have a digital certificate?')],
            input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
            onAnswer: (v, up) => up({ hasDigitalCert: v === 'true' }),
            formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
          },
          {
            shouldSkip: (fd) => !fd.hasDigitalCert,
            messages: [t(lang, 'Introduce la contraseña de tu certificado digital.', 'Enter your digital certificate password.')],
            input: { type: 'text', placeholder: t(lang, 'Contraseña', 'Password') },
            onAnswer: (v, up) => up({ certPassword: v }),
            formatAnswer: () => '••••••••',
          },
        ],
  };
}

/* ─── Shared: Client History ─── */
function makeClientHistoryStep(id: WaStepDef['id']): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => [
      {
        messages: [t(lang, '📧 ¿Tienes un gestor anterior? Necesitamos su email para solicitar la documentación.', '📧 Do you have a previous accountant? We need their email to request documentation.')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
        onAnswer: (v, up) => up({ hasClientHistory: v === 'true' }),
        formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
      },
      {
        shouldSkip: (fd) => !fd.hasClientHistory,
        messages: [t(lang, '¿Cuál es el email de tu gestor anterior?', 'What\'s your previous accountant\'s email?')],
        input: { type: 'text', placeholder: 'gestor@example.com' },
        onAnswer: (v, up) => up({ oldGestorEmail: v }),
      },
    ],
  };
}

/* ─── 4.B — Creating SL ──────────────────────────────────────────────────── */

const newSlCompanyNames: WaStepDef = {
  id: 'new-sl-company-names',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '🏢 Necesitamos 5 opciones de nombre para tu nueva SL. El Registro Mercantil aprobará uno.',
        '🏢 We need 5 name options for your new SL. The Commercial Registry will approve one.'),
      t(lang, 'Escribe los 5 nombres separados por comas.', 'Type the 5 names separated by commas.'),
    ],
    input: { type: 'text', placeholder: t(lang, 'Nombre1, Nombre2, Nombre3, Nombre4, Nombre5', 'Name1, Name2, Name3, Name4, Name5') },
    onAnswer: (v, up) => {
      const names = v.split(',').map(s => s.trim()).filter(Boolean);
      while (names.length < 5) names.push('');
      up({ companyNameOptions: names.slice(0, 5) });
    },
  }],
};

const newSlSocios: WaStepDef = {
  id: 'new-sl-socios',
  getExchanges: (_fd, lang) => [
    {
      messages: [t(lang, '👥 ¿Cuántos socios tendrá la empresa?', '👥 How many shareholders will the company have?')],
      input: { type: 'text', placeholder: t(lang, 'Número de socios', 'Number of shareholders') },
      onAnswer: () => {},
    },
    {
      messages: [t(lang, 'Escribe los datos de cada socio: nombre, email y porcentaje (separados por comas). Un socio por línea.', 'Enter each shareholder\'s details: name, email and percentage (comma-separated). One per line.')],
      input: { type: 'text', placeholder: 'Juan Pérez, juan@email.com, 50' },
      onAnswer: (v, up) => {
        const lines = v.split('\n').filter(Boolean);
        const socios = lines.map(line => {
          const [name = '', email = '', pct = '0'] = line.split(',').map(s => s.trim());
          return { name, email, percentage: parseInt(pct) || 0 };
        });
        if (socios.length > 0) up({ socios });
      },
    },
  ],
};

const newSlAdministrators: WaStepDef = {
  id: 'new-sl-administrators',
  getExchanges: (_fd, lang) => [
    {
      messages: [t(lang, '⚖️ ¿Qué tipo de administración tendrá la SL?', '⚖️ What type of governance will the SL have?')],
      input: {
        type: 'buttons',
        options: [
          { label: t(lang, 'Administrador único', 'Sole administrator'), value: 'sole' },
          { label: t(lang, 'Solidarios', 'Joint and several'), value: 'solidary' },
          { label: t(lang, 'Mancomunados', 'Joint'), value: 'joint' },
        ],
      },
      onAnswer: (v, up) => up({ governanceType: v as GovernanceType }),
    },
    {
      messages: [t(lang, '¿Nombre(s) del/los administrador(es)? (separados por comas)', 'Name(s) of the administrator(s)? (comma-separated)')],
      input: { type: 'text', placeholder: t(lang, 'Nombre del administrador', 'Administrator name') },
      onAnswer: (v, up) => up({ administrators: v.split(',').map(s => s.trim()).filter(Boolean) }),
    },
  ],
};

const newSlCapital: WaStepDef = {
  id: 'new-sl-capital',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '💰 ¿Cuál será el capital social? (mínimo €3.000)', '💰 What will the share capital be? (minimum €3,000)')],
    input: { type: 'text', placeholder: '3000' },
    onAnswer: (v, up) => up({ capitalAmount: v }),
  }],
};

/* ─── 4.C — Existing Autonomo ─────────────────────────────────────────────── */

const eaRegistrationDate: WaStepDef = {
  id: 'ea-registration-date',
  getExchanges: (_fd, lang) => [{
    messages: [t(lang, '📅 ¿Cuándo te diste de alta como autónomo? (DD/MM/AAAA)', '📅 When did you register as self-employed? (DD/MM/YYYY)')],
    input: { type: 'text', placeholder: 'DD/MM/YYYY' },
    onAnswer: (v, up) => up({ registrationDate: v }),
  }],
};

/* ─── 4.D — Creating Autonomo ─────────────────────────────────────────────── */

const caPastActivity: WaStepDef = {
  id: 'ca-past-activity',
  getExchanges: (_fd, lang) => [
    {
      messages: [t(lang, '📋 ¿Has sido autónomo anteriormente?', '📋 Have you been self-employed before?')],
      input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
      onAnswer: (v, up) => up({ wasAutonomoBefore: v === 'true' }),
      formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
    },
    {
      shouldSkip: (fd) => !fd.wasAutonomoBefore,
      messages: [t(lang, '¿Cuándo fue tu última alta? (DD/MM/AAAA)', 'When was your last registration? (DD/MM/YYYY)')],
      input: { type: 'text', placeholder: 'DD/MM/YYYY' },
      onAnswer: (v, up) => up({ previousAutonomoDate: v }),
    },
  ],
};

/* ─── Shared: Benefits ─── */
function makeBenefitsStep(id: WaStepDef['id']): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => [
      {
        messages: [t(lang, '🎁 ¿Estás cobrando prestación por desempleo?', '🎁 Are you receiving unemployment benefits?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
        onAnswer: (v, up) => up({ hasUnemploymentBenefits: v === 'true' }),
        formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
      },
      {
        messages: [t(lang, '¿Tienes algún otro tipo de prestación o bonificación?', 'Do you have any other type of benefit or subsidy?')],
        input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
        onAnswer: (v, up) => up({ hasOtherBenefits: v === 'true' }),
        formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
      },
      {
        shouldSkip: (fd) => !fd.hasOtherBenefits,
        messages: [t(lang, '¿Cuál?', 'Which one?')],
        input: { type: 'text', placeholder: t(lang, 'Descripción', 'Description') },
        onAnswer: (v, up) => up({ otherBenefitsDescription: v }),
      },
    ],
  };
}

/* ─── Shared: Employer ─── */
function makeEmployerStep(id: WaStepDef['id']): WaStepDef {
  return {
    id,
    getExchanges: (_fd, lang) => [{
      messages: [t(lang, '👔 ¿Trabajas actualmente por cuenta ajena (asalariado)?', '👔 Are you currently employed (salaried)?')],
      input: { type: 'buttons', options: [{ label: t(lang, 'Sí', 'Yes'), value: 'true' }, { label: 'No', value: 'false' }] },
      onAnswer: (v, up) => up({ hasEmployer: v === 'true' }),
      formatAnswer: (v, l) => v === 'true' ? t(l, 'Sí', 'Yes') : 'No',
    }],
  };
}

/* ─── Summary + Complete ──────────────────────────────────────────────────── */

const summaryStep: WaStepDef = {
  id: 'summary',
  getExchanges: (fd, lang) => [{
    messages: [
      t(lang, '📋 Resumen de tu información:', '📋 Summary of your information:'),
      [
        `${t(lang, 'Nombre', 'Name')}: ${fd.firstName} ${fd.lastName}`,
        `Email: ${fd.email}`,
        `${t(lang, 'Región', 'Region')}: ${fd.region ?? '—'}`,
        `Plan: ${fd.plan ?? '—'}`,
        `IBAN: ${fd.iban || '—'}`,
        `${t(lang, 'Seguridad Social', 'Social Security')}: ${fd.noSocialSecurity ? t(lang, 'Sin número', 'No number') : (fd.socialSecurity || '—')}`,
      ].join('\n'),
    ],
    input: { type: 'buttons', options: [{ label: t(lang, '✅ Confirmar y enviar', '✅ Confirm and submit'), value: 'confirm' }] },
    onAnswer: () => {},
    formatAnswer: (_v, l) => t(l, '✅ Confirmado', '✅ Confirmed'),
  }],
};

const completeStep: WaStepDef = {
  id: 'complete',
  getExchanges: (_fd, lang) => [{
    messages: [
      t(lang,
        '🎉 ¡Enhorabuena! Tu registro está completo. Nuestro equipo revisará tu información y te contactaremos pronto.',
        '🎉 Congratulations! Your registration is complete. Our team will review your information and contact you soon.'),
      t(lang, '¡Gracias por confiar en Candosa! 🙌', 'Thank you for trusting Candosa! 🙌'),
    ],
    input: { type: 'terminal' },
    onAnswer: () => {},
  }],
};

/* ─── Export all step definitions ─────────────────────────────────────────── */

export const stepDefs: WaStepDef[] = [
  // Common
  authStep, nameStep, regionStep, regionRefusedStep, planStep, planRefusedStep,
  paymentStep, hubStep, idUploadStep, ibanStep, socialSecurityStep, maritalStatusStep,
  // 4.A — Existing SL
  slCompanyName, slCifUpload, slNotaryUpload, slOwnerCert, slCompanyCert,
  makeAddressStep('sl-address'), makeEmployeesStep('sl-employees'),
  makeProvisionsStep('sl-provisions'), makeClientHistoryStep('sl-client-history'),
  // 4.B — Creating SL
  newSlCompanyNames, makeActivityStep('new-sl-activity'), makeAddressStep('new-sl-address'),
  newSlSocios, newSlAdministrators, newSlCapital,
  makeEmployeesStep('new-sl-employees'), makeProvisionsStep('new-sl-provisions'),
  makeDigitalCertStep('new-sl-digital-cert', false),
  // 4.C — Existing Autonomo
  eaRegistrationDate, makeActivityStep('ea-activity'), makeAddressStep('ea-address'),
  makeBenefitsStep('ea-benefits'), makeEmployerStep('ea-employer'),
  makeProvisionsStep('ea-provisions'), makeDigitalCertStep('ea-digital-cert', true),
  makeClientHistoryStep('ea-client-history'),
  // 4.D — Creating Autonomo
  makeActivityStep('ca-activity'), caPastActivity, makeAddressStep('ca-address'),
  makeBenefitsStep('ca-benefits'), makeEmployerStep('ca-employer'),
  makeProvisionsStep('ca-provisions'), makeDigitalCertStep('ca-digital-cert', false),
  // Terminal
  summaryStep, completeStep,
];
