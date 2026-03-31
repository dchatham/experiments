/**
 * WhatsApp Flow definitions
 *
 * These are the in-app multi-screen forms (Meta WA Flows API).
 * Each flow groups related questions into a single UX — reducing back-and-forth
 * and collecting structured data without relying on OCR.
 *
 * Rules respected:
 *  - ≤ 10 screens per Flow (Meta limit)
 *  - ≤ 5 fields per screen (UX best practice)
 *  - Conditional routing via RadioButtons.routing
 *  - No document scanning — key fields are entered manually by the user
 *  - Documents are collected as photos in a separate `document-request` exchange
 */

import { type WaFlowDef, type Lang } from './types';

const t = (lang: Lang, es: string, en: string) => lang === 'es' ? es : en;

/* ─── Helpers ─────────────────────────────────────────────────────────────── */

function yesNoOptions(lang: Lang) {
  return [
    { id: 'yes', title: t(lang, 'Sí', 'Yes') },
    { id: 'no',  title: 'No' },
  ];
}

function maritalRegimeOptions(lang: Lang) {
  return [
    { id: 'separacion-bienes', title: t(lang, 'Separación de bienes', 'Separation of assets'),    description: t(lang, 'Cada cónyuge gestiona su patrimonio de forma independiente', 'Each spouse manages their assets independently') },
    { id: 'gananciales',       title: t(lang, 'Sociedad de gananciales', 'Community property'),   description: t(lang, 'Los bienes adquiridos durante el matrimonio son comunes', 'Assets acquired during marriage are shared') },
    { id: 'participacion',     title: t(lang, 'Participación', 'Participation regime'),           description: t(lang, 'Bienes separados pero con compensación al disolver', 'Separate assets with compensation on dissolution') },
  ];
}

function activityAreaOptions(lang: Lang) {
  return [
    { id: 'spain',     title: t(lang, 'Solo España', 'Spain only') },
    { id: 'eu',        title: t(lang, 'España + UE', 'Spain + EU') },
    { id: 'worldwide', title: t(lang, 'Internacional (fuera UE)', 'International (outside EU)') },
  ];
}

