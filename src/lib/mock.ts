// Mock data for Candosa Spanish tax SaaS

export type Client = {
  id: string;
  name: string;
  nif: string;
  email: string;
  type: 'autonomo' | 'pyme' | 'sl';
  gestor: string;
  status: 'active' | 'pending' | 'churned' | 'onboarding';
  lastActivity: string;
  avatar: string;
  plan: string;
  phone: string;
};

export const clients: Client[] = [
  { id: 'c1', name: 'María García López', nif: '12345678A', email: 'maria@empresagarcia.es', type: 'autonomo', gestor: 'Ana Martínez', status: 'active', lastActivity: '2026-03-15', avatar: 'https://i.pravatar.cc/40?img=1', plan: 'Autónomo €29/mes', phone: '+34 612 345 678' },
  { id: 'c2', name: 'Carlos Ruiz Sánchez', nif: '87654321B', email: 'carlos@ruiztech.es', type: 'pyme', gestor: 'Laura Vidal', status: 'active', lastActivity: '2026-03-14', avatar: 'https://i.pravatar.cc/40?img=2', plan: 'PYME €79/mes', phone: '+34 623 456 789' },
  { id: 'c3', name: 'Innovatech SL', nif: 'B12345678', email: 'admin@innovatech.es', type: 'sl', gestor: 'Ana Martínez', status: 'active', lastActivity: '2026-03-13', avatar: 'https://i.pravatar.cc/40?img=3', plan: 'PYME €79/mes', phone: '+34 634 567 890' },
  { id: 'c4', name: 'Elena Fernández Torres', nif: '11223344C', email: 'elena@fernandez.es', type: 'autonomo', gestor: 'Pedro Gómez', status: 'pending', lastActivity: '2026-03-10', avatar: 'https://i.pravatar.cc/40?img=4', plan: 'Autónomo €29/mes', phone: '+34 645 678 901' },
  { id: 'c5', name: 'Distribuciones Morales SL', nif: 'B98765432', email: 'info@morales.es', type: 'sl', gestor: 'Laura Vidal', status: 'active', lastActivity: '2026-03-12', avatar: 'https://i.pravatar.cc/40?img=5', plan: 'PYME €79/mes', phone: '+34 656 789 012' },
  { id: 'c6', name: 'Javier López Martín', nif: '55667788D', email: 'javier@lopezconsulting.es', type: 'autonomo', gestor: 'Pedro Gómez', status: 'onboarding', lastActivity: '2026-03-08', avatar: 'https://i.pravatar.cc/40?img=6', plan: 'Autónomo €29/mes', phone: '+34 667 890 123' },
  { id: 'c7', name: 'Tech Solutions Barcelona', nif: 'B11223344', email: 'ops@techsolutions.cat', type: 'pyme', gestor: 'Ana Martínez', status: 'active', lastActivity: '2026-03-15', avatar: 'https://i.pravatar.cc/40?img=7', plan: 'PYME €79/mes', phone: '+34 678 901 234' },
  { id: 'c8', name: 'Sofía Navarro Pérez', nif: '99887766E', email: 'sofia@navarro-design.es', type: 'autonomo', gestor: 'Laura Vidal', status: 'churned', lastActivity: '2026-02-20', avatar: 'https://i.pravatar.cc/40?img=8', plan: 'Autónomo €29/mes', phone: '+34 689 012 345' },
];

export type Document = {
  id: string;
  name: string;
  type: 'factura' | 'nomina' | 'contrato' | 'modelo303' | 'modelo130' | 'otro';
  period: string;
  status: 'approved' | 'pending' | 'excluded' | 'missing';
  client: string;
  uploadedAt: string;
  confidence: number;
  size: string;
  pdfUrl?: string;
};

