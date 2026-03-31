import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useLang } from '../../contexts/LanguageContext';
import { documents } from '../../lib/mock';
// @ts-ignore
import { FileText, Zap, Upload, Eye } from 'lucide-react';

export const DocQueuePage = () => {
  const { lang } = useLang();
  const navigate = useNavigate();

  const tabs = lang === 'en'
    ? ['All', 'Pending', 'Review OCR', 'Approved', 'Excluded']
    : ['Todos', 'Pendientes', 'Revisar OCR', 'Aprobados', 'Excluidos'];

  const [activeTab, setActiveTab] = useState(tabs[0]);

  const counts = {
    pending: documents.filter(d => d.status === 'pending').length,
    approved: documents.filter(d => d.status === 'approved').length,
    excluded: documents.filter(d => d.status === 'excluded').length,
    lowConf: documents.filter(d => d.confidence > 0 && d.confidence < 70).length,
  };

  const statusMap: Record<string, 'approved' | 'pending' | 'excluded' | 'missing'> = {
    approved: 'approved',
    pending: 'pending',
    excluded: 'excluded',
    missing: 'missing',
  };

  const filtered = (activeTab === 'Todos' || activeTab === 'All') ? documents :
    (activeTab === 'Pendientes' || activeTab === 'Pending') ? documents.filter(d => d.status === 'pending') :
    (activeTab === 'Revisar OCR' || activeTab === 'Review OCR') ? documents.filter(d => d.confidence > 0 && d.confidence < 70) :
    (activeTab === 'Aprobados' || activeTab === 'Approved') ? documents.filter(d => d.status === 'approved') :
    documents.filter(d => d.status === 'excluded');

  const confidenceColor = (conf: number) => {
    if (conf === 0) return '#9c9a92';
    if (conf < 60) return '#A32D2D';
    if (conf < 80) return '#BA7517';
    return '#3B6D11';
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      <AdminHeader titleEn="Document queue" titleEs="Cola de documentos" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          {lang === 'en' ? 'Document queue' : 'Cola de documentos'}
        </h1>

        {/* Count badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { label: lang === 'en' ? 'Pending' : 'Pendientes', count: counts.pending, bg: '#FAEEDA', color: '#BA7517' },
            { label: lang === 'en' ? 'Low OCR' : 'OCR bajo', count: counts.lowConf, bg: '#FCEBEB', color: '#A32D2D' },
            { label: lang === 'en' ? 'Approved' : 'Aprobados', count: counts.approved, bg: '#EAF3DE', color: '#3B6D11' },
            { label: lang === 'en' ? 'Excluded' : 'Excluidos', count: counts.excluded, bg: '#FCEBEB', color: '#A32D2D' },
          ].map(badge => (
            <span
              key={badge.label}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: badge.bg, color: badge.color }}
            >
              {badge.count} {badge.label}
            </span>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-black/[0.09] dark:border-gray-700 px-4 pt-2 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap mr-2 ${activeTab === tab ? 'border-[#1a1a18] dark:border-white text-gray-900 dark:text-white' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.05] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Document' : 'Documento'}</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Client' : 'Cliente'}</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Period' : 'Período'}</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'OCR confidence' : 'Confianza OCR'}</th>
                  <th className="text-left text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Status' : 'Estado'}</th>
                  <th className="text-right text-xs font-semibold text-gray-600 dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Action' : 'Acción'}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc) => {
                  const isLow = doc.confidence > 0 && doc.confidence < 70;
                  return (
                    <tr
                      key={doc.id}
                      className={`border-b border-black/[0.05] dark:border-gray-700 last:border-0 ${isLow ? 'bg-[#FAEEDA]/20 dark:bg-amber-900/10' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <FileText size={14} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0" />
                          <span className="text-sm text-gray-900 dark:text-white truncate max-w-[180px]">{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{doc.client}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{doc.period}</td>
                      <td className="px-4 py-3">
                        {doc.confidence > 0 ? (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-gray-100 dark:bg-gray-700">
                              <div
                                className="h-1.5 rounded-full"
                                style={{ width: `${doc.confidence}%`, backgroundColor: confidenceColor(doc.confidence) }}
                              />
                            </div>
                            <span className="text-xs font-medium" style={{ color: confidenceColor(doc.confidence) }}>
                              {doc.confidence}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#9c9a92] dark:text-gray-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={statusMap[doc.status]} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        {doc.status === 'pending' && (
                          <button
                            onClick={() => navigate(`/ocr-review?docId=${doc.id}`)}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium border border-[#BA7517]/30 bg-[#FAEEDA] text-[#BA7517] hover:bg-amber-100 dark:bg-amber-900/20 dark:border-amber-700/30 dark:text-amber-400 flex items-center gap-1 ml-auto transition-colors"
                          >
                            <Zap size={11} />
                            {lang === 'en' ? 'Review' : 'Revisar'}
                          </button>
                        )}
                        {doc.status === 'approved' && (
                          <button className="px-2.5 py-1 rounded-lg text-xs font-medium border border-black/[0.09] dark:border-gray-600 text-[#9c9a92] dark:text-gray-500 flex items-center gap-1 ml-auto opacity-60 cursor-default">
                            <Eye size={11} />
                            {lang === 'en' ? 'View' : 'Ver'}
                          </button>
                        )}
                        {doc.status === 'excluded' && (
                          <button
                            onClick={() => navigate(`/exclude-doc?docId=${doc.id}`)}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium border border-[#A32D2D]/20 bg-[#FCEBEB] text-[#A32D2D] hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 flex items-center gap-1 ml-auto transition-colors"
                          >
                            <Eye size={11} />
                            {lang === 'en' ? 'View' : 'Ver'}
                          </button>
                        )}
                        {doc.status === 'missing' && (
                          <button className="px-2.5 py-1 rounded-lg text-xs font-medium border border-black/[0.09] dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-1 ml-auto transition-colors">
                            <Upload size={11} />
                            {lang === 'en' ? 'Upload' : 'Subir'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