function clientTypeOptions(lang: Lang) {
  return [
    { id: 'b2b', title: 'B2B', description: t(lang, 'Principalmente empresas y profesionales', 'Mainly businesses and professionals') },
    { id: 'b2c', title: 'B2C', description: t(lang, 'Principalmente consumidores finales', 'Mainly end consumers') },
    { id: 'mixed', title: t(lang, 'Mixto', 'Mixed'), description: t(lang, 'Ambos por igual', 'Both equally') },
  ];
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLOW 1 — personal-info
   Who: All new clients (after payment, before plan-specific data)
   Screens: identity → address → banking → social-security → marital-status
   ═══════════════════════════════════════════════════════════════════════════ */

export function getPersonalInfoFlow(lang: Lang): WaFlowDef {
  return {
    id: 'personal-info',
    name: t(lang, 'Datos personales', 'Personal details'),
    description: t(lang,
      'Recopila nombre, documento de identidad, domicilio, IBAN, número de SS y estado civil',
      'Collects name, ID, address, IBAN, Social Security number and marital status'),
    screens: [
      {
        id: 'identity',
        title: t(lang, 'Tu identidad', 'Your identity'),
        components: [
          { type: 'TextInput', name: 'first_name', label: t(lang, 'Nombre', 'First name'), required: true, inputType: 'text' },
          { type: 'TextInput', name: 'last_name',  label: t(lang, 'Apellido(s)', 'Last name(s)'), required: true, inputType: 'text' },
          {
            type: 'RadioButtons',
            name: 'id_type',
            label: t(lang, 'Tipo de documento', 'Document type'),
            required: true,
            options: [
              { id: 'spanish',   title: 'DNI / NIE',                        description: t(lang, 'Documento español', 'Spanish document') },
              { id: 'eu',        title: t(lang, 'Documento UE', 'EU ID'),    description: t(lang, 'Otro país de la UE', 'Other EU country') },
              { id: 'outside-eu', title: t(lang, 'Pasaporte', 'Passport'),  description: t(lang, 'No UE', 'Non-EU') },
            ],
          },
          { type: 'TextInput', name: 'id_number', label: t(lang, 'Número de documento', 'Document number'), required: true, inputType: 'text', helperText: t(lang, 'Ej: 12345678A (DNI) o X1234567A (NIE)', 'E.g. 12345678A (DNI) or X1234567A (NIE)') },
          { type: 'DatePicker', name: 'date_of_birth', label: t(lang, 'Fecha de nacimiento', 'Date of birth'), required: true },
        ],
      },
      {
        id: 'address',
        title: t(lang, 'Tu domicilio', 'Your address'),
        components: [
          { type: 'TextBody', text: t(lang, 'Necesitamos tu domicilio para los trámites fiscales y de seguridad social.', 'We need your address for tax and social security procedures.') },
          { type: 'TextInput', name: 'street',      label: t(lang, 'Calle y número', 'Street and number'), required: true, placeholder: t(lang, 'Calle Mayor 42', 'Main Street 42') },
          { type: 'TextInput', name: 'postal_code', label: t(lang, 'Código postal', 'Postal code'),        required: true, inputType: 'number', placeholder: '28001', helperText: t(lang, '5 dígitos', '5 digits') },
          { type: 'TextInput', name: 'city',        label: t(lang, 'Ciudad', 'City'),                      required: true },
        ],
      },
      {
        id: 'banking',
        title: t(lang, 'Cuenta bancaria', 'Bank account'),
        components: [
          { type: 'TextBody', text: t(lang, 'Tu IBAN se usará para domiciliar las cuotas de autónomo y los honorarios de Candosa.', 'Your IBAN will be used for self-employed quota direct debits and Candosa fees.') },
          {
            type: 'TextInput',
            name: 'iban',
            label: 'IBAN',
            required: true,
            inputType: 'text',
            placeholder: 'ES00 0000 0000 0000 0000 0000',
            helperText: t(lang, 'Formato: ES + 22 dígitos', 'Format: ES + 22 digits'),
          },
          {
            type: 'OptIn',
            name: 'iban_auth',
            label: t(lang,
              'Autorizo la domiciliación bancaria en la cuenta indicada y confirmo que soy el titular o cotitular',
              'I authorise direct debit on the indicated account and confirm I am the account holder or co-holder'),
            required: true,
          },
        ],
      },
      {
        id: 'social-security',
        title: t(lang, 'Seguridad Social', 'Social Security'),
        components: [
          { type: 'TextBody', text: t(lang, 'Tu número de SS es necesario para el alta en el RETA (régimen de autónomos).', 'Your SS number is required to register with RETA (self-employed scheme).') },
          {
            type: 'TextInput',
            name: 'social_security',
            label: t(lang, 'Número de Seguridad Social', 'Social Security number'),
            inputType: 'number',
            placeholder: t(lang, '12 dígitos', '12 digits'),
            helperText: t(lang, 'Ej: 281234567890', 'E.g. 281234567890'),
          },
          {
            type: 'OptIn',
            name: 'no_social_security',
            label: t(lang, 'No tengo número de Seguridad Social', "I don't have a Social Security number"),
          },
        ],
      },
      {
        id: 'marital-status',
        title: t(lang, 'Estado civil', 'Marital status'),
        terminal: true,
        components: [
          {
            type: 'RadioButtons',
            name: 'married',
            label: t(lang, '¿Estás casado/a?', 'Are you married?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'marital-regime', no: '__SUBMIT__' },
          },
        ],
      },
      {
        id: 'marital-regime',
        title: t(lang, 'Régimen matrimonial', 'Marital regime'),
        terminal: true,
        components: [
          {
            type: 'RadioButtons',
            name: 'marital_regime',
            label: t(lang, '¿Cuál es tu régimen matrimonial?', 'What is your marital regime?'),
            required: true,
            options: maritalRegimeOptions(lang),
          },
          {
            type: 'TextCaption',
            text: t(lang,
              'Si tienes régimen de gananciales, te pediremos el DNI de tu cónyuge en el siguiente paso.',
              'If you have community property regime, we will ask for your spouse\'s ID in the next step.'),
          },
        ],
      },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLOW 2a — existing-sl-data
   Who: Clients with plan = 'existing-sl'
   Screens: company-id → docs → certs → operations → history
   ═══════════════════════════════════════════════════════════════════════════ */

export function getExistingSlFlow(lang: Lang): WaFlowDef {
  return {
    id: 'existing-sl-data',
    name: t(lang, 'Datos de tu SL', 'Your company data'),
    description: t(lang, 'Información de la empresa, documentos, certificados digitales, operaciones e historial contable', 'Company info, documents, digital certificates, operations and accounting history'),
    screens: [
      {
        id: 'company-id',
        title: t(lang, 'Datos de la empresa', 'Company details'),
        components: [
          { type: 'TextInput', name: 'company_name',    label: t(lang, 'Nombre de la empresa', 'Company name'),         required: true },
          { type: 'TextInput', name: 'cif',             label: 'CIF',                                                    required: true, inputType: 'text', helperText: t(lang, 'Ej: B12345678', 'E.g. B12345678') },
          { type: 'TextInput', name: 'fiscal_address',  label: t(lang, 'Domicilio fiscal', 'Fiscal address'),             required: true, placeholder: t(lang, 'Calle, número, CP, ciudad', 'Street, number, zip, city') },
          { type: 'DatePicker', name: 'incorporation_date', label: t(lang, 'Fecha de constitución', 'Incorporation date'), required: true },
        ],
      },
      {
        id: 'deed-info',
        title: t(lang, 'Escritura notarial', 'Notary deed'),
        components: [
          { type: 'TextBody', text: t(lang, 'Datos clave de la escritura de constitución. Los enviaremos también por separado para revisión.', 'Key details from the deed of incorporation. We will also request the full document for review.') },
          { type: 'TextInput', name: 'administrator',      label: t(lang, 'Nombre del/los administrador(es)', 'Administrator name(s)'),     required: true, helperText: t(lang, 'Separa varios con comas', 'Separate multiple with commas') },
          { type: 'TextInput', name: 'share_capital',      label: t(lang, 'Capital social (€)', 'Share capital (€)'),                        required: true, inputType: 'number' },
          { type: 'TextInput', name: 'corporate_purpose',  label: t(lang, 'Objeto social', 'Corporate purpose'),                             required: true, helperText: t(lang, 'Breve descripción de la actividad', 'Brief description of the activity') },
          {
            type: 'RadioButtons',
            name: 'governance_type',
            label: t(lang, 'Tipo de administración', 'Governance type'),
            required: true,
            options: [
              { id: 'sole',      title: t(lang, 'Administrador único', 'Sole administrator') },
              { id: 'solidary',  title: t(lang, 'Administradores solidarios', 'Joint and several administrators') },
              { id: 'joint',     title: t(lang, 'Administradores mancomunados', 'Joint administrators') },
              { id: 'board',     title: t(lang, 'Consejo de administración', 'Board of directors') },
            ],
          },
        ],
      },
      {
        id: 'certs',
        title: t(lang, 'Certificados digitales', 'Digital certificates'),
        components: [
          { type: 'TextBody', text: t(lang, 'Necesitamos acceso a los certificados digitales para gestionar tus obligaciones fiscales y registrales.', 'We need access to digital certificates to manage your tax and registry obligations.') },
          { type: 'TextInput', name: 'owner_cert_password',   label: t(lang, 'Contraseña — Certificado personal del administrador', 'Password — Administrator personal certificate'), required: true, inputType: 'passcode' },
          { type: 'TextInput', name: 'company_cert_password', label: t(lang, 'Contraseña — Certificado de la empresa', 'Password — Company certificate'),                             required: true, inputType: 'passcode' },
          { type: 'TextCaption', text: t(lang, 'Tus contraseñas se cifran con AES-256 y nunca se almacenan en texto plano.', 'Your passwords are encrypted with AES-256 and never stored in plain text.') },
        ],
      },
      {
        id: 'operations',
        title: t(lang, 'Operaciones', 'Operations'),
        components: [
          { type: 'TextInput', name: 'activity',           label: t(lang, 'Actividad económica principal', 'Main business activity'),    required: true, placeholder: t(lang, 'Ej: Consultoría tecnológica', 'E.g. Technology consulting') },
          { type: 'RadioButtons', name: 'client_type',    label: t(lang, 'Clientela principal', 'Main client base'), required: true, options: clientTypeOptions(lang) },
          { type: 'RadioButtons', name: 'activity_area',  label: t(lang, 'Ámbito geográfico', 'Geographic scope'),  required: true, options: activityAreaOptions(lang) },
          { type: 'TextInput', name: 'estimated_revenue', label: t(lang, 'Facturación anual estimada (€)', 'Estimated annual revenue (€)'), inputType: 'number', placeholder: '100000' },
          {
            type: 'RadioButtons',
            name: 'has_employees',
            label: t(lang, '¿Tiene empleados?', 'Does it have employees?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'employees', no: 'history' },
          },
        ],
      },
      {
        id: 'employees',
        title: t(lang, 'Empleados', 'Employees'),
        components: [
          { type: 'TextInput', name: 'employee_count', label: t(lang, 'Número de empleados', 'Number of employees'), required: true, inputType: 'number' },
          { type: 'RadioButtons', name: 'planning_employees', label: t(lang, '¿Planea contratar más?', 'Planning to hire more?'), required: true, options: yesNoOptions(lang) },
        ],
      },
      {
        id: 'history',
        title: t(lang, 'Historial contable', 'Accounting history'),
        terminal: true,
        components: [
          {
            type: 'RadioButtons',
            name: 'has_previous_accountant',
            label: t(lang, '¿Tiene gestor o asesoría anterior?', 'Do you have a previous accountant or firm?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'prev-accountant', no: '__SUBMIT__' },
          },
        ],
      },
      {
        id: 'prev-accountant',
        title: t(lang, 'Gestor anterior', 'Previous accountant'),
        terminal: true,
        components: [
          { type: 'TextInput', name: 'prev_accountant_email', label: t(lang, 'Email del gestor anterior', 'Previous accountant email'), required: true, inputType: 'email', helperText: t(lang, 'Le solicitaremos la documentación directamente', 'We will request documentation from them directly') },
          { type: 'OptIn', name: 'auth_data_request', label: t(lang, 'Autorizo a Candosa a solicitar mi documentación al gestor anterior', 'I authorise Candosa to request my documents from my previous accountant'), required: true },
        ],
      },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLOW 2b — new-sl-data
   Who: Clients with plan = 'alta-sl'
   Screens: company-names → shareholders → governance → activity → financials
   ═══════════════════════════════════════════════════════════════════════════ */

export function getNewSlFlow(lang: Lang): WaFlowDef {
  return {
    id: 'new-sl-data',
    name: t(lang, 'Constitución de tu SL', 'Your SL incorporation'),
    description: t(lang, 'Opciones de nombre, socios, órgano de administración, actividad y capital social', 'Company name options, shareholders, governance, activity and share capital'),
    screens: [
      {
        id: 'company-names',
        title: t(lang, 'Nombre de la empresa', 'Company name'),
        components: [
          { type: 'TextBody', text: t(lang, 'El Registro Mercantil aprobará uno. Envía hasta 5 opciones por orden de preferencia.', 'The Companies Registry will approve one. Submit up to 5 options in order of preference.') },
          { type: 'TextInput', name: 'name_1', label: t(lang, 'Opción 1 (preferida)', 'Option 1 (preferred)'), required: true },
          { type: 'TextInput', name: 'name_2', label: t(lang, 'Opción 2', 'Option 2'),                         required: true },
          { type: 'TextInput', name: 'name_3', label: t(lang, 'Opción 3', 'Option 3'),                         required: true },
          { type: 'TextInput', name: 'name_4', label: t(lang, 'Opción 4', 'Option 4') },
          { type: 'TextInput', name: 'name_5', label: t(lang, 'Opción 5', 'Option 5') },
        ],
      },
      {
        id: 'shareholders',
        title: t(lang, 'Socios', 'Shareholders'),
        components: [
          { type: 'TextBody', text: t(lang, 'Introduce los datos de cada socio (nombre, email y % de participación).', 'Enter each shareholder\'s details (name, email and ownership %).') },
          { type: 'TextCaption', text: t(lang, 'Podrás añadir más socios una vez hayamos iniciado el proceso.', 'You can add more shareholders once we have started the process.') },
          { type: 'TextInput', name: 'socio_1_name',  label: t(lang, 'Socio 1 — Nombre completo', 'Shareholder 1 — Full name'),     required: true },
          { type: 'TextInput', name: 'socio_1_email', label: t(lang, 'Socio 1 — Email', 'Shareholder 1 — Email'),                   required: true, inputType: 'email' },
          { type: 'TextInput', name: 'socio_1_pct',   label: t(lang, 'Socio 1 — Participación (%)', 'Shareholder 1 — Ownership (%)'), required: true, inputType: 'number', helperText: '0–100' },
        ],
      },
      {
        id: 'shareholders-extra',
        title: t(lang, 'Más socios (opcional)', 'More shareholders (optional)'),
        components: [
          { type: 'TextInput', name: 'socio_2_name',  label: t(lang, 'Socio 2 — Nombre completo', 'Shareholder 2 — Full name') },
          { type: 'TextInput', name: 'socio_2_email', label: t(lang, 'Socio 2 — Email', 'Shareholder 2 — Email'),  inputType: 'email' },
          { type: 'TextInput', name: 'socio_2_pct',   label: t(lang, 'Socio 2 — %', 'Shareholder 2 — %'),          inputType: 'number' },
          { type: 'TextInput', name: 'socio_3_name',  label: t(lang, 'Socio 3 — Nombre completo', 'Shareholder 3 — Full name') },
          { type: 'TextInput', name: 'socio_3_email', label: t(lang, 'Socio 3 — Email', 'Shareholder 3 — Email'),  inputType: 'email' },
          { type: 'TextInput', name: 'socio_3_pct',   label: t(lang, 'Socio 3 — %', 'Shareholder 3 — %'),          inputType: 'number' },
        ],
      },
      {
        id: 'governance',
        title: t(lang, 'Administración', 'Governance'),
        components: [
          {
            type: 'RadioButtons',
            name: 'governance_type',
            label: t(lang, 'Tipo de órgano de administración', 'Type of governing body'),
            required: true,
            options: [
              { id: 'sole',     title: t(lang, 'Administrador único', 'Sole administrator'),         description: t(lang, 'Una persona gestiona la sociedad', 'One person manages the company') },
              { id: 'solidary', title: t(lang, 'Solidarios', 'Joint and several'),                   description: t(lang, 'Cualquier administrador puede actuar solo', 'Any administrator can act alone') },
              { id: 'joint',    title: t(lang, 'Mancomunados', 'Joint'),                             description: t(lang, 'Todos deben firmar conjuntamente', 'All must sign jointly') },
              { id: 'board',    title: t(lang, 'Consejo de administración', 'Board of directors'),   description: t(lang, 'Mínimo 3 consejeros', 'Minimum 3 board members') },
            ],
          },
          { type: 'TextInput', name: 'administrators', label: t(lang, 'Nombre(s) del/los administrador(es)', 'Administrator name(s)'), required: true, helperText: t(lang, 'Separa varios con comas', 'Comma-separated for multiple') },
          { type: 'TextInput', name: 'share_capital',  label: t(lang, 'Capital social (€, mínimo €3.000)', 'Share capital (€, min €3,000)'), required: true, inputType: 'number', helperText: '≥ 3000' },
        ],
      },
      {
        id: 'activity-address',
        title: t(lang, 'Actividad y domicilio', 'Activity & address'),
        components: [
          { type: 'TextInput', name: 'corporate_purpose', label: t(lang, 'Objeto social', 'Corporate purpose'), required: true, helperText: t(lang, 'Descripción de la actividad para la escritura', 'Activity description for the deed') },
          { type: 'RadioButtons', name: 'activity_type', label: t(lang, '¿Vendes bienes o servicios?', 'Do you sell goods or services?'), required: true,
            options: [
              { id: 'services', title: t(lang, 'Servicios', 'Services') },
              { id: 'goods',    title: t(lang, 'Bienes / Productos', 'Goods / Products') },
              { id: 'mixed',    title: t(lang, 'Ambos', 'Both') },
            ],
          },
          { type: 'TextInput', name: 'fiscal_address',    label: t(lang, 'Domicilio social / fiscal', 'Registered / fiscal address'), required: true, placeholder: t(lang, 'Calle, número, CP, ciudad', 'Street, number, zip, city') },
          { type: 'RadioButtons', name: 'has_employees',  label: t(lang, '¿Tendrá empleados desde el inicio?', 'Will it have employees from the start?'), required: true, options: yesNoOptions(lang) },
        ],
      },
      {
        id: 'financials',
        title: t(lang, 'Previsión financiera', 'Financial forecast'),
        terminal: true,
        components: [
          { type: 'TextInput', name: 'estimated_revenue', label: t(lang, 'Facturación estimada año 1 (€)', 'Estimated year-1 revenue (€)'), inputType: 'number', placeholder: '80000' },
          { type: 'RadioButtons', name: 'client_type',   label: t(lang, 'Clientela principal', 'Main client base'),  required: true, options: clientTypeOptions(lang) },
          { type: 'RadioButtons', name: 'activity_area', label: t(lang, 'Ámbito geográfico', 'Geographic scope'),   required: true, options: activityAreaOptions(lang) },
          { type: 'RadioButtons', name: 'has_digital_cert', label: t(lang, '¿Tienes certificado digital personal?', 'Do you have a personal digital certificate?'), required: true, options: yesNoOptions(lang) },
        ],
      },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLOW 2c — existing-autonomo-data
   Who: Clients with plan = 'existing-autonomo'
   Screens: registration → address → employment → financials-benefits → cert-history
   ═══════════════════════════════════════════════════════════════════════════ */

export function getExistingAutoFlow(lang: Lang): WaFlowDef {
  return {
    id: 'existing-auto-data',
    name: t(lang, 'Tu actividad como autónomo', 'Your self-employed activity'),
    description: t(lang, 'Fecha de alta, actividad, domicilio, empleados, beneficios, certificado digital e historial', 'Registration date, activity, address, employees, benefits, digital cert and history'),
    screens: [
      {
        id: 'registration',
        title: t(lang, 'Tu alta como autónomo', 'Your self-employed registration'),
        components: [
          { type: 'DatePicker', name: 'registration_date', label: t(lang, 'Fecha de alta en el RETA', 'RETA registration date'), required: true },
          { type: 'TextInput', name: 'activity',           label: t(lang, 'Actividad económica principal (CNAE)', 'Main business activity (CNAE)'), required: true, placeholder: t(lang, 'Ej: Programación informática', 'E.g. Computer programming') },
          { type: 'RadioButtons', name: 'activity_type',  label: t(lang, '¿Bienes o servicios?', 'Goods or services?'), required: true,
            options: [
              { id: 'services', title: t(lang, 'Servicios', 'Services') },
              { id: 'goods',    title: t(lang, 'Bienes', 'Goods') },
              { id: 'mixed',    title: t(lang, 'Ambos', 'Both') },
            ],
          },
        ],
      },
      {
        id: 'address',
        title: t(lang, 'Domicilio fiscal', 'Fiscal address'),
        components: [
          {
            type: 'RadioButtons',
            name: 'home_same_as_fiscal',
            label: t(lang, '¿Tu domicilio fiscal coincide con tu domicilio personal?', 'Is your fiscal address the same as your home address?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { no: 'fiscal-address-detail' },
          },
          {
            type: 'RadioButtons',
            name: 'has_other_premises',
            label: t(lang, '¿Tienes otro local o establecimiento?', 'Do you have other business premises?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'other-premises' },
          },
        ],
      },
      {
        id: 'fiscal-address-detail',
        title: t(lang, 'Domicilio fiscal', 'Fiscal address'),
        components: [
          { type: 'TextInput', name: 'fiscal_street',       label: t(lang, 'Calle y número', 'Street and number'), required: true },
          { type: 'TextInput', name: 'fiscal_postal_code',  label: t(lang, 'Código postal', 'Postal code'),         required: true, inputType: 'number' },
          { type: 'TextInput', name: 'fiscal_city',         label: t(lang, 'Ciudad', 'City'),                       required: true },
        ],
      },
      {
        id: 'other-premises',
        title: t(lang, 'Otro local', 'Other premises'),
        components: [
          { type: 'TextInput', name: 'other_premises_address', label: t(lang, 'Dirección del otro local', 'Other premises address'), required: true },
        ],
      },
      {
        id: 'employment',
        title: t(lang, 'Empleo', 'Employment'),
        components: [
          {
            type: 'RadioButtons',
            name: 'has_employees',
            label: t(lang, '¿Tienes empleados a cargo?', 'Do you have employees?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'employee-count' },
          },
          {
            type: 'RadioButtons',
            name: 'has_employer',
            label: t(lang, '¿Trabajas también por cuenta ajena?', 'Are you also employed by someone else?'),
            required: true,
            options: yesNoOptions(lang),
          },
        ],
      },
      {
        id: 'employee-count',
        title: t(lang, 'Empleados', 'Employees'),
        components: [
          { type: 'TextInput', name: 'employee_count', label: t(lang, 'Número de empleados', 'Number of employees'), required: true, inputType: 'number' },
        ],
      },
      {
        id: 'financials-benefits',
        title: t(lang, 'Finanzas y prestaciones', 'Finances & benefits'),
        components: [
          { type: 'TextInput', name: 'estimated_benefit',   label: t(lang, 'Beneficio neto anual estimado (€)', 'Estimated annual net profit (€)'), inputType: 'number', placeholder: '30000' },
          { type: 'RadioButtons', name: 'client_type',     label: t(lang, 'Clientela principal', 'Main client base'),  required: true, options: clientTypeOptions(lang) },
          { type: 'RadioButtons', name: 'activity_area',   label: t(lang, 'Ámbito geográfico', 'Geographic scope'),   required: true, options: activityAreaOptions(lang) },
          {
            type: 'RadioButtons',
            name: 'has_unemployment_benefits',
            label: t(lang, '¿Cobras prestación por desempleo?', 'Are you receiving unemployment benefits?'),
            required: true,
            options: yesNoOptions(lang),
          },
          {
            type: 'RadioButtons',
            name: 'has_other_benefits',
            label: t(lang, '¿Tienes alguna otra prestación o bonificación?', 'Do you have any other benefit or subsidy?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'other-benefits-detail' },
          },
        ],
      },
      {
        id: 'other-benefits-detail',
        title: t(lang, 'Otra prestación', 'Other benefit'),
        components: [
          { type: 'TextInput', name: 'other_benefits_description', label: t(lang, 'Describe la prestación o bonificación', 'Describe the benefit or subsidy'), required: true },
        ],
      },
      {
        id: 'cert-history',
        title: t(lang, 'Certificado y gestor anterior', 'Certificate & previous accountant'),
        terminal: true,
        components: [
          { type: 'TextInput', name: 'cert_password',           label: t(lang, 'Contraseña del certificado digital', 'Digital certificate password'), required: true, inputType: 'passcode', helperText: t(lang, 'Necesario para gestionar tus declaraciones', 'Required to manage your tax filings') },
          { type: 'RadioButtons', name: 'has_previous_accountant', label: t(lang, '¿Tienes gestor anterior?', 'Do you have a previous accountant?'), required: true, options: yesNoOptions(lang), routing: { yes: 'prev-accountant' } },
        ],
      },
      {
        id: 'prev-accountant',
        title: t(lang, 'Gestor anterior', 'Previous accountant'),
        terminal: true,
        components: [
          { type: 'TextInput', name: 'prev_accountant_email', label: t(lang, 'Email del gestor anterior', 'Previous accountant email'), required: true, inputType: 'email' },
          { type: 'OptIn', name: 'auth_data_request', label: t(lang, 'Autorizo a Candosa a solicitar mi documentación', 'I authorise Candosa to request my documentation'), required: true },
        ],
      },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLOW 2d — new-autonomo-data
   Who: Clients with plan = 'alta-autonomo'
   Screens: activity → past-activity → address → employment-benefits → financials
   ═══════════════════════════════════════════════════════════════════════════ */

export function getNewAutoFlow(lang: Lang): WaFlowDef {
  return {
    id: 'new-auto-data',
    name: t(lang, 'Tu alta como autónomo', 'Your self-employed registration'),
    description: t(lang, 'Actividad, historial previo, domicilio, beneficios y previsión financiera', 'Activity, previous history, address, benefits and financial forecast'),
    screens: [
      {
        id: 'activity',
        title: t(lang, 'Tu actividad', 'Your activity'),
        components: [
          { type: 'TextInput', name: 'activity',          label: t(lang, 'Actividad económica principal (CNAE)', 'Main business activity (CNAE)'), required: true, placeholder: t(lang, 'Ej: Consultoría de gestión', 'E.g. Management consulting') },
          { type: 'RadioButtons', name: 'activity_type', label: t(lang, '¿Bienes o servicios?', 'Goods or services?'), required: true,
            options: [
              { id: 'services', title: t(lang, 'Servicios', 'Services') },
              { id: 'goods',    title: t(lang, 'Bienes', 'Goods') },
              { id: 'mixed',    title: t(lang, 'Ambos', 'Both') },
            ],
          },
          {
            type: 'RadioButtons',
            name: 'was_autonomo_before',
            label: t(lang, '¿Has sido autónomo anteriormente?', 'Have you been self-employed before?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'past-activity' },
          },
        ],
      },
      {
        id: 'past-activity',
        title: t(lang, 'Historial previo', 'Previous history'),
        components: [
          { type: 'DatePicker', name: 'last_registration_date', label: t(lang, 'Fecha de tu última alta como autónomo', 'Date of your last self-employed registration'), required: true },
          { type: 'TextCaption', text: t(lang, 'Esto nos permite verificar si puedes beneficiarte de bonificaciones en la cuota.', 'This helps us verify if you qualify for quota bonifications.') },
        ],
      },
      {
        id: 'address',
        title: t(lang, 'Domicilio fiscal', 'Fiscal address'),
        components: [
          {
            type: 'RadioButtons',
            name: 'home_same_as_fiscal',
            label: t(lang, '¿Domicilio fiscal = domicilio personal?', 'Fiscal address = home address?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { no: 'fiscal-address-detail' },
          },
          { type: 'RadioButtons', name: 'has_other_premises', label: t(lang, '¿Tienes otro local?', 'Do you have other premises?'), required: true, options: yesNoOptions(lang) },
        ],
      },
      {
        id: 'fiscal-address-detail',
        title: t(lang, 'Domicilio fiscal', 'Fiscal address'),
        components: [
          { type: 'TextInput', name: 'fiscal_street',      label: t(lang, 'Calle y número', 'Street and number'), required: true },
          { type: 'TextInput', name: 'fiscal_postal_code', label: t(lang, 'Código postal', 'Postal code'),         required: true, inputType: 'number' },
          { type: 'TextInput', name: 'fiscal_city',        label: t(lang, 'Ciudad', 'City'),                       required: true },
        ],
      },
      {
        id: 'employment-benefits',
        title: t(lang, 'Empleo y prestaciones', 'Employment & benefits'),
        components: [
          { type: 'RadioButtons', name: 'has_employer',               label: t(lang, '¿Trabajas también por cuenta ajena?', 'Are you also salaried?'),        required: true, options: yesNoOptions(lang) },
          { type: 'RadioButtons', name: 'has_unemployment_benefits',  label: t(lang, '¿Cobras prestación por desempleo?', 'Receiving unemployment benefits?'), required: true, options: yesNoOptions(lang) },
          { type: 'RadioButtons', name: 'has_other_benefits',         label: t(lang, '¿Otra prestación o bonificación?', 'Any other benefit or subsidy?'),     required: true, options: yesNoOptions(lang) },
        ],
      },
      {
        id: 'financials',
        title: t(lang, 'Previsión financiera', 'Financial forecast'),
        terminal: true,
        components: [
          { type: 'TextInput', name: 'estimated_benefit',  label: t(lang, 'Beneficio neto anual estimado (€)', 'Estimated annual net profit (€)'), inputType: 'number', placeholder: '30000' },
          { type: 'RadioButtons', name: 'client_type',    label: t(lang, 'Clientela principal', 'Main client base'),  required: true, options: clientTypeOptions(lang) },
          { type: 'RadioButtons', name: 'activity_area',  label: t(lang, 'Ámbito geográfico', 'Geographic scope'),   required: true, options: activityAreaOptions(lang) },
          { type: 'RadioButtons', name: 'has_digital_cert', label: t(lang, '¿Tienes certificado digital?', 'Do you have a digital certificate?'), required: true, options: yesNoOptions(lang) },
        ],
      },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLOW 3 — socios-info
   Who: Shareholders invited after main SL registration
   Screens: personal → address → banking → social-security → marital-status
   ═══════════════════════════════════════════════════════════════════════════ */

export function getSociosFlow(lang: Lang): WaFlowDef {
  return {
    id: 'socios-info',
    name: t(lang, 'Perfil de socio', 'Shareholder profile'),
    description: t(lang, 'Datos personales del socio: identidad, domicilio, IBAN, SS y estado civil', 'Shareholder personal data: identity, address, IBAN, SS and marital status'),
    screens: [
      {
        id: 'identity',
        title: t(lang, 'Tus datos personales', 'Your personal details'),
        components: [
          { type: 'TextInput', name: 'first_name',    label: t(lang, 'Nombre', 'First name'),             required: true },
          { type: 'TextInput', name: 'last_name',     label: t(lang, 'Apellido(s)', 'Last name(s)'),       required: true },
          { type: 'DatePicker', name: 'date_of_birth', label: t(lang, 'Fecha de nacimiento', 'Date of birth'), required: true },
          {
            type: 'RadioButtons',
            name: 'id_type',
            label: t(lang, 'Tipo de documento', 'Document type'),
            required: true,
            options: [
              { id: 'spanish',    title: 'DNI / NIE' },
              { id: 'eu',         title: t(lang, 'Documento UE', 'EU ID') },
              { id: 'outside-eu', title: t(lang, 'Pasaporte', 'Passport') },
            ],
          },
          { type: 'TextInput', name: 'id_number', label: t(lang, 'Número de documento', 'Document number'), required: true },
        ],
      },
      {
        id: 'address',
        title: t(lang, 'Domicilio', 'Address'),
        components: [
          { type: 'TextInput', name: 'street',      label: t(lang, 'Calle y número', 'Street and number'), required: true },
          { type: 'TextInput', name: 'postal_code', label: t(lang, 'Código postal', 'Postal code'),         required: true, inputType: 'number' },
          { type: 'TextInput', name: 'city',        label: t(lang, 'Ciudad', 'City'),                       required: true },
        ],
      },
      {
        id: 'banking',
        title: t(lang, 'Cuenta bancaria', 'Bank account'),
        components: [
          { type: 'TextInput', name: 'iban', label: 'IBAN', required: true, inputType: 'text', placeholder: 'ES00 0000 0000 0000 0000 0000', helperText: t(lang, 'ES + 22 dígitos', 'ES + 22 digits') },
          { type: 'OptIn', name: 'iban_auth', label: t(lang, 'Autorizo la domiciliación bancaria y confirmo ser titular de la cuenta', 'I authorise direct debit and confirm I am the account holder'), required: true },
        ],
      },
      {
        id: 'social-security',
        title: t(lang, 'Seguridad Social', 'Social Security'),
        components: [
          { type: 'TextInput', name: 'social_security', label: t(lang, 'Número de Seguridad Social', 'Social Security number'), inputType: 'number', helperText: '12 digits' },
          { type: 'OptIn',     name: 'no_ss',           label: t(lang, 'No tengo número de Seguridad Social', "I don't have a Social Security number") },
        ],
      },
      {
        id: 'marital-status',
        title: t(lang, 'Estado civil', 'Marital status'),
        terminal: true,
        components: [
          {
            type: 'RadioButtons',
            name: 'married',
            label: t(lang, '¿Estás casado/a?', 'Are you married?'),
            required: true,
            options: yesNoOptions(lang),
            routing: { yes: 'marital-regime', no: '__SUBMIT__' },
          },
        ],
      },
      {
        id: 'marital-regime',
        title: t(lang, 'Régimen matrimonial', 'Marital regime'),
        terminal: true,
        components: [
          {
            type: 'RadioButtons',
            name: 'marital_regime',
            label: t(lang, 'Régimen matrimonial', 'Marital regime'),
            required: true,
            options: maritalRegimeOptions(lang),
          },
        ],
      },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLOW 4 — soft-update
   Who: Existing Liberfy clients migrating to Candosa
   Screens: confirm-contact → fiscal-address → banking
   Note: data is pre-filled from Liberfy migration; user reviews and updates
   ═══════════════════════════════════════════════════════════════════════════ */

export function getSoftUpdateFlow(lang: Lang): WaFlowDef {
  return {
    id: 'soft-update',
    name: t(lang, 'Actualiza tus datos', 'Update your details'),
    description: t(lang, 'Confirma o actualiza el email, teléfono, domicilio fiscal e IBAN migrados de Liberfy', 'Confirm or update the email, phone, fiscal address and IBAN migrated from Liberfy'),
    screens: [
      {
        id: 'confirm-contact',
        title: t(lang, 'Confirma tu contacto', 'Confirm your contact'),
        components: [
          { type: 'TextBody', text: t(lang, 'Hemos importado estos datos de tu cuenta Liberfy. Revísalos y corrígelos si es necesario.', 'We have imported these details from your Liberfy account. Please review and correct if needed.') },
          { type: 'TextInput', name: 'email', label: 'Email', required: true, inputType: 'email' },
          { type: 'TextInput', name: 'phone', label: t(lang, 'Teléfono', 'Phone'), required: true, inputType: 'phone' },
        ],
      },
      {
        id: 'fiscal-address',
        title: t(lang, 'Domicilio fiscal', 'Fiscal address'),
        components: [
          { type: 'TextInput', name: 'fiscal_street',      label: t(lang, 'Calle y número', 'Street and number'), required: true },
          { type: 'TextInput', name: 'fiscal_postal_code', label: t(lang, 'Código postal', 'Postal code'),         required: true, inputType: 'number' },
          { type: 'TextInput', name: 'fiscal_city',        label: t(lang, 'Ciudad', 'City'),                       required: true },
          { type: 'RadioButtons', name: 'has_other_premises', label: t(lang, '¿Tienes otro local o establecimiento?', 'Do you have other premises?'), required: true, options: yesNoOptions(lang) },
        ],
      },
      {
        id: 'banking',
        title: t(lang, 'Cuenta bancaria', 'Bank account'),
        terminal: true,
        components: [
          { type: 'TextInput', name: 'iban', label: 'IBAN', required: true, inputType: 'text', placeholder: 'ES00 0000 0000 0000 0000 0000' },
          { type: 'OptIn', name: 'iban_auth', label: t(lang, 'Autorizo la domiciliación bancaria y confirmo ser titular', 'I authorise direct debit and confirm I am the account holder'), required: true },
        ],
      },
    ],
  };
}

/* ─── Registry: look up a flow by ID ─────────────────────────────────────── */

export function getFlowDef(flowId: string, lang: Lang): WaFlowDef | null {
  switch (flowId) {
    case 'personal-info':     return getPersonalInfoFlow(lang);
    case 'existing-sl-data':  return getExistingSlFlow(lang);
    case 'new-sl-data':       return getNewSlFlow(lang);
    case 'existing-auto-data': return getExistingAutoFlow(lang);
    case 'new-auto-data':     return getNewAutoFlow(lang);
    case 'socios-info':       return getSociosFlow(lang);
    case 'soft-update':       return getSoftUpdateFlow(lang);
    default: return null;
  }
}
