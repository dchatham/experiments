import React, { useState } from 'react';
import { AlertCircle, Upload, CheckCircle, FileText } from 'lucide-react';
import candosaLogo from '../images/candosa_logo.svg';

interface Exception {
  id: string;
  type: 'blurry' | 'missing' | 'incomplete';
  documentName: string;
  description: string;
  status: 'pending' | 'resolved';
}

const mockExceptions: Exception[] = [
  {
    id: 'exc-1',
    type: 'blurry',
    documentName: 'Annual Accounts 2023',
    description: 'The uploaded document appears blurry and difficult to read. Please upload a clearer scan.',
    status: 'pending',
  },
  {
    id: 'exc-2',
    type: 'missing',
    documentName: 'CT600 Page 2',
    description: 'Page 2 of your CT600 form is missing. Please upload the complete document.',
    status: 'pending',
  },
  {
    id: 'exc-3',
    type: 'incomplete',
    documentName: 'Invoice #2847',
    description: 'The invoice appears to be cut off at the bottom. Please upload the full page.',
    status: 'pending',
  },
];

export const CustomerPortal: React.FC = () => {
  const [exceptions, setExceptions] = useState<Exception[]>(mockExceptions);
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const [language, setLanguage] = useState<'en' | 'es'>('en');

  const customerName = 'Acme Corp';
  const exceptionCount = exceptions.filter(e => e.status === 'pending').length;

  const handleFileUpload = (exceptionId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Simulate upload
      setExceptions(prev =>
        prev.map(exc =>
          exc.id === exceptionId
            ? { ...exc, status: 'resolved' as const }
            : exc
        )
      );
      setUploadingFor(null);
    }
  };

  const getExceptionIcon = (type: string) => {
    switch (type) {
      case 'blurry':
        return '📷';
      case 'missing':
        return '📄';
      case 'incomplete':
        return '✂️';
      default:
        return '⚠️';
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={candosaLogo} alt="Candosa" className="h-8" />
              <div className="h-6 w-px bg-gray-200" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{customerName}</h1>
                <p className="text-xs text-gray-600">
                  {language === 'es' ? 'Portal del Cliente' : 'Customer Portal'}
                </p>
              </div>
            </div>

            {/* Language Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  language === 'en'
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                EN
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={() => setLanguage('es')}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  language === 'es'
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                ES
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Status Banner */}
        {exceptionCount > 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <AlertCircle size={24} className="text-amber-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  {language === 'es' ? 'Acción Requerida' : 'Action Required'}
                </h2>
                <p className="text-sm text-gray-700 mb-3">
                  {language === 'es' 
                    ? `Tiene ${exceptionCount} documento${exceptionCount > 1 ? 's' : ''} que necesita${exceptionCount > 1 ? 'n' : ''} atención. Por favor revise y corrija los problemas a continuación.`
                    : `You have ${exceptionCount} document${exceptionCount > 1 ? 's' : ''} that need${exceptionCount === 1 ? 's' : ''} attention. Please review and fix the issues below.`
                  }
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-white rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full transition-all duration-500"
                      style={{ width: `${((mockExceptions.length - exceptionCount) / mockExceptions.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {mockExceptions.length - exceptionCount}/{mockExceptions.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <CheckCircle size={24} className="text-green-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  {language === 'es' ? '¡Todo Listo!' : 'All Set!'}
                </h2>
                <p className="text-sm text-gray-700">
                  {language === 'es' 
                    ? 'Todos los documentos han sido revisados y aprobados. Gracias por su cooperación.'
                    : 'All documents have been reviewed and approved. Thank you for your cooperation.'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Exceptions List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'es' ? 'Documentos' : 'Documents'}
          </h3>

          {exceptions.map((exception) => (
            <div
              key={exception.id}
              className={`bg-white rounded-lg border-2 p-6 transition-all ${
                exception.status === 'resolved'
                  ? 'border-green-200 bg-green-50/50'
                  : 'border-amber-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl flex-shrink-0">
                  {exception.status === 'resolved' ? '✅' : getExceptionIcon(exception.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {exception.documentName}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {exception.description}
                      </p>
                    </div>
                    {exception.status === 'resolved' && (
                      <span className="px-3 py-1 bg-candosa-orange/10 text-candosa-orange text-xs font-medium rounded-full">
                        {language === 'es' ? 'Resuelto' : 'Resolved'}
                      </span>
                    )}
                  </div>

                  {exception.status === 'pending' && (
                    <div className="mt-4">
                      {uploadingFor === exception.id ? (
                        <div className="flex items-center gap-3">
                          <label className="flex-1">
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={(e) => handleFileUpload(exception.id, e)}
                              className="hidden"
                            />
                            <div className="flex items-center justify-center gap-2 px-4 py-3 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg font-medium transition-colors cursor-pointer">
                              <Upload size={18} />
                              {language === 'es' ? 'Seleccionar Archivo' : 'Select File'}
                            </div>
                          </label>
                          <button
                            onClick={() => setUploadingFor(null)}
                            className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                          >
                            {language === 'es' ? 'Cancelar' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setUploadingFor(exception.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg font-medium transition-colors"
                        >
                          <Upload size={18} />
                          {language === 'es' ? 'Subir Documento Corregido' : 'Upload Corrected Document'}
                        </button>
                      )}
                    </div>
                  )}

                  {exception.status === 'resolved' && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-green-700">
                      <CheckCircle size={16} />
                      <span>
                        {language === 'es' 
                          ? 'Documento subido exitosamente. Nuestro equipo lo revisará pronto.'
                          : 'Document uploaded successfully. Our team will review it shortly.'
                        }
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-candosa-orange/5 border border-candosa-orange/20 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-candosa-orange/10 flex items-center justify-center flex-shrink-0">
              <FileText size={20} className="text-candosa-orange" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                {language === 'es' ? '¿Necesita Ayuda?' : 'Need Help?'}
              </h4>
              <p className="text-sm text-gray-700 mb-3">
                {language === 'es'
                  ? 'Si tiene preguntas sobre estos documentos, nuestro equipo está aquí para ayudar.'
                  : 'If you have questions about these documents, our team is here to help.'
                }
              </p>
              <button className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
                {language === 'es' ? 'Contactar Soporte →' : 'Contact Support →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
