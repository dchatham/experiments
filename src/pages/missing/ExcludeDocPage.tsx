import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminHeader';
import { useLang } from '../../contexts/LanguageContext';
import { documents } from '../../lib/mock';
// @ts-ignore
import { AlertTriangle, FileText, RefreshCw, X } from 'lucide-react';

export const ExcludeDocPage = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [reason, setReason] = useState('');
  const [allowReplace, setAllowReplace] = useState(true);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);

  const docId = searchParams.get('docId') ?? '';
  const doc = documents.find(d => d.id === docId) ?? documents[1];

  const toggleDoc = (id: string) => {
    setSelectedDocs(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Exclude document" titleEs="Excluir documento" />
      <div className="max-w-[560px] mx-auto px-6 py-8">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          {lang === 'en' ? 'Exclude document' : 'Excluir documento'}
        </h1>

        {/* Document info */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 mb-4">
          <div className="flex items-center gap-3">
            <FileText size={18} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{doc.name}</p>
              <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                {doc.client} · {doc.period} · {doc.size}
              </p>
            </div>
          </div>
        </div>

        {/* Exclusion reason */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 mb-4">
          <div className="mb-3">
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
              {lang === 'en' ? 'Reason for exclusion' : 'Motivo de exclusión'}
            </label>
            <p className="text-xs text-[#9c9a92] dark:text-gray-500 mb-2">
              {lang === 'en'
                ? 'The client will see this message if they are allowed to replace the document.'
                : 'El cliente verá este mensaje si se le permite sustituir el documento.'}
            </p>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={4}
              placeholder={lang === 'en'
                ? 'E.g. This document is dated in the wrong period. Please upload the Q1 2026 version...'
                : 'Ej: Este documento está fechado en el período incorrecto. Por favor, sube la versión del Q1 2026...'}
              className="w-full px-3 py-2.5 border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-[#9c9a92] dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-[#9c9a92] dark:text-gray-500">{reason.length}/300</span>
            </div>
          </div>

          {/* Toggle */}
          <div className="flex items-center justify-between py-3 border-t border-black/[0.05] dark:border-gray-700">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {lang === 'en' ? 'Allow client to replace it' : 'Permitir que el cliente lo sustituya'}
              </p>
              <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                {lang === 'en' ? 'The client will receive a notice to upload a correct version' : 'El cliente recibirá un aviso para subir una versión correcta'}
              </p>
            </div>
            <button
              onClick={() => setAllowReplace(!allowReplace)}
              className={`relative w-10 h-5 rounded-full transition-colors ${allowReplace ? 'bg-[#1a1a18] dark:bg-white' : 'bg-gray-200 dark:bg-gray-600'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white dark:bg-gray-900 shadow transition-transform ${allowReplace ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        {/* Bulk mode */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{lang === 'en' ? 'Bulk exclusion mode' : 'Modo de exclusión masiva'}</p>
            <button
              onClick={() => setBulkMode(!bulkMode)}
              className={`relative w-10 h-5 rounded-full transition-colors ${bulkMode ? 'bg-[#1a1a18] dark:bg-white' : 'bg-gray-200 dark:bg-gray-600'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white dark:bg-gray-900 shadow transition-transform ${bulkMode ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {bulkMode && (
            <div className="space-y-2 mt-3">
              {documents.filter(d => d.status === 'pending').map(d => (
                <label key={d.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedDocs.includes(d.id)}
                    onChange={() => toggleDoc(d.id)}
                    className="w-4 h-4 rounded border-black/20 dark:border-gray-600"
                  />
                  <span className="text-sm text-gray-900 dark:text-white truncate">{d.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            disabled={!reason.trim()}
            onClick={() => navigate('/doc-queue')}
            className="flex-1 px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#A32D2D] text-white hover:bg-red-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
          >
            <AlertTriangle size={14} />
            {bulkMode && selectedDocs.length > 0
              ? (lang === 'en' ? `Exclude ${selectedDocs.length} docs` : `Excluir ${selectedDocs.length} docs`)
              : (lang === 'en' ? 'Exclude document' : 'Excluir documento')}
          </button>
          <button
            onClick={() => docId ? navigate(`/ocr-review?docId=${docId}`) : navigate(-1)}
            className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors"
          >
            <X size={14} />
            {lang === 'en' ? 'Cancel' : 'Cancelar'}
          </button>
        </div>
      </div>
    </div>
  );
};
