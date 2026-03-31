import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { documents } from '../../lib/mock';
// @ts-ignore
import { FileText, Check, X, Flag, AlertTriangle, ArrowLeft } from 'lucide-react';

type Field = {
  label: string;
  value: string;
  confidence: number;
  key: string;
};

type FieldDef = {
  key: string;
  labelEn: string;
  labelEs: string;
  value: string;
  confidence: number;
};

const fieldsByDocId: Record<string, FieldDef[]> = {
  d2: [
    { key: 'employee', labelEn: 'Employee', labelEs: 'Empleado', value: 'Carlos Ruiz Sánchez', confidence: 97 },
    { key: 'nif', labelEn: 'Employee NIF', labelEs: 'NIF Empleado', value: '87654321B', confidence: 92 },
    { key: 'period', labelEn: 'Pay period', labelEs: 'Período', value: 'Febrero 2026', confidence: 88 },
    { key: 'employer', labelEn: 'Employer', labelEs: 'Empresa', value: 'Ruiz Tech SL', confidence: 85 },
    { key: 'gross', labelEn: 'Gross salary', labelEs: 'Salario bruto', value: '3.200,00 €', confidence: 76 },
    { key: 'irpf', labelEn: 'IRPF retention', labelEs: 'Retención IRPF', value: '17,50%', confidence: 65 },
    { key: 'ss', labelEn: 'Social security', labelEs: 'Seg. Social', value: '210,40 €', confidence: 61 },
    { key: 'net', labelEn: 'Net salary', labelEs: 'Salario neto', value: '2.429,60 €', confidence: 78 },
  ],
  d3: [
    { key: 'party_a', labelEn: 'Party A', labelEs: 'Parte A', value: 'Innovatech SL', confidence: 72 },
    { key: 'party_b', labelEn: 'Party B', labelEs: 'Parte B', value: '[texto ilegible]', confidence: 38 },
    { key: 'nif_a', labelEn: 'NIF Party A', labelEs: 'NIF Parte A', value: 'B12345678', confidence: 69 },
    { key: 'date', labelEn: 'Signing date', labelEs: 'Fecha firma', value: '01/01/2026', confidence: 61 },
    { key: 'amount', labelEn: 'Contract amount', labelEs: 'Importe contrato', value: '15.000,00 €', confidence: 32 },
    { key: 'duration', labelEn: 'Duration', labelEs: 'Duración', value: '12 meses', confidence: 41 },
    { key: 'concept', labelEn: 'Service type', labelEs: 'Tipo de servicio', value: 'Consulting services technology', confidence: 28 },
    { key: 'signature', labelEn: 'Signature', labelEs: 'Firma', value: 'No detectada', confidence: 15 },
  ],
  d6: [
    { key: 'declarant', labelEn: 'Declarant', labelEs: 'Declarante', value: 'Javier López Martín', confidence: 91 },
    { key: 'nif', labelEn: 'NIF', labelEs: 'NIF', value: '55667788D', confidence: 88 },
    { key: 'period', labelEn: 'Period', labelEs: 'Período', value: '1T 2026', confidence: 95 },
    { key: 'income', labelEn: 'Gross income', labelEs: 'Ingresos íntegros', value: '12.450,00 €', confidence: 46 },
    { key: 'deductible', labelEn: 'Deductible expenses', labelEs: 'Gastos deducibles', value: '4.230,00 €', confidence: 39 },
    { key: 'net_income', labelEn: 'Net income', labelEs: 'Rendimiento neto', value: '8.220,00 €', confidence: 52 },
    { key: 'retention', labelEn: 'Retention (20%)', labelEs: 'Retención (20%)', value: '2.055,00 €', confidence: 36 },
    { key: 'previous', labelEn: 'Previously paid', labelEs: 'Pagos anteriores', value: '0,00 €', confidence: 88 },
  ],
  d7: [
    { key: 'supplier', labelEn: 'Supplier', labelEs: 'Proveedor', value: 'Amazon Business Spain', confidence: 62 },
    { key: 'nif', labelEn: 'Supplier NIF', labelEs: 'NIF Proveedor', value: 'B-12345678', confidence: 55 },
    { key: 'number', labelEn: 'Invoice number', labelEs: 'Número de factura', value: 'AMZ-2026-0313-9921', confidence: 88 },
    { key: 'date', labelEn: 'Issue date', labelEs: 'Fecha emisión', value: '13/03/2026', confidence: 71 },
    { key: 'base', labelEn: 'Tax base', labelEs: 'Base imponible', value: '248,10 €', confidence: 41 },
    { key: 'iva', labelEn: 'VAT (21%)', labelEs: 'IVA (21%)', value: '52,10 €', confidence: 38 },
    { key: 'total', labelEn: 'Invoice total', labelEs: 'Total factura', value: '300,20 €', confidence: 49 },
    { key: 'concept', labelEn: 'Concept', labelEs: 'Concepto', value: 'Cloud computing services Q1', confidence: 28 },
  ],
  d8: [
    { key: 'employee', labelEn: 'Employee', labelEs: 'Empleado', value: '[ilegible]', confidence: 42 },
    { key: 'nif', labelEn: 'Employee NIF', labelEs: 'NIF Empleado', value: 'B11223344', confidence: 88 },
    { key: 'period', labelEn: 'Pay period', labelEs: 'Período', value: 'Enero 2026', confidence: 91 },
    { key: 'employer', labelEn: 'Employer', labelEs: 'Empresa', value: 'Tech Solutions Barcelona', confidence: 78 },
    { key: 'gross', labelEn: 'Gross salary', labelEs: 'Salario bruto', value: '2.850,00 €', confidence: 63 },
    { key: 'irpf', labelEn: 'IRPF retention', labelEs: 'Retención IRPF', value: '17,50%', confidence: 59 },
    { key: 'ss', labelEn: 'Social security', labelEs: 'Seg. Social', value: '187,05 €', confidence: 55 },
    { key: 'net', labelEn: 'Net salary', labelEs: 'Salario neto', value: '2.163,45 €', confidence: 71 },
  ],
};

