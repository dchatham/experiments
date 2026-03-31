import React, { useState, useEffect } from 'react';
import { X, Send, Sparkles } from 'lucide-react';

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'en' | 'es';
}

export const AIChatModal: React.FC<AIChatModalProps> = ({ isOpen, onClose, language }) => {
  const [message, setMessage] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
    } else {
      // Delay removing animation class to allow exit animation
      const timeout = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timeout);
    }
  }, [isOpen]);

  if (!isOpen && !isAnimating) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Modal - Google Gemini style expansion from top-right */}
      <div
        className={`fixed z-50 transition-all duration-500 ease-out ${
          isOpen
            ? 'top-20 right-6 w-[600px] h-[700px] opacity-100 scale-100'
            : 'top-4 right-6 w-32 h-12 opacity-0 scale-75 pointer-events-none'
        }`}
        style={{
          transformOrigin: 'top right',
        }}
      >
        <div className="w-full h-full bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Sparkles size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {language === 'es' ? 'Asistente IA' : 'AI Assistant'}
                  </h2>
                  <p className="text-sm text-white/80">
                    {language === 'es' ? 'Hazme cualquier pregunta' : 'Ask me anything'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X size={20} className="text-white" />
              </button>
            </div>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
            {/* Welcome Message */}
            <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-center flex-shrink-0">
                <Sparkles size={16} className="text-white" />
              </div>
              <div className="flex-1">
                <div className="bg-white dark:bg-gray-800 rounded-2xl rounded-tl-none p-4 shadow-sm border border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-900 dark:text-white leading-relaxed font-medium mb-2">
                    {language === 'es'
                      ? '¡Hola! 👋 Soy tu asistente experto en negocios de la UE'
                      : 'Hi there! 👋 I\'m your EU business expert assistant'}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
                    {language === 'es'
                      ? 'Especializado en ayudar a empresarios a establecer y gestionar empresas en la Unión Europea. Puedo ayudarte con:'
                      : 'Specialized in helping entrepreneurs establish and manage businesses in the European Union. I can help you with:'}
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5 flex-shrink-0"></span>
                      <span>{language === 'es' ? 'Formación de empresas en España y la UE' : 'Company formation in Spain and the EU'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-pink-600 mt-1.5 flex-shrink-0"></span>
                      <span>{language === 'es' ? 'Requisitos de cumplimiento y presentación anual' : 'Compliance requirements and annual filings'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 mt-1.5 flex-shrink-0"></span>
                      <span>{language === 'es' ? 'Obligaciones fiscales y contables' : 'Tax and accounting obligations'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></span>
                      <span>{language === 'es' ? 'Facturación electrónica y requisitos de IVA' : 'E-invoicing and VAT requirements'}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Quick Suggestions - EU Business Specific */}
            <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-150">
              <button className="p-3 text-left text-sm bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl transition-all hover:shadow-md hover:scale-[1.02]">
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  🏢 {language === 'es' ? 'Formar una empresa' : 'Form a company'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {language === 'es' ? '¿Cómo empiezo una empresa en España?' : 'How do I start a company in Spain?'}
                </p>
              </button>
              <button className="p-3 text-left text-sm bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl transition-all hover:shadow-md hover:scale-[1.02]">
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  📋 {language === 'es' ? 'Cumplimiento' : 'Compliance'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {language === 'es' ? '¿Qué informes anuales necesito?' : 'What annual reports do I need?'}
                </p>
              </button>
              <button className="p-3 text-left text-sm bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl transition-all hover:shadow-md hover:scale-[1.02]">
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  💶 {language === 'es' ? 'Impuestos' : 'Taxes'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {language === 'es' ? '¿Cuáles son mis obligaciones fiscales?' : 'What are my tax obligations?'}
                </p>
              </button>
              <button className="p-3 text-left text-sm bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl transition-all hover:shadow-md hover:scale-[1.02]">
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  📊 {language === 'es' ? 'Contabilidad' : 'Accounting'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {language === 'es' ? '¿Necesito un contador?' : 'Do I need an accountant?'}
                </p>
              </button>
              <button className="p-3 text-left text-sm bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl transition-all hover:shadow-md hover:scale-[1.02]">
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  🇪🇺 {language === 'es' ? 'IVA en la UE' : 'EU VAT'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {language === 'es' ? '¿Cómo funciona el IVA en la UE?' : 'How does EU VAT work?'}
                </p>
              </button>
              <button className="p-3 text-left text-sm bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl transition-all hover:shadow-md hover:scale-[1.02]">
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  ⚡ {language === 'es' ? 'Facturación-E' : 'E-Invoicing'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {language === 'es' ? '¿Qué es la facturación electrónica?' : 'What is e-invoicing?'}
                </p>
              </button>
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={language === 'es' ? 'Escribe tu pregunta...' : 'Type your question...'}
                className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && message.trim()) {
                    // Handle send message
                    setMessage('');
                  }
                }}
              />
              <button
                onClick={() => {
                  if (message.trim()) {
                    // Handle send message
                    setMessage('');
                  }
                }}
                disabled={!message.trim()}
                className="px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white rounded-xl transition-all flex items-center justify-center shadow-lg hover:shadow-xl disabled:shadow-none"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
