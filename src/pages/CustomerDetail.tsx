import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Edit2, Check, X, AlertCircle, Send, UserPlus, Phone, Mail, MapPin, MessageSquare, Eye, Flag, MoreVertical, ChevronDown, LogOut, User, Upload, Bell, Inbox, ClipboardList, Calendar, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { Button, ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import { IAE_DATA, type IAEEntry } from '../data/iaeData';
import { TaxFormViewer } from '../components/TaxFormViewer';

// Seeded PRNG for deterministic customer data
const seededRandom = (seed: number): number => {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
};

const hashString = (s: string): number => {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const getCustomerIAE = (customerId: string): IAEEntry[] => {
  const seed = hashString(customerId);
  const count = Math.floor(seededRandom(seed) * 2) + 1; // 1-2 IAE activities
  const shuffled = [...IAE_DATA].sort((_, __) => seededRandom(seed + _.code.charCodeAt(0)) - 0.5);
  return shuffled.slice(0, count);
};

interface Obligation {
  id: string;
  modelo: string;
  name: string;
  nameEs: string;
  period: string;
  periodEs: string;
  dueDate: Date;
  status: 'pending' | 'filed' | 'overdue';
  category: 'quarterly' | 'annual';
  iaeCode?: string;
}

const getQ1Obligations = (iaeEntries: IAEEntry[]): Obligation[] => {
  const obligations: Obligation[] = [];
  const hasIVA = iaeEntries.some(e => e.ivaApplicable.startsWith('Sí'));
  const hasIRPFWithholding = iaeEntries.some(e => e.irpfWithholdingB2B);
  const hasForm130 = iaeEntries.some(e => e.form130Quarterly === 'Obligatorio');
  const hasArrendamiento = iaeEntries.some(e => e.code === '861' && e.section === 1);

  // === QUARTERLY Q1 2026 (due April 20, 2026) ===
  if (hasIVA) {
    obligations.push({
      id: 'mod303',
      modelo: '303',
      name: 'Quarterly VAT Return — Q1 2026',
      nameEs: 'Autoliquidación IVA Trimestral — T1 2026',
      period: 'Jan 1 – Mar 31, 2026',
      periodEs: '1 Ene – 31 Mar 2026',
      dueDate: new Date('2026-04-20'),
      status: 'pending',
      category: 'quarterly',
    });
  }

  if (hasForm130) {
    obligations.push({
      id: 'mod130',
      modelo: '130',
      name: 'Fractional IRPF Payment — Q1 2026',
      nameEs: 'Pago Fraccionado IRPF — T1 2026',
      period: 'Jan 1 – Mar 31, 2026',
      periodEs: '1 Ene – 31 Mar 2026',
      dueDate: new Date('2026-04-20'),
      status: 'pending',
      category: 'quarterly',
    });
  }

  // Modelo 111 — IRPF retenciones sobre nóminas (all companies with employees)
  obligations.push({
    id: 'mod111',
    modelo: '111',
    name: 'IRPF Withholdings on Payroll — Q1 2026',
    nameEs: 'Retenciones e Ingresos a Cuenta (Nóminas) — T1 2026',
    period: 'Jan 1 – Mar 31, 2026',
    periodEs: '1 Ene – 31 Mar 2026',
    dueDate: new Date('2026-04-20'),
    status: 'pending',
    category: 'quarterly',
  });

  if (hasIRPFWithholding) {
    obligations.push({
      id: 'mod111b2b',
      modelo: '111',
      name: 'IRPF Withholdings on Professional Services — Q1 2026',
      nameEs: 'Retenciones sobre Actividades Profesionales — T1 2026',
      period: 'Jan 1 – Mar 31, 2026',
      periodEs: '1 Ene – 31 Mar 2026',
      dueDate: new Date('2026-04-20'),
      status: 'pending',
      category: 'quarterly',
    });
  }

  if (hasArrendamiento) {
    obligations.push({
      id: 'mod115',
      modelo: '115',
      name: 'Rental Income Withholdings — Q1 2026',
      nameEs: 'Retenciones sobre Arrendamientos — T1 2026',
      period: 'Jan 1 – Mar 31, 2026',
      periodEs: '1 Ene – 31 Mar 2026',
      dueDate: new Date('2026-04-20'),
      status: 'pending',
      category: 'quarterly',
    });
  }

  // === ANNUAL 2025 (already due, filed) ===
  if (hasIVA) {
    obligations.push({
      id: 'mod390',
      modelo: '390',
      name: 'Annual VAT Summary 2025',
      nameEs: 'Resumen Anual IVA 2025',
      period: 'Jan 1 – Dec 31, 2025',
      periodEs: '1 Ene – 31 Dic 2025',
      dueDate: new Date('2026-01-30'),
      status: 'filed',
      category: 'annual',
    });
  }

  obligations.push({
    id: 'mod190',
    modelo: '190',
    name: 'Annual IRPF Withholdings Summary 2025',
    nameEs: 'Resumen Anual Retenciones IRPF 2025',
    period: 'Jan 1 – Dec 31, 2025',
    periodEs: '1 Ene – 31 Dic 2025',
    dueDate: new Date('2026-01-31'),
    status: 'filed',
    category: 'annual',
  });

  obligations.push({
    id: 'mod347',
    modelo: '347',
    name: 'Third-Party Transactions Declaration 2025',
    nameEs: 'Declaración de Operaciones con Terceros 2025',
    period: 'Jan 1 – Dec 31, 2025',
    periodEs: '1 Ene – 31 Dic 2025',
    dueDate: new Date('2026-02-28'),
    status: new Date() > new Date('2026-02-28') ? 'filed' : 'pending',
    category: 'annual',
  });

  if (hasArrendamiento) {
    obligations.push({
      id: 'mod180',
      modelo: '180',
      name: 'Annual Rental Withholdings Summary 2025',
      nameEs: 'Resumen Anual Arrendamientos 2025',
      period: 'Jan 1 – Dec 31, 2025',
      periodEs: '1 Ene – 31 Dic 2025',
      dueDate: new Date('2026-01-31'),
      status: 'filed',
      category: 'annual',
    });
  }

  return obligations;
};

// Use actual PDF files from public directory
const SAMPLE_PDFS = [
  '/samples/annual-accounts-sample.pdf',
  '/samples/ct600-sample.pdf',
  '/samples/supporting-documents-sample.pdf',
  '/samples/tax-computation-sample.pdf',
];

interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

interface Document {
  id: string;
  name: string;
  type: string;
  uploadDate: Date;
  size: string;
  status: 'approved' | 'pending' | 'exception';
  pdfUrl?: string;
  extractedData?: Record<string, any>;
}

const generateContactInfo = (clientName: string): ContactInfo => {
  const spanishCities = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga'];
  const spanishStreets = ['Calle Mayor', 'Avenida de la Constitución', 'Paseo de Gracia', 'Gran Vía', 'Calle Alcalá'];
  
  const city = spanishCities[Math.floor(Math.random() * spanishCities.length)];
  const street = spanishStreets[Math.floor(Math.random() * spanishStreets.length)];
  const number = Math.floor(Math.random() * 200) + 1;
  const postalCode = `${28000 + Math.floor(Math.random() * 10000)}`;
  const phone = `+34 ${Math.floor(Math.random() * 900) + 600} ${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 900) + 100}`;
  const email = `${clientName.toLowerCase().replace(/\s+/g, '.')}@empresa.es`;
  
  return {
    phone,
    email,
    address: `${street}, ${number}`,
    city,
    postalCode,
    country: 'España'
  };
};

interface Employee {
  id: string;
  name: string;
  role: string;
  email: string;
}

const EMPLOYEES: Employee[] = [
  { id: 'emp-1', name: 'Maria Rodriguez', role: 'Senior Tax Specialist', email: 'maria.rodriguez@candosa.com' },
  { id: 'emp-2', name: 'Carlos Mendez', role: 'Document Reviewer', email: 'carlos.mendez@candosa.com' },
  { id: 'emp-3', name: 'Ana Garcia', role: 'Tax Compliance Officer', email: 'ana.garcia@candosa.com' },
  { id: 'emp-4', name: 'Juan Martinez', role: 'Financial Analyst', email: 'juan.martinez@candosa.com' },
  { id: 'emp-5', name: 'Sofia Lopez', role: 'Tax Manager', email: 'sofia.lopez@candosa.com' },
];

const translations = {
  en: {
    backButton: 'Back',
    documentReview: 'Document Review & Triage',
    documents: 'documents',
    approved: 'Approved',
    pendingReview: 'Pending Review',
    exception: 'Exception',
    uploadedDocuments: 'Uploaded Documents',
    reviewEdit: 'Review, edit, and approve customer documents',
    documentPreview: 'Document Preview',
    extractedData: 'Extracted Data',
    editData: 'Edit Data',
    invoiceNumber: 'Invoice Number',
    date: 'Date',
    amount: 'Amount',
    taxAmount: 'Tax Amount',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    documentStatus: 'Document Status',
    approveDocument: 'Approve Document',
    markPending: 'Mark as Pending',
    flagForReview: 'Flag for Review',
    noDocumentSelected: 'No Document Selected',
    clickToPreview: 'Click on a document from the list to preview and edit its data',
    submitForFiling: 'Submit for Filing',
    forwardTo: 'Forward',
    allIssuesResolved: 'All issues must be resolved before submitting',
    selectEmployee: 'Select an employee to forward this case',
    forward: 'Forward',
    close: 'Close',
  },
  es: {
    backButton: 'Volver',
    documentReview: 'Revisión y Clasificación de Documentos',
    documents: 'documentos',
    approved: 'Aprobado',
    pendingReview: 'Revisión Pendiente',
    exception: 'Excepción',
    uploadedDocuments: 'Documentos Cargados',
    reviewEdit: 'Revisar, editar y aprobar documentos del cliente',
    documentPreview: 'Vista Previa del Documento',
    extractedData: 'Datos Extraídos',
    editData: 'Editar Datos',
    invoiceNumber: 'Número de Factura',
    date: 'Fecha',
    amount: 'Monto',
    taxAmount: 'Monto de Impuesto',
    saveChanges: 'Guardar Cambios',
    cancel: 'Cancelar',
    documentStatus: 'Estado del Documento',
    approveDocument: 'Aprobar Documento',
    markPending: 'Marcar como Pendiente',
    flagForReview: 'Marcar para Revisión',
    noDocumentSelected: 'Ningún Documento Seleccionado',
    clickToPreview: 'Haga clic en un documento de la lista para obtener una vista previa y editar sus datos',
    submitForFiling: 'Enviar para Presentación',
    forwardTo: 'Reenviar',
    allIssuesResolved: 'Todos los problemas deben resolverse antes de enviar',
    selectEmployee: 'Seleccione un empleado para reenviar este caso',
    forward: 'Reenviar',
    close: 'Cerrar',
  },
};

const SPANISH_BANKS = ['Banco Santander', 'BBVA', 'CaixaBank', 'Banco Sabadell', 'Bankinter', 'ING España'];
const SPANISH_STREETS = ['Calle Mayor', 'Paseo de Gracia', 'Gran Vía', 'Calle Alcalá', 'Avenida Diagonal', 'Paseo de la Castellana'];
const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const generateMockDocuments = (clientName: string): Document[] => {
  const statuses: ('approved' | 'pending' | 'exception')[] = ['approved', 'pending', 'exception'];
  const month = MONTHS_ES[new Date().getMonth()];
  const year = new Date().getFullYear();
  const cif = `B${Math.floor(Math.random() * 90000000) + 10000000}`;
  const bank = SPANISH_BANKS[Math.floor(Math.random() * SPANISH_BANKS.length)];
  const street = SPANISH_STREETS[Math.floor(Math.random() * SPANISH_STREETS.length)];

  const docTemplates = [
    // Facturas emitidas (sales invoices — the main IVA devengado docs)
    {
      type: 'Factura Emitida',
      name: `Factura_Emitida_${clientName.replace(/\s+/g, '_')}_${Math.floor(Math.random() * 900) + 100}.pdf`,
      extractedData: {
        tipoDocumento: 'Factura Emitida',
        numeroFactura: `${year}/${Math.floor(Math.random() * 900) + 100}`,
        fechaFactura: new Date(Date.now() - Math.random() * 30 * 24 * 3600000).toLocaleDateString('es-ES'),
        fechaVencimiento: new Date(Date.now() + Math.random() * 30 * 24 * 3600000).toLocaleDateString('es-ES'),
        emisor: clientName,
        cifEmisor: cif,
        receptor: `Cliente Ejemplo, S.L.`,
        baseImponible: `€${(Math.floor(Math.random() * 20000) + 2000).toLocaleString('es-ES')}`,
        tipoIVA: '21%',
        cuotaIVA: `€${(Math.floor(Math.random() * 4200) + 420).toLocaleString('es-ES')}`,
        totalFactura: `€${(Math.floor(Math.random() * 24200) + 2420).toLocaleString('es-ES')}`,
        metodoPago: 'Transferencia bancaria',
      }
    },
    // Facturas recibidas (purchase invoices — IVA soportado/deducible)
    {
      type: 'Factura Recibida',
      name: `Factura_Recibida_Proveedor_${Math.floor(Math.random() * 900) + 100}.pdf`,
      extractedData: {
        tipoDocumento: 'Factura Recibida (IVA Deducible)',
        numeroFactura: `PROV-${Math.floor(Math.random() * 9000) + 1000}`,
        fechaFactura: new Date(Date.now() - Math.random() * 30 * 24 * 3600000).toLocaleDateString('es-ES'),
        proveedor: `Proveedor Servicios, S.A.`,
        cifProveedor: `A${Math.floor(Math.random() * 90000000) + 10000000}`,
        receptor: clientName,
        cifReceptor: cif,
        concepto: ['Servicios de consultoría', 'Material de oficina', 'Servicios informáticos', 'Alquiler de equipos'][Math.floor(Math.random() * 4)],
        baseImponible: `€${(Math.floor(Math.random() * 8000) + 500).toLocaleString('es-ES')}`,
        tipoIVA: '21%',
        cuotaIVA: `€${(Math.floor(Math.random() * 1680) + 105).toLocaleString('es-ES')}`,
        totalFactura: `€${(Math.floor(Math.random() * 9680) + 605).toLocaleString('es-ES')}`,
      }
    },
    // Nóminas (payroll — for Modelo 111 IRPF retenciones)
    {
      type: 'Nómina',
      name: `Nomina_${month}_${year}_Empleado_${Math.floor(Math.random() * 50) + 1}.pdf`,
      extractedData: {
        tipoDocumento: 'Nómina',
        periodoLiquidacion: `${month} ${year}`,
        empresa: clientName,
        cifEmpresa: cif,
        empleado: `Empleado ${Math.floor(Math.random() * 50) + 1}`,
        nifEmpleado: `${Math.floor(Math.random() * 90000000) + 10000000}X`,
        salarioBruto: `€${(Math.floor(Math.random() * 3000) + 1500).toLocaleString('es-ES')}`,
        retencionIRPF: `${Math.floor(Math.random() * 15) + 10}%`,
        cuotaSSEmpleado: `€${(Math.floor(Math.random() * 200) + 100).toLocaleString('es-ES')}`,
        cuotaSSEmpresa: `€${(Math.floor(Math.random() * 500) + 300).toLocaleString('es-ES')}`,
        salarioNeto: `€${(Math.floor(Math.random() * 2500) + 1200).toLocaleString('es-ES')}`,
        formaPago: 'Transferencia bancaria',
      }
    },
    // Extracto bancario (bank statement — cross-reference for all transactions)
    {
      type: 'Extracto Bancario',
      name: `Extracto_${bank.replace(/\s+/g, '_')}_${month}_${year}.pdf`,
      extractedData: {
        tipoDocumento: 'Extracto Bancario',
        titular: clientName,
        iban: `ES${Math.floor(Math.random() * 9000000000000000) + 1000000000000000}`,
        entidadBancaria: bank,
        periodoCuenta: `${month} ${year}`,
        saldoInicial: `€${(Math.floor(Math.random() * 80000) + 10000).toLocaleString('es-ES')}`,
        totalAbonos: `€${(Math.floor(Math.random() * 150000) + 20000).toLocaleString('es-ES')}`,
        totalCargos: `€${(Math.floor(Math.random() * 130000) + 18000).toLocaleString('es-ES')}`,
        saldoFinal: `€${(Math.floor(Math.random() * 100000) + 12000).toLocaleString('es-ES')}`,
        numeroMovimientos: Math.floor(Math.random() * 80) + 15,
      }
    },
    // Gasto / justificante (expense receipt — deductible business expenses)
    {
      type: 'Justificante de Gasto',
      name: `Gasto_${Math.floor(Math.random() * 900) + 100}_${month}_${year}.pdf`,
      extractedData: {
        tipoDocumento: 'Justificante de Gasto Deducible',
        numeroTicket: `T-${Math.floor(Math.random() * 90000) + 10000}`,
        fecha: new Date(Date.now() - Math.random() * 30 * 24 * 3600000).toLocaleDateString('es-ES'),
        establecimiento: ['Restaurante El Corte', 'Parking Ciudad', 'Papelería Central', 'Agencia de Viajes', 'Gasolinera Repsol'][Math.floor(Math.random() * 5)],
        concepto: ['Dietas y representación', 'Transporte', 'Material de oficina', 'Desplazamiento', 'Combustible'][Math.floor(Math.random() * 5)],
        importe: `€${(Math.floor(Math.random() * 300) + 20).toLocaleString('es-ES')}`,
        ivaIncluido: '21%',
        metodoPago: ['Tarjeta empresa', 'Efectivo', 'Transferencia'][Math.floor(Math.random() * 3)],
        domicilio: `${street}, ${Math.floor(Math.random() * 200) + 1}, Madrid`,
      }
    },
  ];

  // Build a realistic monthly document set:
  // Multiple facturas emitidas + recibidas, one extracto, a few nóminas, a few gastos
  const selectedDocs = [
    ...Array(Math.floor(Math.random() * 3) + 2).fill(null).map(() => docTemplates[0]), // 2-4 facturas emitidas
    ...Array(Math.floor(Math.random() * 3) + 2).fill(null).map(() => docTemplates[1]), // 2-4 facturas recibidas
    ...Array(Math.floor(Math.random() * 2) + 1).fill(null).map(() => docTemplates[2]), // 1-2 nóminas
    docTemplates[3],                                                                      // 1 extracto bancario
    ...Array(Math.floor(Math.random() * 3) + 1).fill(null).map(() => docTemplates[4]), // 1-3 gastos
  ];

  return selectedDocs.map((template, i) => ({
    id: `doc-${i}`,
    name: template.name,
    type: template.type,
    uploadDate: new Date(Date.now() - Math.random() * 30 * 24 * 3600000),
    size: `${Math.floor(Math.random() * 500) + 80} KB`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    pdfUrl: SAMPLE_PDFS[i % SAMPLE_PDFS.length],
    extractedData: template.extractedData,
  })).sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime());
};

export const CustomerDetail: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { customerId } = useParams<{ customerId: string }>();
  
  // Mock customer data - in real app, fetch from API
  // Use same names as Dashboard for consistency
  const getCustomerName = (id: string | undefined): string => {
    if (!id) return 'Unknown Client';
    
    const names = [
      'Acme Corp', 'TechStart Ltd', 'Global Finance', 'Metro Solutions', 'Prime Industries',
      'Vista Enterprises', 'Apex Trading', 'Summit Group', 'Nexus Systems', 'Horizon Partners',
      'Eclipse Holdings', 'Phoenix Enterprises', 'Quantum Systems', 'Stellar Corp', 'Nova Industries',
      'Zenith Group', 'Atlas Partners', 'Meridian Ltd', 'Orion Finance', 'Titan Solutions'
    ];
    
    const clientNum = parseInt(id.replace('client-', '')) - 1;
    return names[clientNum % names.length];
  };
  
  const customerName = getCustomerName(customerId);
  const [documents, setDocuments] = useState<Document[]>(generateMockDocuments(customerName));
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [editingDoc, setEditingDoc] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, any>>({});
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [isForwardModalOpen, setIsForwardModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'original' | 'data'>('data');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestType, setRequestType] = useState<'clarification' | 'new_document'>('clarification');
  const [requestDocId, setRequestDocId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<'documents' | 'obligations'>('documents');
  const [selectedObligation, setSelectedObligation] = useState<Obligation | null>(null);

  const iaeActivities = useMemo(() => getCustomerIAE(customerId ?? 'client-1'), [customerId]);
  const obligations = useMemo(() => getQ1Obligations(iaeActivities), [iaeActivities]);
  const [requestMethod, setRequestMethod] = useState<'email' | 'whatsapp'>('whatsapp');
  const [requestMessage, setRequestMessage] = useState('');
  const contactInfo = useMemo(() => generateContactInfo(customerName), [customerName]);

  const t = translations[language];

  const handleStatusChange = (docId: string, newStatus: 'approved' | 'pending' | 'exception') => {
    setDocuments(docs => docs.map(doc => 
      doc.id === docId ? { ...doc, status: newStatus } : doc
    ));
  };

  const handleStartEdit = (doc: Document) => {
    setEditingDoc(doc.id);
    setEditValues(doc.extractedData || {});
  };

  const handleSaveEdit = (docId: string) => {
    setDocuments(docs => docs.map(doc => 
      doc.id === docId ? { ...doc, extractedData: editValues } : doc
    ));
    setEditingDoc(null);
    setEditValues({});
  };

  const handleCancelEdit = () => {
    setEditingDoc(null);
    setEditValues({});
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const approvedCount = documents.filter(d => d.status === 'approved').length;
  const pendingCount = documents.filter(d => d.status === 'pending').length;
  const exceptionCount = documents.filter(d => d.status === 'exception').length;
  
  // Check if all documents are approved (no pending or exceptions)
  const allIssuesResolved = pendingCount === 0 && exceptionCount === 0;

  const handleSubmit = () => {
    if (allIssuesResolved) {
      alert(`${language === 'es' ? 'Documentos enviados para presentación exitosamente' : 'Documents submitted for filing successfully'}!`);
      navigate('/dashboard');
    }
  };

  const handleForward = () => {
    if (selectedEmployee) {
      const employee = EMPLOYEES.find(e => e.id === selectedEmployee);
      alert(`${language === 'es' ? 'Caso reenviado a' : 'Case forwarded to'} ${employee?.name}`);
      setIsForwardModalOpen(false);
      navigate('/dashboard');
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-white dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8" />
              </button>
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-xl font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Dashboard
                </button>
                <span className="text-xl text-gray-400 dark:text-gray-600">/</span>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Client Details</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button
                onClick={() => navigate('/dashboard')}
                className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title={language === 'es' ? 'Notificaciones' : 'Notifications'}
              >
                <Bell size={20} className="text-gray-600 dark:text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              {/* Inbox */}
              <button
                onClick={() => navigate('/messages')}
                className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title={language === 'es' ? 'Mensajes' : 'Messages'}
              >
                <Inbox size={20} className="text-gray-600 dark:text-gray-400" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  3
                </span>
              </button>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Language Toggle */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'en'
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    language === 'es'
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  ES
                </button>
              </div>

              {/* User Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                >
                  <div className="text-right hidden sm:block">
                    <div className="text-sm font-medium text-gray-900">{customerName}</div>
                    <div className="text-xs text-gray-600">200 customers</div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-candosa-orange flex items-center justify-center text-white font-semibold text-sm">
                    {customerName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <ChevronDown size={16} className="text-gray-600" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
                    <div className="px-4 py-3 border-b border-gray-200">
                      <div className="text-sm font-medium text-gray-900">{customerName}</div>
                      <div className="text-xs text-gray-600 mt-1">{contactInfo.email}</div>
                    </div>
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <User size={16} />
                      Profile
                    </button>
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        navigate('/dashboard');
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <ArrowLeft size={16} />
                      Back to Dashboard
                    </button>
                    <div className="border-t border-gray-200 my-2"></div>
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        navigate('/');
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Customer Info Card - Sticky Container */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
              {/* Left Container: Customer Info */}
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {/* Profile Picture */}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-candosa-orange/50 to-candosa-orange flex items-center justify-center text-white font-bold text-lg shadow-lg">
                    {customerName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                </div>

                {/* Customer Name & Contact Info */}
                <div className="flex-shrink-0">
                  <h1 className="text-base font-semibold text-gray-900 dark:text-white">{customerName}</h1>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{t.documentReview}</p>
                  <div className="flex flex-col gap-0.5 mt-1">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      <Phone size={10} className="inline mr-1" />
                      {contactInfo.phone}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      <Mail size={10} className="inline mr-1" />
                      {contactInfo.email}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      <MapPin size={10} className="inline mr-1" />
                      {contactInfo.address}, {contactInfo.postalCode} {contactInfo.city}
                    </p>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="hidden lg:block h-10 w-px bg-gray-300 dark:bg-gray-600"></div>

              {/* Right Container: Actions & Status */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4 flex-shrink-0">
                {/* Document Summary Counts */}
                <div className="flex items-center gap-5">
                  <div className="flex flex-col items-center">
                    <span className="text-xl font-bold text-emerald-600 dark:text-emerald-500 leading-none">{approvedCount}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{language === 'es' ? 'Aprobados' : 'Approved'}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-xl font-bold text-amber-600 dark:text-amber-500 leading-none">{pendingCount}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{language === 'es' ? 'Pendientes' : 'Pending'}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-xl font-bold text-red-600 dark:text-red-500 leading-none">{exceptionCount}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{language === 'es' ? 'Excepciones' : 'Exceptions'}</span>
                  </div>
                </div>

                {/* Divider */}
                <div className="hidden lg:block h-10 w-px bg-gray-300 dark:bg-gray-600"></div>

                {/* Contact Action Buttons */}
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${contactInfo.phone}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 hover:bg-candosa-orange/5 dark:hover:bg-candosa-orange/20/30 border border-gray-300 dark:border-gray-600 hover:border-candosa-orange/40 dark:hover:border-candosa-orange/50 rounded-md text-xs font-medium text-gray-700 dark:text-gray-300 hover:text-candosa-orange dark:hover:text-candosa-orange/80 transition-all shadow-sm whitespace-nowrap"
                  >
                    <Phone size={13} />
                    <span>Call</span>
                  </a>
                  <button
                    onClick={() => {
                      setRequestType('clarification');
                      setRequestDocId(null);
                      setRequestMethod('email');
                      setRequestMessage('');
                      setIsRequestModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 hover:bg-candosa-orange/5 dark:hover:bg-candosa-orange/20/30 border border-gray-300 dark:border-gray-600 hover:border-candosa-orange/40 dark:hover:border-candosa-orange/50 rounded-md text-xs font-medium text-gray-700 dark:text-gray-300 hover:text-candosa-orange dark:hover:text-candosa-orange/80 transition-all shadow-sm whitespace-nowrap"
                  >
                    <Mail size={13} />
                    <span>Email</span>
                  </button>
                  <button
                    onClick={() => {
                      setRequestType('clarification');
                      setRequestDocId(null);
                      setRequestMethod('whatsapp');
                      setRequestMessage('');
                      setIsRequestModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 hover:bg-candosa-orange/5 dark:hover:bg-candosa-orange/20/30 border border-gray-300 dark:border-gray-600 hover:border-candosa-orange/40 dark:hover:border-candosa-orange/50 rounded-md text-xs font-medium text-gray-700 dark:text-gray-300 hover:text-candosa-orange dark:hover:text-candosa-orange/80 transition-all shadow-sm whitespace-nowrap"
                  >
                    <MessageSquare size={13} />
                    <span>Text</span>
                  </button>
                </div>

                {/* Divider */}
                <div className="hidden lg:block h-10 w-px bg-gray-300 dark:bg-gray-600"></div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsForwardModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 rounded-md text-xs font-medium text-blue-700 hover:text-blue-800 transition-all shadow-sm whitespace-nowrap"
                  >
                    <UserPlus size={13} />
                    <span>{t.forwardTo}</span>
                  </button>

                  <button
                    onClick={handleSubmit}
                    disabled={!allIssuesResolved}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all shadow-sm whitespace-nowrap ${
                      allIssuesResolved
                        ? 'bg-candosa-orange hover:bg-candosa-orange/90 border border-candosa-orange hover:border-candosa-orange text-white'
                        : 'bg-gray-100 border border-gray-300 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Send size={13} />
                    <span>{t.submitForFiling}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden max-w-[1920px] mx-auto px-6 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6 h-full">
          {/* Documents / Obligations Panel */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm flex flex-col overflow-hidden">

            {/* Tab switcher */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
              <button
                onClick={() => setLeftTab('documents')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  leftTab === 'documents'
                    ? 'text-gray-900 dark:text-white border-b-2 border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <FileText size={15} />
                {language === 'en' ? 'Documents' : 'Documentos'}
              </button>
              <button
                onClick={() => setLeftTab('obligations')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  leftTab === 'obligations'
                    ? 'text-gray-900 dark:text-white border-b-2 border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <ClipboardList size={15} />
                {language === 'en' ? 'Obligations' : 'Obligaciones'}
                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-semibold ${
                  leftTab === 'obligations' ? 'bg-candosa-orange text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}>
                  {obligations.filter(o => o.status === 'pending').length}
                </span>
              </button>
            </div>


            {/* OBLIGATIONS TAB */}
            {leftTab === 'obligations' && (
              <div className="flex flex-col overflow-hidden flex-1">
                {/* IAE Activities */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    {language === 'en' ? 'Registered IAE Activities' : 'Actividades IAE Registradas'}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {iaeActivities.map((iae, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-xs font-mono font-semibold px-1.5 py-0.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded border border-primary-100 dark:border-primary-800 flex-shrink-0">
                          {iae.section}.{iae.code}
                        </span>
                        <span className="text-xs text-gray-700 dark:text-gray-300 leading-tight">{iae.description}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quarterly obligations */}
                <div className="overflow-y-auto flex-1 p-4 flex flex-col gap-4">
                  {(['quarterly', 'annual'] as const).map(category => {
                    const group = obligations.filter(o => o.category === category);
                    if (!group.length) return null;
                    return (
                      <div key={category}>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                          {category === 'quarterly'
                            ? (language === 'en' ? 'Q1 2026 — Due Apr 20' : 'T1 2026 — Vence 20 Abr')
                            : (language === 'en' ? 'Annual 2025' : 'Anual 2025')}
                        </p>
                        <div className="flex flex-col gap-2">
                          {group.map(ob => (
                            <div
                              key={ob.id}
                              onClick={() => setSelectedObligation(ob)}
                              className={`rounded-lg border p-3 cursor-pointer transition-all ${
                                selectedObligation?.id === ob.id
                                  ? 'border-candosa-orange bg-candosa-orange/5 dark:bg-candosa-orange/10 shadow-sm'
                                  : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 hover:border-gray-300 dark:hover:border-gray-600'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-bold text-gray-900 dark:text-white font-mono">
                                    M-{ob.modelo}
                                  </span>
                                  {ob.status === 'filed' && (
                                    <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-1.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                                      <CheckCircle2 size={11} />
                                      {language === 'en' ? 'Filed' : 'Presentado'}
                                    </span>
                                  )}
                                  {ob.status === 'pending' && (
                                    <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-1.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                                      <Clock size={11} />
                                      {language === 'en' ? 'Pending' : 'Pendiente'}
                                    </span>
                                  )}
                                  {ob.status === 'overdue' && (
                                    <span className="flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-1.5 py-0.5 rounded-full border border-red-200 dark:border-red-800">
                                      <AlertTriangle size={11} />
                                      {language === 'en' ? 'Overdue' : 'Vencido'}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
                                  <Calendar size={11} />
                                  {ob.dueDate.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </div>
                              </div>
                              <p className="text-xs text-gray-700 dark:text-gray-300 mt-1.5 leading-snug">
                                {language === 'en' ? ob.name : ob.nameEs}
                              </p>
                              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                {language === 'en' ? ob.period : ob.periodEs}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          {leftTab === 'documents' && <>
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t.uploadedDocuments}</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{t.reviewEdit}</p>
            {!allIssuesResolved && (
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-lg flex items-start gap-2">
                <AlertCircle size={16} className="text-amber-600 dark:text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700 dark:text-amber-300">{t.allIssuesResolved}</p>
              </div>
            )}
          </div>
          <div className="p-4 grid grid-cols-1 gap-2 overflow-y-auto flex-1">
            {documents.map((doc) => (
              <div
                key={doc.id}
                onClick={() => setSelectedDocument(doc)}
                className={`rounded-xl border transition-all cursor-pointer ${
                  selectedDocument?.id === doc.id
                    ? 'bg-candosa-orange/5 dark:bg-candosa-orange/20/30 border-candosa-orange/50 dark:border-candosa-orange shadow-md shadow-candosa-orange/10 dark:shadow-candosa-orange/20'
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm'
                }`}
              >
                {/* Card Header */}
                <div className="px-4 pt-3 pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">{doc.name}</h3>
                        {doc.status === 'approved' && <span className="text-xs text-success-600 dark:text-success-500 font-medium">✓ Approved</span>}
                        {doc.status === 'exception' && <span className="text-xs text-error-600 dark:text-error-500 font-medium">⚠ Exception</span>}
                        {doc.status === 'pending' && <span className="text-xs text-warning-600 dark:text-warning-500 font-medium">⏱ Pending</span>}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>{doc.type}</span>
                        <span>•</span>
                        <span>{doc.size}</span>
                        <span>•</span>
                        <span>{formatDate(doc.uploadDate)}</span>
                      </div>
                    </div>

                    {/* Overflow Menu */}
                    <div className="relative flex-shrink-0">
                      <Button
                        variant="secondary"
                        size="sm"
                        onPress={() => setOpenMenuId(openMenuId === doc.id ? null : doc.id)}
                      >
                        <MoreVertical size={16} />
                      </Button>
                      
                      {/* Dropdown Menu */}
                      {openMenuId === doc.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setOpenMenuId(null)}
                          />
                          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-20">
                            {doc.extractedData && (
                              <>
                                <button
                                  onClick={() => {
                                    handleStartEdit(doc);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                                >
                                  <Edit2 size={14} />
                                  Edit Data
                                </button>
                                <div className="border-t border-gray-200 dark:border-gray-700 my-1" />
                              </>
                            )}
                            <button
                              onClick={() => {
                                window.open(doc.pdfUrl, '_blank');
                                setOpenMenuId(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                            >
                              <Eye size={14} />
                              View PDF
                            </button>
                            <div className="border-t border-gray-200 dark:border-gray-700 my-1" />
                            <button
                              onClick={() => {
                                handleStatusChange(doc.id, 'approved');
                                setOpenMenuId(null);
                              }}
                              disabled={doc.status === 'approved'}
                              className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 ${
                                doc.status === 'approved'
                                  ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                  : 'text-success-600 dark:text-success-500 hover:bg-success-50 dark:hover:bg-success-900/30'
                              }`}
                            >
                              <Check size={14} />
                              {doc.status === 'approved' ? 'Approved' : 'Approve'}
                            </button>
                            <button
                              onClick={() => {
                                handleStatusChange(doc.id, 'pending');
                                setOpenMenuId(null);
                              }}
                              disabled={doc.status === 'pending'}
                              className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 ${
                                doc.status === 'pending'
                                  ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                  : 'text-warning-600 dark:text-warning-500 hover:bg-warning-50 dark:hover:bg-warning-900/30'
                              }`}
                            >
                              <AlertCircle size={14} />
                              {doc.status === 'pending' ? 'Pending' : 'Mark Pending'}
                            </button>
                            <button
                              onClick={() => {
                                handleStatusChange(doc.id, 'exception');
                                setOpenMenuId(null);
                              }}
                              disabled={doc.status === 'exception'}
                              className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 ${
                                doc.status === 'exception'
                                  ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                  : 'text-error-600 dark:text-error-500 hover:bg-error-50 dark:hover:bg-error-900/30'
                              }`}
                            >
                              <Flag size={14} />
                              {doc.status === 'exception' ? 'Exception' : 'Mark Exception'}
                            </button>

                            <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                            {/* Request Clarification — WhatsApp */}
                            <button
                              onClick={() => {
                                setRequestType('clarification');
                                setRequestDocId(doc.id);
                                setRequestMethod('whatsapp');
                                setRequestMessage(language === 'es'
                                  ? `Hola, necesitamos aclaración sobre tu ${doc.name}. Por favor, comparte más información sobre este documento.`
                                  : `Hi, we need clarification regarding your ${doc.name}. Please provide more information about this document.`);
                                setIsRequestModalOpen(true);
                                setOpenMenuId(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm flex items-center gap-2 text-[#128C7E] hover:bg-[#25D366]/10 dark:hover:bg-[#25D366]/10"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                              </svg>
                              {language === 'es' ? 'Aclaración por WhatsApp' : 'Clarification via WhatsApp'}
                            </button>

                            {/* Request Clarification — modal (email/compose) */}
                            <button
                              onClick={() => {
                                setRequestType('clarification');
                                setRequestDocId(doc.id);
                                setRequestMethod('email');
                                setRequestMessage(language === 'es'
                                  ? `Hola, necesitamos aclaración sobre tu ${doc.name}. Por favor, comparte más información sobre este documento.`
                                  : `Hi, we need clarification regarding your ${doc.name}. Please provide more information about this document.`);
                                setOpenMenuId(null);
                                setIsRequestModalOpen(true);
                              }}
                              className="w-full px-4 py-2 text-left text-sm flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                            >
                              <MessageSquare size={14} />
                              {language === 'es' ? 'Solicitar Aclaración' : 'Request Clarification'}
                            </button>

                            <button
                              onClick={() => {
                                setRequestType('new_document');
                                setRequestDocId(doc.id);
                                setRequestMethod('whatsapp');
                                setRequestMessage(language === 'es'
                                  ? `Hola, necesitamos que subas una versión nueva o corregida de ${doc.name}. Por favor, accede a tu portal para subir el documento.`
                                  : `Hi, we need you to upload a new/corrected version of ${doc.name}. Please visit your portal to upload the document.`);
                                setOpenMenuId(null);
                                setIsRequestModalOpen(true);
                              }}
                              className="w-full px-4 py-2 text-left text-sm flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                            >
                              <Upload size={14} />
                              {language === 'es' ? 'Solicitar Nuevo Documento' : 'Request New Document'}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Extracted Data */}
                {doc.extractedData && (
                  <div className="px-4 pb-3">
                    {editingDoc === doc.id ? (
                      <>
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          <div>
                            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Invoice #</label>
                            <input
                              type="text"
                              value={editValues.invoiceNumber || ''}
                              onChange={(e) => setEditValues({ ...editValues, invoiceNumber: e.target.value })}
                              className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded text-xs focus:outline-none focus:ring-2 focus:ring-candosa-orange"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Date</label>
                            <input
                              type="text"
                              value={editValues.date || ''}
                              onChange={(e) => setEditValues({ ...editValues, date: e.target.value })}
                              className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded text-xs focus:outline-none focus:ring-2 focus:ring-candosa-orange"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Amount</label>
                            <input
                              type="number"
                              value={editValues.amount || ''}
                              onChange={(e) => setEditValues({ ...editValues, amount: parseFloat(e.target.value) })}
                              className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded text-xs focus:outline-none focus:ring-2 focus:ring-candosa-orange"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Tax Amount</label>
                            <input
                              type="number"
                              value={editValues.taxAmount || ''}
                              onChange={(e) => setEditValues({ ...editValues, taxAmount: parseFloat(e.target.value) })}
                              className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded text-xs focus:outline-none focus:ring-2 focus:ring-candosa-orange"
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                          <Button variant="secondary" size="sm" onPress={handleCancelEdit}>
                            <X size={14} />
                            <span className="ml-1">Cancel</span>
                          </Button>
                          <Button variant="primary" size="sm" onPress={() => handleSaveEdit(doc.id)}>
                            <Check size={14} />
                            <span className="ml-1">Save</span>
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                        <span><span className="text-gray-400 dark:text-gray-500">Inv</span> {doc.extractedData.invoiceNumber || '—'}</span>
                        <span><span className="text-gray-400 dark:text-gray-500">Date</span> {doc.extractedData.date || '—'}</span>
                        <span><span className="text-gray-400 dark:text-gray-500">Amt</span> {doc.extractedData.amount ? formatCurrency(doc.extractedData.amount) : '—'}</span>
                        <span><span className="text-gray-400 dark:text-gray-500">Tax</span> {doc.extractedData.taxAmount ? formatCurrency(doc.extractedData.taxAmount) : '—'}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          </>}
        </div>

        {/* Right Panel — Tax Form Viewer or Document Preview */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm flex flex-col overflow-hidden">

          {/* Tax form view when an obligation is selected */}
          {leftTab === 'obligations' && selectedObligation ? (
            <TaxFormViewer
              modelo={selectedObligation.modelo}
              obligationId={selectedObligation.id}
              name={selectedObligation.name}
              nameEs={selectedObligation.nameEs}
              period={selectedObligation.period}
              periodEs={selectedObligation.periodEs}
              dueDate={selectedObligation.dueDate}
              status={selectedObligation.status}
              customerName={customerName}
              language={language}
            />
          ) : leftTab === 'obligations' ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400 dark:text-gray-500">
              <ClipboardList size={40} className="opacity-30" />
              <p className="text-sm font-medium">{language === 'en' ? 'Select an obligation to view the form' : 'Selecciona una obligación para ver el formulario'}</p>
            </div>
          ) : selectedDocument ? (
            <div className="flex flex-col h-full overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t.documentPreview}</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedDocument.name}</p>
                
                {/* Tab Navigation */}
                <div className="flex gap-6 mt-4 border-b border-gray-200">
                  <button
                    onClick={() => setActiveTab('data')}
                    className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 ${
                      activeTab === 'data'
                        ? 'border-candosa-orange text-candosa-orange'
                        : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                    }`}
                  >
                    {language === 'es' ? 'Datos Extraídos' : 'Extracted Data'}
                  </button>
                  <button
                    onClick={() => setActiveTab('original')}
                    className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 ${
                      activeTab === 'original'
                        ? 'border-candosa-orange text-candosa-orange'
                        : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                    }`}
                  >
                    {language === 'es' ? 'Documento Original' : 'Original Document'}
                  </button>
                </div>
              </div>

              {/* Tab Content */}
              <div className="overflow-y-auto flex-1">
              {activeTab === 'original' ? (
                /* PDF Preview */
                <div className="p-6 border-b border-gray-200">
                  {selectedDocument.pdfUrl ? (
                    <iframe
                      src={selectedDocument.pdfUrl}
                      className="w-full aspect-[8.5/11] border border-gray-300 dark:border-gray-600 rounded-lg"
                      title={selectedDocument.name}
                    />
                  ) : (
                    <div className="aspect-[8.5/11] bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                      <div className="text-center">
                        <FileText size={48} className="text-gray-400 mx-auto mb-3" />
                        <p className="text-sm text-gray-600">PDF Preview</p>
                        <p className="text-xs text-gray-500 mt-1">{selectedDocument.name}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Extracted Data Editor */
                selectedDocument.extractedData && (
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">{t.extractedData}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {language === 'es' ? 'Haga clic en cualquier valor para editar' : 'Hover over any value to edit'}
                        </p>
                      </div>
                      {editingDoc !== selectedDocument.id && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onPress={() => handleStartEdit(selectedDocument)}
                        >
                          <Edit2 size={16} className="mr-2" />
                          {t.editData}
                        </Button>
                      )}
                    </div>

                  <div className="bg-gradient-to-br from-candosa-orange/5 to-blue-50 rounded-lg p-6 border border-candosa-orange/20">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 bg-candosa-orange rounded-lg flex items-center justify-center">
                        <FileText size={16} className="text-white" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">{t.extractedData}</h3>
                        <p className="text-xs text-gray-600">
                          {editingDoc === selectedDocument.id 
                            ? (language === 'es' ? 'Editando valores' : 'Editing values')
                            : (language === 'es' ? 'Haga clic en cualquier valor para editar' : 'Click any value to edit')}
                        </p>
                      </div>
                    </div>

                    <dl className="space-y-3">
                      {Object.entries(selectedDocument.extractedData).map(([key, value]) => {
                        const isEditing = editingDoc === selectedDocument.id;
                        const displayKey = key.replace(/([A-Z])/g, ' $1').trim();
                        const capitalizedKey = displayKey.charAt(0).toUpperCase() + displayKey.slice(1);
                        
                        // Format value for display
                        let displayValue = value;
                        if (typeof value === 'number' && (key.toLowerCase().includes('amount') || key.toLowerCase().includes('balance') || key.toLowerCase().includes('income') || key.toLowerCase().includes('value'))) {
                          displayValue = formatCurrency(value);
                        }
                        
                        return (
                          <div key={key} className="flex items-start justify-between py-2 border-b border-candosa-orange/20 last:border-0">
                            <dt className="text-sm font-medium text-gray-700 capitalize">{capitalizedKey}</dt>
                            <dd className="text-sm text-gray-900 font-semibold text-right flex-1 ml-4">
                              {isEditing ? (
                                <input
                                  type={typeof value === 'number' ? 'number' : 'text'}
                                  value={editValues[key] ?? value}
                                  onChange={(e) => {
                                    const newValue = typeof value === 'number' 
                                      ? parseFloat(e.target.value) || 0
                                      : e.target.value;
                                    setEditValues({ ...editValues, [key]: newValue });
                                  }}
                                  className="w-full px-3 py-1.5 text-sm border border-candosa-orange/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-candosa-orange bg-white"
                                />
                              ) : (
                                <button
                                  onClick={() => handleStartEdit(selectedDocument)}
                                  className="w-full text-right hover:bg-white hover:px-3 hover:py-1.5 hover:rounded-lg hover:border hover:border-candosa-orange/30 transition-all cursor-text"
                                >
                                  {displayValue}
                                </button>
                              )}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>

                    {editingDoc === selectedDocument.id && (
                      <div className="flex gap-3 pt-4 mt-4 border-t border-candosa-orange/20">
                        <Button
                          variant="primary"
                          onPress={() => handleSaveEdit(selectedDocument.id)}
                          className="flex-1"
                        >
                          <Check size={16} className="mr-2" />
                          {t.saveChanges}
                        </Button>
                        <Button
                          variant="secondary"
                          onPress={handleCancelEdit}
                          className="flex-1"
                        >
                          <X size={16} className="mr-2" />
                          {t.cancel}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Status Actions */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="text-sm font-medium text-gray-700 mb-3">{t.documentStatus}</div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleStatusChange(selectedDocument.id, 'approved')}
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                          selectedDocument.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                        }`}
                      >
                        ✓ {t.approveDocument}
                      </button>
                      <button
                        onClick={() => handleStatusChange(selectedDocument.id, 'pending')}
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                          selectedDocument.status === 'pending'
                            ? 'bg-amber-100 text-amber-700 border-2 border-amber-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                        }`}
                      >
                        ⏱ {t.markPending}
                      </button>
                      <button
                        onClick={() => handleStatusChange(selectedDocument.id, 'exception')}
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                          selectedDocument.status === 'exception'
                            ? 'bg-red-100 text-red-700 border-2 border-red-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                        }`}
                      >
                        <AlertCircle size={16} />
                        {t.flagForReview}
                      </button>
                    </div>
                  </div>
                </div>
                )
              )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center">
              <FileText size={64} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{t.noDocumentSelected}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t.clickToPreview}
              </p>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Forward Modal */}
      {isForwardModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{t.forwardTo}</h2>
              <p className="text-sm text-gray-600 mt-1">{t.selectEmployee}</p>
            </div>
            
            <div className="p-6 space-y-2 max-h-96 overflow-y-auto">
              {EMPLOYEES.map((employee) => (
                <button
                  key={employee.id}
                  onClick={() => setSelectedEmployee(employee.id)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedEmployee === employee.id
                      ? 'border-candosa-orange/50 bg-candosa-orange/5'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="font-medium text-gray-900">{employee.name}</div>
                  <div className="text-sm text-gray-600 mt-1">{employee.role}</div>
                  <div className="text-xs text-gray-500 mt-1">{employee.email}</div>
                </button>
              ))}
            </div>
            
            <div className="p-6 border-t border-gray-200 flex gap-3">
              <Button
                variant="secondary"
                onPress={() => {
                  setIsForwardModalOpen(false);
                  setSelectedEmployee(null);
                }}
                className="flex-1"
              >
                {t.close}
              </Button>
              <Button
                variant="primary"
                onPress={handleForward}
                isDisabled={!selectedEmployee}
                className="flex-1"
              >
                <Send size={16} className="mr-2" />
                {t.forward}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Request Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {requestType === 'clarification' 
                    ? (language === 'es' ? 'Solicitar Aclaración' : 'Request Clarification')
                    : (language === 'es' ? 'Solicitar Nuevo Documento' : 'Request New Document')
                  }
                </h3>
                <button
                  onClick={() => {
                    setIsRequestModalOpen(false);
                    setRequestMessage('');
                  }}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <X size={20} className="text-gray-600" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Document Info - only show if document-specific request */}
              {requestDocId && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-600 mb-1">
                    {language === 'es' ? 'Documento:' : 'Document:'}
                  </p>
                  <p className="font-medium text-gray-900">
                    {documents.find(d => d.id === requestDocId)?.name || 'Unknown Document'}
                  </p>
                </div>
              )}

              {/* Contact Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'es' ? 'Método de Contacto' : 'Contact Method'}
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setRequestMethod('email')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                      requestMethod === 'email'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Mail size={18} />
                    {language === 'es' ? 'Correo' : 'Email'}
                  </button>
                  <button
                    onClick={() => setRequestMethod('whatsapp')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                      requestMethod === 'whatsapp'
                        ? 'border-[#25D366] bg-[#25D366]/10 text-[#128C7E]'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {/* WhatsApp icon */}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    WhatsApp
                  </button>
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'es' ? 'Mensaje' : 'Message'}
                </label>
                <textarea
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  placeholder={
                    requestDocId
                      ? (requestType === 'clarification'
                        ? (language === 'es' 
                          ? 'Por favor proporcione más información sobre...'
                          : 'Please provide more information about...')
                        : (language === 'es'
                          ? 'Necesitamos que suba un nuevo documento para...'
                          : 'We need you to upload a new document for...'))
                      : (language === 'es'
                        ? 'Escribe tu mensaje aquí...'
                        : 'Type your message here...')
                  }
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'es' 
                    ? 'El cliente recibirá este mensaje junto con un enlace a su portal.'
                    : 'Customer will receive this message along with a link to their portal.'
                  }
                </p>
              </div>

              {/* Preview */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-900">
                    <p className="font-medium mb-1">
                      {requestMethod === 'email'
                        ? (language === 'es' ? 'Vista previa del correo:' : 'Email preview:')
                        : (language === 'es' ? 'Vista previa de WhatsApp:' : 'WhatsApp preview:')}
                    </p>
                    <p className="text-xs">
                      {language === 'es' ? 'Para:' : 'To:'}{' '}
                      {requestMethod === 'email' ? contactInfo.email : contactInfo.phone}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => { setIsRequestModalOpen(false); setRequestMessage(''); }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {language === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  if (requestMethod === 'whatsapp') {
                    const phone = contactInfo.phone.replace(/\D/g, '');
                    const text = encodeURIComponent(requestMessage);
                    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
                  } else {
                    window.open(`mailto:${contactInfo.email}?body=${encodeURIComponent(requestMessage)}`, '_blank');
                  }
                  setIsRequestModalOpen(false);
                  setRequestMessage('');
                }}
                disabled={!requestMessage.trim()}
                className={`flex-1 px-4 py-2 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 ${
                  requestMethod === 'whatsapp'
                    ? 'bg-[#25D366] hover:bg-[#1ebe5d]'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {requestMethod === 'whatsapp' ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                ) : (
                  <Send size={16} />
                )}
                {requestMethod === 'whatsapp'
                  ? (language === 'es' ? 'Enviar por WhatsApp' : 'Send via WhatsApp')
                  : (language === 'es' ? 'Enviar por email' : 'Send via Email')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

