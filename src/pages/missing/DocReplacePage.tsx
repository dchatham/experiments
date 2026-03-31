import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { useLang } from '../../contexts/LanguageContext';
// @ts-ignore
import { AlertTriangle, FileText, Upload, X, CheckCircle, MessageSquare } from 'lucide-react';

export const DocReplacePage = () => {
  const { lang } = useLang();
  const [file, setFile] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-[560px] mx-auto">
        <BackLink />

        {/* Amber alert */}
        <div className="flex items-start gap-2 bg-[#FAEEDA] dark:bg-amber-900/20 border border-[#BA7517]/30 dark:border-amber-700 rounded-xl p-4 mb-5">
          <AlertTriangle size={16} className="text-[#BA7517] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#BA7517] dark:text-amber-400">
              {lang === 'en' ? 'Excluded Document' : 'Documento excluido'}
            </p>
            <p className="text-xs text-[#BA7517] dark:text-amber-500 mt-0.5">
              {lang === 'en'
                ? 'Your gestor has excluded this document and is asking you to replace it with a correct version.'
                : 'Tu gestora ha excluido este documento y solicita que lo sustituyas por una versión correcta.'}
            </p>
          </div>
        </div>

        {/* Original doc info */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 mb-4">
          <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-3">
            {lang === 'en' ? 'Original document' : 'Documento original'}
          </h3>
          <div className="flex items-center gap-3 p-3 bg-[#f5f4f0] dark:bg-gray-800 rounded-lg mb-3">
            <FileText size={18} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-[#1a1a18] dark:text-white">Contrato_servicio_consulting.pdf</p>
              <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                {lang === 'en' ? '1.2 MB · Uploaded 8 Mar 2026' : '1.2 MB · Subido el 8 mar 2026'}
              </p>
            </div>
          </div>

          {/* Gestor note */}
          <div className="flex items-start gap-2 bg-[#FAEEDA] dark:bg-amber-900/10 rounded-lg p-3">
            <MessageSquare size={14} className="text-[#BA7517] dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#BA7517] dark:text-amber-400 mb-0.5">
                {lang === 'en' ? 'Exclusion reason — Ana Martínez' : 'Motivo de exclusión — Ana Martínez'}
              </p>
              <p className="text-xs text-[#6b6b66] dark:text-gray-400 italic">
                {lang === 'en'
                  ? '"This document is dated 2024 and does not correspond to the Q1 2026 period. Please upload the updated version of the contract."'
                  : '"Este documento está fechado en 2024 y no corresponde al período Q1 2026. Por favor sube la versión actualizada del contrato."'}
              </p>
            </div>
          </div>
        </div>

        {/* Replace zone */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-5 mb-4">
          <h3 className="text-sm font-semibold text-[#1a1a18] dark:text-white mb-3">
            {lang === 'en' ? 'Upload replacement' : 'Documento de sustitución'}
          </h3>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); setFile('Contrato_servicio_Q1_2026.pdf'); }}
            onClick={() => !file && setFile('Contrato_servicio_Q1_2026.pdf')}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${dragging ? 'border-[#185FA5] bg-[#E6F1FB] dark:bg-blue-900/20' : 'border-black/[0.15] dark:border-gray-600 hover:border-black/30 dark:hover:border-gray-500'}`}
          >
            {file ? (
              <div className="flex items-center justify-center gap-2">
                <CheckCircle size={18} className="text-[#3B6D11] dark:text-green-400" />
                <span className="text-sm font-medium text-[#1a1a18] dark:text-white">{file}</span>
                <button onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                  <X size={14} className="text-[#9c9a92] hover:text-[#A32D2D]" />
                </button>
              </div>
            ) : (
              <>
                <Upload size={24} className="mx-auto mb-2 text-[#9c9a92] dark:text-gray-500" />
                <p className="text-sm font-medium text-[#1a1a18] dark:text-white mb-1">
                  {lang === 'en' ? 'Drag the correct document here' : 'Arrastra el documento correcto aquí'}
                </p>
                <p className="text-xs text-[#9c9a92] dark:text-gray-500">
                  {lang === 'en' ? 'PDF, JPG · Max 10 MB' : 'PDF, JPG · Máx. 10 MB'}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            disabled={!file}
            className="flex-1 px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
          >
            {lang === 'en' ? 'Submit replacement' : 'Enviar sustitución'}
          </button>
          <button className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium border border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            {lang === 'en' ? 'Cancel' : 'Cancelar'}
          </button>
        </div>
      </div>
    </div>
  );
};