export const documents: Document[] = [
  { id: 'd1', name: 'Factura_cliente_Acme_Q1.pdf', type: 'factura', period: 'Q1 2026', status: 'approved', client: 'María García López', uploadedAt: '2026-03-10', confidence: 94, size: '245 KB', pdfUrl: '/samples/ct600-sample.pdf' },
  { id: 'd2', name: 'Nómina_Febrero_2026.pdf', type: 'nomina', period: 'Feb 2026', status: 'pending', client: 'Carlos Ruiz Sánchez', uploadedAt: '2026-03-12', confidence: 78, size: '182 KB', pdfUrl: '/samples/supporting-documents-sample.pdf' },
  { id: 'd3', name: 'Contrato_servicio_consulting.pdf', type: 'contrato', period: 'Q1 2026', status: 'excluded', client: 'Innovatech SL', uploadedAt: '2026-03-08', confidence: 45, size: '1.2 MB', pdfUrl: '/samples/annual-accounts-sample.pdf' },
  { id: 'd4', name: 'Modelo303_4T2025.pdf', type: 'modelo303', period: 'Q4 2025', status: 'approved', client: 'Tech Solutions Barcelona', uploadedAt: '2026-01-20', confidence: 99, size: '88 KB', pdfUrl: '/samples/tax-computation-sample.pdf' },
  { id: 'd5', name: 'Factura_proveedor_Cloud.pdf', type: 'factura', period: 'Q1 2026', status: 'missing', client: 'Elena Fernández Torres', uploadedAt: '2026-03-14', confidence: 0, size: '—' },
  { id: 'd6', name: 'Modelo130_Q1_2026.pdf', type: 'modelo130', period: 'Q1 2026', status: 'pending', client: 'Javier López Martín', uploadedAt: '2026-03-15', confidence: 62, size: '134 KB', pdfUrl: '/samples/tax-computation-sample.pdf' },
  { id: 'd7', name: 'Factura_Amazon_Marzo_2026.pdf', type: 'factura', period: 'Q1 2026', status: 'pending', client: 'Carlos Ruiz Sánchez', uploadedAt: '2026-03-13', confidence: 54, size: '312 KB', pdfUrl: '/samples/ct600-sample.pdf' },
  { id: 'd8', name: 'Nomina_Enero_TSB.pdf', type: 'nomina', period: 'Ene 2026', status: 'pending', client: 'Tech Solutions Barcelona', uploadedAt: '2026-03-11', confidence: 67, size: '195 KB', pdfUrl: '/samples/supporting-documents-sample.pdf' },
  { id: 'd9', name: 'Factura_Repsol_Feb2026.pdf', type: 'factura', period: 'Feb 2026', status: 'approved', client: 'Javier López Martín', uploadedAt: '2026-03-09', confidence: 91, size: '156 KB', pdfUrl: '/samples/ct600_page1.pdf' },
];

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  status: 'pending' | 'in-progress' | 'done';
  client: string;
  gestor: string;
  dueDate: string;
  type: 'doc-request' | 'review' | 'sign' | 'payment' | 'query';
};

export const tasks: Task[] = [
  { id: 't1', title: 'Revisar Modelo 303 Q1', description: 'El cliente necesita aprobar el borrador del Modelo 303 para Q1 2026 antes del 20 de abril.', priority: 'urgent', status: 'pending', client: 'María García López', gestor: 'Ana Martínez', dueDate: '2026-04-20', type: 'review' },
  { id: 't2', title: 'Factura duplicada detectada', description: 'Se han encontrado dos facturas con el mismo número de referencia. Confirmar cuál es la válida.', priority: 'high', status: 'in-progress', client: 'Carlos Ruiz Sánchez', gestor: 'Laura Vidal', dueDate: '2026-03-18', type: 'query' },
  { id: 't3', title: 'Subir facturas de gastos', description: 'Faltan 4 facturas de gastos deducibles del trimestre Q1 2026.', priority: 'medium', status: 'pending', client: 'Innovatech SL', gestor: 'Ana Martínez', dueDate: '2026-04-10', type: 'doc-request' },
  { id: 't4', title: 'Firmar contrato de servicios', description: 'El contrato anual de servicios de asesoría fiscal debe ser firmado digitalmente.', priority: 'medium', status: 'pending', client: 'Elena Fernández Torres', gestor: 'Pedro Gómez', dueDate: '2026-03-25', type: 'sign' },
  { id: 't5', title: 'Actualizar datos bancarios', description: 'El pago del mes de marzo ha fallado. Se necesita actualizar la tarjeta de crédito.', priority: 'urgent', status: 'pending', client: 'Distribuciones Morales SL', gestor: 'Laura Vidal', dueDate: '2026-03-16', type: 'payment' },
  { id: 't6', title: 'Nóminas pendientes enero', description: 'Falta documentación de nóminas de empleados para el cálculo de retenciones.', priority: 'low', status: 'done', client: 'Tech Solutions Barcelona', gestor: 'Ana Martínez', dueDate: '2026-03-05', type: 'doc-request' },
];