const fallbackFields: FieldDef[] = [
  { key: 'supplier', labelEn: 'Supplier', labelEs: 'Proveedor', value: 'Amazon Business Spain', confidence: 95 },
  { key: 'nif', labelEn: 'Supplier NIF', labelEs: 'NIF Proveedor', value: 'B-12345678', confidence: 82 },
  { key: 'number', labelEn: 'Invoice number', labelEs: 'Número de factura', value: 'AMZ-2026-0312-8847', confidence: 98 },
  { key: 'date', labelEn: 'Issue date', labelEs: 'Fecha emisión', value: '10/03/2026', confidence: 91 },
  { key: 'base', labelEn: 'Tax base', labelEs: 'Base imponible', value: '193,85 €', confidence: 74 },
  { key: 'iva', labelEn: 'VAT (21%)', labelEs: 'IVA (21%)', value: '40,71 €', confidence: 68 },
  { key: 'total', labelEn: 'Invoice total', labelEs: 'Total factura', value: '234,56 €', confidence: 96 },
  { key: 'concept', labelEn: 'Concept', labelEs: 'Concepto', value: 'Office supplies and peripherals', confidence: 55 },
];


const confidenceColor = (c: number) => c < 60 ? '#A32D2D' : c < 80 ? '#BA7517' : '#3B6D11';
const confidenceBg = (c: number) => c < 60 ? '#FCEBEB' : c < 80 ? '#FAEEDA' : '#EAF3DE';

