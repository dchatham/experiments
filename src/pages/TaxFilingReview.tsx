import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle, AlertCircle, Send } from 'lucide-react';
import { Button, Badge, ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import foxGroupReading from '../images/foxGroupReading.svg';

const REQUIRED_DOCUMENTS = [
  { id: 'ct600-1', name: 'CT600 Page 1', description: 'Company Tax Return - Page 1' },
  { id: 'ct600-2', name: 'CT600 Page 2', description: 'Company Tax Return - Page 2' },
  { id: 'ct600-3', name: 'CT600 Page 3', description: 'Company Tax Return - Page 3' },
  { id: 'accounts', name: 'Annual Accounts', description: 'Full statutory accounts' },
];

export const TaxFilingReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [language, setLanguage] = useState<'en' | 'es'>('en');

  React.useEffect(() => {
    document.title = 'Review & Submit - Candosa';
  }, []);

  // Mock uploaded documents - in real app, this would come from state/context
  const uploadedDocs = [
    { id: '1', name: 'uk-ct600-page1.svg', type: 'CT600 Page 1', size: '245 KB' },
    { id: '2', name: 'uk-ct600-page2.svg', type: 'CT600 Page 2', size: '238 KB' },
    { id: '3', name: 'uk-ct600-page3.svg', type: 'CT600 Page 3', size: '242 KB' },
    { id: '4', name: 'uk-accounts-summary.svg', type: 'Annual Accounts', size: '312 KB' },
  ];

  const allRequiredDocsPresent = REQUIRED_DOCUMENTS.every(reqDoc =>
    uploadedDocs.some(doc => doc.type === reqDoc.name)
  );

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <Button
                variant="secondary"
                size="sm"
                onPress={() => navigate('/tax-filing')}
                className="flex-shrink-0"
                aria-label="Back to upload"
              >
                <ArrowLeft size={20} />
              </Button>
              <div className="flex items-center gap-3">
                <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity">
                  <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8 sm:h-10" />
                </button>
                <div className="h-8 w-px bg-gray-300 dark:bg-gray-700"></div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                  {language === 'es' ? 'Revisar y Enviar' : 'Review & Submit'}
                </h1>
              </div>
            </div>

            {/* Language Toggle */}
            <div className="flex items-center gap-3">
              <ThemeToggle />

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
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Alert */}
        <div className="mb-8">
          {allRequiredDocsPresent ? (
            <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg p-4 flex items-start gap-3">
              <CheckCircle size={24} className="text-success-600 dark:text-success-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-success-900 dark:text-success-200">
                  All required documents uploaded
                </h3>
                <p className="text-sm text-success-700 dark:text-success-300 mt-1">
                  Your submission is ready. Please review the documents below before submitting to HMRC.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle size={24} className="text-warning-600 dark:text-warning-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-warning-900 dark:text-warning-200">
                  Missing required documents
                </h3>
                <p className="text-sm text-warning-700 dark:text-warning-300 mt-1">
                  Some required documents are missing. Please upload all required documents before submitting.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Review Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
          <div className="px-6 py-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-6">
              <div className="flex-1">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-3">
                  Ready to file?
                </h1>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Are you ready to submit the following documents?
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  These documents will be submitted to HMRC for your Corporation Tax filing
                </p>
              </div>
              <div className="hidden md:block flex-shrink-0">
                <div className="bg-candosa-cream/30 dark:bg-white/10 rounded-lg p-6">
                  <img
                    src={foxGroupReading}
                    alt="Documents ready for submission"
                    className="w-80 h-60 object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {REQUIRED_DOCUMENTS.map((reqDoc) => {
              const uploadedDoc = uploadedDocs.find(doc => doc.type === reqDoc.name);

              return (
                <div key={reqDoc.id} className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${
                      uploadedDoc ? 'bg-success-100 dark:bg-success-900/30' : 'bg-gray-100 dark:bg-gray-700'
                    }`}>
                      {uploadedDoc ? (
                        <CheckCircle size={24} className="text-success-600 dark:text-success-400" />
                      ) : (
                        <FileText size={24} className="text-gray-400 dark:text-gray-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                          {reqDoc.name}
                        </h3>
                        {uploadedDoc ? (
                          <Badge variant="success">Uploaded</Badge>
                        ) : (
                          <Badge variant="error">Missing</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {reqDoc.description}
                      </p>
                      {uploadedDoc && (
                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                          <span className="font-mono">{uploadedDoc.name}</span>
                          <span>•</span>
                          <span>{uploadedDoc.size}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Documents */}
        {uploadedDocs.filter(doc =>
          !REQUIRED_DOCUMENTS.some(req => req.name === doc.type)
        ).length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Additional Supporting Documents
              </h2>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {uploadedDocs
                .filter(doc => !REQUIRED_DOCUMENTS.some(req => req.name === doc.type))
                .map((doc) => (
                  <div key={doc.id} className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center bg-candosa-orange/10 dark:bg-candosa-orange/20/30">
                        <FileText size={24} className="text-candosa-orange dark:text-candosa-orange/80" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-medium text-gray-900 dark:text-white">
                          {doc.name}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {doc.size}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Button
            variant="secondary"
            size="lg"
            onPress={() => navigate('/tax-filing')}
            fullWidth
            className="sm:w-auto"
          >
            <ArrowLeft size={20} />
            Back to Upload
          </Button>
          <Button
            variant="primary"
            size="lg"
            isDisabled={!allRequiredDocsPresent}
            fullWidth
            className="sm:w-auto"
          >
            <Send size={20} />
            Submit to HMRC
          </Button>
        </div>

        {!allRequiredDocsPresent && (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-4">
            Please upload all required documents before submitting
          </p>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-6" />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                © 2024 Candosa. All rights reserved.
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