export type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  merchant: string;
  category: string;
  identified: boolean;
};

export const transactions: Transaction[] = [
  { id: 'tx1', date: '2026-03-10', description: 'Cargo Amazon Business Spain', amount: -234.56, merchant: 'Amazon Business', category: 'Material de oficina', identified: false },
  { id: 'tx2', date: '2026-03-08', description: 'Transferencia recibida cliente X', amount: 1800.00, merchant: 'Cliente desconocido', category: 'Ingresos', identified: false },
  { id: 'tx3', date: '2026-03-05', description: 'Stripe pago suscripción', amount: -49.00, merchant: 'Stripe', category: 'Software SaaS', identified: true },
  { id: 'tx4', date: '2026-03-01', description: 'Cargo gasolinera Repsol', amount: -85.20, merchant: 'Repsol', category: 'Transporte', identified: false },
];

export type Grant = {
  id: string;
  title: string;
  source: string;
  date: string;
  relevance: 'alta' | 'media' | 'baja';
  status: 'nueva' | 'revisada' | 'enviada' | 'descartada';
  description: string;
  amount: string;
  deadline: string;
};

export const grants: Grant[] = [
  { id: 'g1', title: 'Bono Digital PYME 2026', source: 'Red.es - Ministerio de Asuntos Económicos', date: '2026-03-12', relevance: 'alta', status: 'nueva', description: 'Ayudas para la digitalización de pequeñas y medianas empresas. Importe entre €2.000 y €12.000 según tamaño de empresa.', amount: 'Hasta €12.000', deadline: '2026-05-31' },
  { id: 'g2', title: 'Kit Digital Autónomos Q2 2026', source: 'SEPE - Ministerio de Trabajo', date: '2026-03-10', relevance: 'alta', status: 'revisada', description: 'Subvención para digitalización de trabajadores autónomos. Incluye soluciones de facturación electrónica.', amount: 'Hasta €2.000', deadline: '2026-04-30' },
  { id: 'g3', title: 'Ayudas I+D Comunidad de Madrid', source: 'Comunidad de Madrid', date: '2026-03-05', relevance: 'media', status: 'nueva', description: 'Subvenciones para proyectos de investigación y desarrollo tecnológico en empresas de la CAM.', amount: 'Hasta €50.000', deadline: '2026-06-15' },
];

export type Gestor = {
  id: string;
  name: string;
  email: string;
  clients: number;
  capacity: number;
  specialties: string[];
  avatar: string;
};

export const gestors: Gestor[] = [
  { id: 'g1', name: 'Ana Martínez García', email: 'ana@candosa.es', clients: 24, capacity: 30, specialties: ['Autónomos', 'PYME', 'IVA'], avatar: 'https://i.pravatar.cc/40?img=9' },
  { id: 'g2', name: 'Laura Vidal Soler', email: 'laura@candosa.es', clients: 18, capacity: 25, specialties: ['SL', 'Holding', 'IS'], avatar: 'https://i.pravatar.cc/40?img=10' },
  { id: 'g3', name: 'Pedro Gómez Ruiz', email: 'pedro@candosa.es', clients: 21, capacity: 25, specialties: ['Autónomos', 'Retenciones', '130'], avatar: 'https://i.pravatar.cc/40?img=11' },
];
