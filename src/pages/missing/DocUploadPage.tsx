import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { Upload, X, CheckCircle } from 'lucide-react';

export const DocUploadPage = () => {
  const { lang } = useLang();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const [type, setType] = useState('');
  const [period, setPeriod] = useState('');

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    setFile('factura_proveedor_marzo.pdf');
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-[520px]">
        <BackLink />
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-6">
          <h1 className="text-xl font-semibold text-[#1a1a18] dark:text-white mb-1">
            {lang === 'en' ? 'Upload Document' : 'Subir documento'}
          </h1>
          <p className="text-sm text-[#6b6b66] dark:text-gray-400 mb-6">
            {lang === 'en' ? 'PDF, JPG or PNG · Max. 10 MB per file' : 'PDF, JPG o PNG · Máx. 10 MB por archivo'}
          </p>

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center mb-4 transition-colors cursor-pointer ${dragging ? 'border-[#185FA5] bg-[#E6F1FB] dark:bg-blue-900/20' : 'border-black/[0.15] dark:border-gray-600 hover:border-black/30 dark:hover:border-gray-500'}`}
            onClick={() => !file && setFile('factura_proveedor_marzo.pdf')}
          >
            {file ? (
              <div className="flex items-center justify-center gap-2">
                <CheckCircle size={20} className="text-[#3B6D11] dark:text-green-400" />
                <span className="text-sm font-medium text-[#1a1a18] dark:text-white">{file}</span>
                <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="ml-2 text-[#9c9a92] hover:text-[#A32D2D] dark:text-gray-500 dark:hover:text-red-400">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <>
                <Upload size={28} className="mx-auto mb-3 text-[#9c9a92] dark:text-gray-500" />
                <p className="text-sm font-medium text-[#1a1a18] dark:text-white mb-1">
                  {lang === 'en' ? 'Drag your document here' : 'Arrastra tu archivo aquí'}
                </p>
                <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                  {lang === 'en' ? 'or click to select a file' : 'o haz clic para seleccionarlo'}
                </p>
              </>
            )}
          </div>

          {/* Type */}
          <div className="mb-3">
            <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
              {lang === 'en' ? 'Document type' : 'Tipo de documento'}
            </label>
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{lang === 'en' ? 'Select type...' : 'Seleccionar tipo...'}</option>
              {(lang === 'en' ? [
                'Issued invoice', 'Supplier invoice', 'Payroll', 'Contract', 'Bank statement', 'Tax form', 'Other',
              ] : [
                'Factura emitida', 'Factura de proveedor', 'Nómina', 'Contrato', 'Extracto bancario', 'Modelo fiscal', 'Otro',
              ]).map(opt => <option key={opt}>{opt}</option>)}
            </select>
          </div>

          {/* Period */}
          <div className="mb-6">
            <label className="block text-xs font-medium text-[#6b6b66] dark:text-gray-400 mb-1">
              {lang === 'en' ? 'Period' : 'Período'}
            </label>
            <select
              value={period}
              onChange={e => setPeriod(e.target.value)}
              className="w-full px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{lang === 'en' ? 'Select period...' : 'Seleccionar período...'}</option>
              <option>Q1 2026 (Jan–Mar)</option>
              <option>Q4 2025 (Oct–Dec)</option>
              <option>Q3 2025 (Jul–Sep)</option>
              <option>Q2 2025 (Apr–Jun)</option>
              <option>{lang === 'en' ? 'Annual 2025' : 'Anual 2025'}</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              disabled={!file || !type || !period}
              className="flex-1 px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
            >
              <Upload size={14} />
              {lang === 'en' ? 'Upload' : 'Subir documento'}
            </button>
            <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              {lang === 'en' ? 'Cancel' : 'Cancelar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