export const OcrReviewPage = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [flagged, setFlagged] = useState(false);

  const docId = searchParams.get('docId') ?? '';
  const doc = documents.find(d => d.id === docId);

  const defs = fieldsByDocId[docId] ?? fallbackFields;
  const [fields, setFields] = useState<Field[]>(
    defs.map(f => ({ key: f.key, label: lang === 'en' ? f.labelEn : f.labelEs, value: f.value, confidence: f.confidence }))
  );

  const update = (key: string, value: string) => {
    setFields(prev => prev.map(f => f.key === key ? { ...f, value } : f));
  };

  const avgConfidence = Math.round(fields.reduce((a, f) => a + f.confidence, 0) / fields.length);

  const docName = doc?.name ?? 'Document';
  const docClient = doc?.client ?? '—';
  const docPeriod = doc?.period ?? '—';
  const docSize = doc?.size ?? '—';
  const uploadedAt = doc?.uploadedAt ?? '—';

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="OCR review" titleEs="Revisión OCR" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={15} />
          {lang === 'en' ? 'Back' : 'Volver'}
        </button>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              {lang === 'en' ? 'OCR Review' : 'Revisión OCR'} — {docName}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {docClient} · {docPeriod} · {lang === 'en' ? `Uploaded ${uploadedAt}` : `Subido ${uploadedAt}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {flagged && (
              <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-[#FAEEDA] text-[#BA7517]">
                {lang === 'en' ? 'Flagged for review' : 'Marcado para revisión'}
              </span>
            )}
            <div
              className="px-3 py-1.5 rounded-full text-sm font-semibold"
              style={{ backgroundColor: confidenceBg(avgConfidence), color: confidenceColor(avgConfidence) }}
            >
              {avgConfidence}% {lang === 'en' ? 'avg confidence' : 'confianza media'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Document preview */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 min-h-[500px] overflow-hidden flex flex-col">
            {doc?.pdfUrl ? (
              <iframe
                src={doc.pdfUrl}
                title={docName}
                className="w-full flex-1 min-h-[500px]"
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <FileText size={40} className="text-gray-300 dark:text-gray-600 mb-3" />
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{lang === 'en' ? 'Document preview' : 'Vista previa del documento'}</p>
                <p className="text-xs text-[#9c9a92] dark:text-gray-500 mt-1">{docName} · {docSize}</p>
              </div>
            )}
          </div>

          {/* Extracted fields */}
          <div className="space-y-3">
            {fields.map((field) => (
              <div key={field.key} className={`bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-3 ${field.confidence < 70 ? 'border-l-2 border-l-[#BA7517]' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400">{field.label}</label>
                  <div
                    className="text-xs px-1.5 py-0.5 rounded font-medium"
                    style={{ backgroundColor: confidenceBg(field.confidence), color: confidenceColor(field.confidence) }}
                  >
                    {field.confidence}%
                  </div>
                </div>
                <input
                  type="text"
                  value={field.value}
                  onChange={e => update(field.key, e.target.value)}
                  className="w-full px-2.5 py-2 border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {field.confidence < 70 && (
                  <div className="flex items-center gap-1 mt-1">
                    <AlertTriangle size={11} className="text-[#BA7517] dark:text-amber-400" />
                    <span className="text-xs text-[#BA7517] dark:text-amber-400">{lang === 'en' ? 'Low confidence — verify manually' : 'Confianza baja — verifica manualmente'}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/doc-queue')}
            className="flex-1 px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#3B6D11] text-white hover:bg-green-800 flex items-center justify-center gap-2 transition-colors"
          >
            <Check size={14} />
            {lang === 'en' ? 'Approve document' : 'Aprobar documento'}
          </button>
          <button
            onClick={() => setFlagged(f => !f)}
            className={`px-[18px] py-[9px] rounded-lg text-[13px] font-medium border flex items-center justify-center gap-2 transition-colors ${flagged ? 'border-[#BA7517] bg-[#BA7517] text-white' : 'border-[#BA7517]/30 bg-[#FAEEDA] dark:bg-amber-900/20 text-[#BA7517] dark:text-amber-400 hover:bg-amber-100'}`}
          >
            <Flag size={14} />
            {flagged ? (lang === 'en' ? 'Flagged' : 'Marcado') : (lang === 'en' ? 'Flag for review' : 'Marcar para revisión')}
          </button>
          <button
            onClick={() => navigate(`/exclude-doc?docId=${docId}`)}
            className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-[#A32D2D]/30 bg-[#FCEBEB] dark:bg-red-900/20 text-[#A32D2D] dark:text-red-400 hover:bg-red-100 flex items-center justify-center gap-2 transition-colors"
          >
            <X size={14} />
            {lang === 'en' ? 'Reject' : 'Rechazar'}
          </button>
        </div>
      </div>
    </div>
  );
};
