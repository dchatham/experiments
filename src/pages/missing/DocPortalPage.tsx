import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { StatusBadge } from '../../components/StatusBadge';
import { useLang } from '../../contexts/LanguageContext';
import { documents } from '../../lib/mock';
// @ts-ignore
import { Upload, FileText, CheckCircle, Clock, AlertCircle, RefreshCw } from 'lucide-react';

export const DocPortalPage = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(lang === 'en' ? 'All' : 'Todos');
  const [quarter, setQuarter] = useState('Q1 2026');

  const tabs = lang === 'en'
    ? ['All', 'Approved', 'Pending', 'Excluded', 'Missing']
    : ['Todos', 'Aprobados', 'Pendientes', 'Excluidos', 'Faltantes'];

  const filtered = documents.filter(d => {
    if (activeTab === 'Todos' || activeTab === 'All') return true;
    if (activeTab === 'Aprobados' || activeTab === 'Approved') return d.status === 'approved';
    if (activeTab === 'Pendientes' || activeTab === 'Pending') return d.status === 'pending';
    if (activeTab === 'Excluidos' || activeTab === 'Excluded') return d.status === 'excluded';
    if (activeTab === 'Faltantes' || activeTab === 'Missing') return d.status === 'missing';
    return true;
  });

  const stats = [
    {
      labelEn: 'Approved documents', labelEs: 'Documentos aprobados',
      value: documents.filter(d => d.status === 'approved').length,
      icon: CheckCircle, color: '#3B6D11', bg: '#EAF3DE',
    },
    {
      labelEn: 'Pending review', labelEs: 'Pendientes de revisión',
      value: documents.filter(d => d.status === 'pending').length,
      icon: Clock, color: '#BA7517', bg: '#FAEEDA',
    },
    {
      labelEn: 'Excluded / error', labelEs: 'Excluidos / con error',
      value: documents.filter(d => d.status === 'excluded').length,
      icon: AlertCircle, color: '#A32D2D', bg: '#FCEBEB',
    },
  ];

  const statusMap: Record<string, 'approved' | 'pending' | 'excluded' | 'missing'> = {
    approved: 'approved',
    pending: 'pending',
    excluded: 'excluded',
    missing: 'missing',
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <BackLink />
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a18] dark:text-white">
            {lang === 'en' ? 'My Documents' : 'Mis documentos'}
          </h1>
          <div className="flex items-center gap-3">
            <select
              value={quarter}
              onChange={e => setQuarter(e.target.value)}
              className="px-3 py-[10px] border border-black/[0.09] dark:border-gray-600 rounded-lg text-[13px] bg-white dark:bg-gray-800 text-[#1a1a18] dark:text-white focus:outline-none"
            >
              {['Q1 2026', 'Q4 2025', 'Q3 2025', 'Q2 2025'].map(q => (
                <option key={q}>{q}</option>
              ))}
            </select>
            <button
              onClick={() => navigate('/doc-upload')}
              className="px-[18px] py-[9px] rounded-lg text-[13px] font-medium bg-[#1a1a18] dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 flex items-center gap-2 transition-colors"
            >
              <Upload size={14} />
              {lang === 'en' ? 'Upload document' : 'Subir documento'}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {stats.map((stat) => (
            <div key={stat.labelEn} className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: stat.bg }}>
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-xl font-bold text-[#1a1a18] dark:text-white">{stat.value}</p>
                <p className="text-xs text-[#6b6b66] dark:text-gray-400">{lang === 'en' ? stat.labelEn : stat.labelEs}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Table card */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-black/[0.09] dark:border-gray-700 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-black/[0.09] dark:border-gray-700 px-4 pt-2 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap mr-2 ${activeTab === tab ? 'border-[#1a1a18] dark:border-white text-[#1a1a18] dark:text-white' : 'border-transparent text-[#6b6b66] dark:text-gray-400 hover:text-[#1a1a18] dark:hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.05] dark:border-gray-700 bg-[#f5f4f0] dark:bg-gray-800">
                  <th className="text-left text-xs font-semibold text-[#6b6b66] dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Document' : 'Documento'}</th>
                  <th className="text-left text-xs font-semibold text-[#6b6b66] dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Type' : 'Tipo'}</th>
                  <th className="text-left text-xs font-semibold text-[#6b6b66] dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Period' : 'Período'}</th>
                  <th className="text-left text-xs font-semibold text-[#6b6b66] dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Status' : 'Estado'}</th>
                  <th className="text-left text-xs font-semibold text-[#6b6b66] dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Uploaded' : 'Subido'}</th>
                  <th className="text-right text-xs font-semibold text-[#6b6b66] dark:text-gray-400 px-4 py-3">{lang === 'en' ? 'Action' : 'Acción'}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc) => (
                  <tr
                    key={doc.id}
                    className={`border-b border-black/[0.05] dark:border-gray-700 last:border-0 ${doc.status === 'excluded' ? 'bg-[#FCEBEB]/30 dark:bg-red-900/10' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-[#9c9a92] dark:text-gray-500 flex-shrink-0" />
                        <span className="text-sm text-[#1a1a18] dark:text-white truncate max-w-[200px]">{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#6b6b66] dark:text-gray-400 capitalize">{doc.type}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#6b6b66] dark:text-gray-400">{doc.period}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={statusMap[doc.status]} />
                    </td>
                    <td className="px-4 py-3 text-sm text-[#6b6b66] dark:text-gray-400">{doc.uploadedAt}</td>
                    <td className="px-4 py-3 text-right">
                      {doc.status === 'excluded' ? (
                        <button
                          onClick={() => navigate(`/doc-replace?docId=${doc.id}`)}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FCEBEB] dark:bg-red-900/20 text-[#A32D2D] dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 flex items-center gap-1 ml-auto transition-colors"
                        >
                          <RefreshCw size={11} /> {lang === 'en' ? 'Replace' : 'Sustituir'}
                        </button>
                      ) : (
                        <button
                          onClick={() => navigate(`/doc-upload?docId=${doc.id}`)}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium border border-black/[0.09] dark:border-gray-600 text-[#6b6b66] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-1 ml-auto transition-colors"
                        >
                          {lang === 'en' ? 'View' : 'Ver'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
