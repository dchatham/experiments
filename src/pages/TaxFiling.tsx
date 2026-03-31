import React, { useState, useEffect } from 'react';
import { Upload, FileText, X, ChevronRight, Download, Plus, ArrowLeft, Menu, Sparkles, CheckCircle, AlertTriangle, AlertCircle, Loader2 } from 'lucide-react';
import { Button, Badge, ThemeToggle } from '../components';
import { useTheme } from '../contexts/ThemeContext';
import { cn } from '../utils/cn';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';

type ValidationStatus = 'processing' | 'verified' | 'warning' | 'error';

interface ValidationIssue {
  field: string;
  severity: 'warning' | 'error';
  message: string;
  suggestion?: string;
}

interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  extractedData?: Record<string, any>;
  validationStatus?: ValidationStatus;
  confidenceScore?: number;
  validationIssues?: ValidationIssue[];
  aiProcessingComplete?: boolean;
  hasException?: boolean;
  exceptionType?: 'blurry' | 'missing' | 'incomplete';
  exceptionMessage?: string;
}

interface RequiredDocument {
  id: string;
  name: string;
  description: string;
  purpose: string;
  whereToFind: string;
  source: string;
  keywords: string[];
}

const REQUIRED_DOCUMENTS: RequiredDocument[] = [
  {
    id: 'modelo200',
    name: 'Modelo 200',
    description: 'Declaración del Impuesto sobre Sociedades',
    purpose: 'El formulario principal de declaración del Impuesto sobre Sociedades que resume la posición fiscal de tu empresa para el ejercicio contable.',
    whereToFind: 'Generado por tu asesor fiscal o software contable (e.g., Sage, Contaplus, A3). Suele ser un PDF de varias páginas.',
    source: 'Tu asesor fiscal o software de preparación de impuestos',
    keywords: ['modelo200', 'modelo 200', 'impuesto sociedades', 'is']
  },
  {
    id: 'cuentas',
    name: 'Cuentas Anuales',
    description: 'Cuentas depositadas en el Registro Mercantil',
    purpose: 'Las cuentas anuales completas de tu empresa incluyendo balance de situación, cuenta de pérdidas y ganancias y memoria. Necesarias para acreditar tu situación financiera.',
    whereToFind: 'Preparadas por tu asesor. Deben coincidir con las depositadas en el Registro Mercantil. Incluye normalmente el informe de gestión y la memoria.',
    source: 'Tu asesor contable o software de contabilidad',
    keywords: ['cuentas', 'balance', 'registro mercantil', 'cuentas anuales', 'estados financieros']
  },
  {
    id: 'liquidacion',
    name: 'Liquidación del Impuesto',
    description: 'Cálculo detallado de la base imponible',
    purpose: 'Muestra cómo se calculó el resultado fiscal a partir del resultado contable, incluyendo ajustes fiscales (amortizaciones, gastos no deducibles, etc.).',
    whereToFind: 'Elaborada por tu asesor. Refleja el paso del resultado contable a la base imponible con todos los ajustes detallados.',
    source: 'Tu asesor fiscal',
    keywords: ['liquidacion', 'base imponible', 'cuota', 'ajustes fiscales']
  },
  {
    id: 'iva',
    name: 'Declaraciones de IVA',
    description: 'Modelo 303 / 390 — declaraciones de IVA',
    purpose: 'Declaraciones trimestrales (Modelo 303) y resumen anual (Modelo 390) del IVA. Requeridas por la Agencia Tributaria para verificar la coherencia con la declaración del IS.',
    whereToFind: 'Generadas por tu software contable o asesor. Suelen ser archivos PDF o XML presentados electrónicamente a través de la sede de la AEAT.',
    source: 'Tu asesor fiscal o sede electrónica de la Agencia Tributaria',
    keywords: ['modelo303', 'modelo390', 'iva', 'declaracion iva', '303', '390']
  },
  {
    id: 'apoyo',
    name: 'Documentación de Apoyo',
    description: 'Documentación adicional (opcional)',
    purpose: 'Cualquier documento adicional que respalde la declaración, como contratos de financiación, cuadros de amortización, certificados o notas explicativas.',
    whereToFind: 'Diversas fuentes según lo necesario. Tu asesor te indicará qué documentación complementaria es necesaria para tu declaración específica.',
    source: 'Tu asesor, banco o registros de la empresa',
    keywords: ['apoyo', 'complementario', 'contratos', 'certificados', 'supporting']
  },
];

interface TaxFilingPageProps {
  onNavigateBack?: () => void;
}

export const TaxFilingPage: React.FC<TaxFilingPageProps> = ({ onNavigateBack }) => {
  const { theme } = useTheme();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<'original' | 'data'>('original');
  const [isLoading, setIsLoading] = useState(true);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [uploadingForDocument, setUploadingForDocument] = useState<string | null>(null);

  // Check URL for document parameter and auto-select
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const docId = params.get('doc');
    if (docId && REQUIRED_DOCUMENTS.some(d => d.id === docId)) {
      setUploadingForDocument(docId);
    }
  }, []);

  useEffect(() => {
    document.title = 'Tax Filing - Candosa';
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      handleFiles(selectedFiles);
    }
  };

  const handleFiles = (newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map((file) => {
      const id = `${Date.now()}-${Math.random()}`;
      const uploadedFile: UploadedFile = {
        id,
        file,
        validationStatus: 'processing',
        aiProcessingComplete: false,
      };

      // Create preview for PDFs and images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === id ? { ...f, preview: e.target?.result as string } : f
            )
          );
        };
        reader.readAsDataURL(file);
      } else if (file.type === 'application/pdf') {
        // Create object URL for PDF preview
        const pdfUrl = URL.createObjectURL(file);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, preview: pdfUrl } : f
          )
        );
      }

      // Simulate AI processing and validation
      setTimeout(() => {
        const extractedData = extractMockData(file);
        const validation = simulateAIValidation(file, extractedData);
        
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? {
                  ...f,
                  extractedData,
                  validationStatus: validation.status,
                  confidenceScore: validation.confidence,
                  validationIssues: validation.issues,
                  aiProcessingComplete: true,
                }
              : f
          )
        );
      }, 2000 + Math.random() * 1000); // Simulate processing time

      return uploadedFile;
    });

    setFiles((prev) => [...prev, ...uploadedFiles]);
    if (uploadedFiles.length > 0) {
      setSelectedFile(uploadedFiles[0]);
      setUploadingForDocument(null);
    }
  };

  const simulateAIValidation = (file: File, extractedData: Record<string, any>) => {
    const fileName = file.name.toLowerCase();
    const issues: ValidationIssue[] = [];
    let confidence = 0.95;
    let status: ValidationStatus = 'verified';

    // Check for blurry/low quality images (simulate for specific annual accounts file)
    if (fileName.includes('cuentas-anuales-techcorp')) {
      issues.push({
        field: 'imageQuality',
        severity: 'warning',
        message: 'Document appears blurry or low quality',
        suggestion: 'Please upload a higher quality scan for better accuracy',
      });
      confidence = 0.72;
      status = 'warning';
    }

    // Simulate various validation scenarios
    if (fileName.includes('modelo200') || fileName.includes('m200') || fileName.includes('sociedades')) {
      // Check for common issues in Modelo 200
      if (extractedData.baseImponible && extractedData.cuotaIntegra) {
        const base = parseFloat(extractedData.baseImponible.replace(/[€,]/g, ''));
        const cuota = parseFloat(extractedData.cuotaIntegra.replace(/[€,]/g, ''));
        const expectedCuota = base * 0.25;

        if (Math.abs(cuota - expectedCuota) > 100) {
          issues.push({
            field: 'cuotaIntegra',
            severity: 'warning',
            message: 'El cálculo del impuesto puede ser incorrecto',
            suggestion: `Se esperan aproximadamente €${expectedCuota.toFixed(2)} aplicando el tipo general del 25%`,
          });
          confidence = 0.78;
          status = 'warning';
        }
      }

      // Check profit calculations (Página 1)
      if (extractedData.cifraNegocios && extractedData.costesVentas && extractedData.margenBruto) {
        const cifra = parseFloat(extractedData.cifraNegocios.replace(/[€,]/g, ''));
        const costes = parseFloat(extractedData.costesVentas.replace(/[€,]/g, ''));
        const margen = parseFloat(extractedData.margenBruto.replace(/[€,]/g, ''));
        const expectedMargen = cifra - costes;

        if (Math.abs(margen - expectedMargen) > 10) {
          issues.push({
            field: 'margenBruto',
            severity: 'error',
            message: 'Error en el cálculo del margen bruto',
            suggestion: `Cifra de negocios (€${cifra.toLocaleString()}) - Costes de ventas (€${costes.toLocaleString()}) debería ser €${expectedMargen.toLocaleString()}`,
          });
          confidence = 0.55;
          status = 'error';
        }
      }

      // Check operating result (Página 2)
      if (extractedData.margenBruto && extractedData.gastosGenerales && extractedData.resultadoExplotacion) {
        const margen = parseFloat(extractedData.margenBruto.replace(/[€,]/g, ''));
        const gastos = parseFloat(extractedData.gastosGenerales.replace(/[€,]/g, ''));
        const resultado = parseFloat(extractedData.resultadoExplotacion.replace(/[€,]/g, ''));
        const expectedResultado = margen - gastos;

        if (Math.abs(resultado - expectedResultado) > 10) {
          issues.push({
            field: 'resultadoExplotacion',
            severity: 'error',
            message: 'Discrepancia en el resultado de explotación',
            suggestion: `Margen bruto (€${margen.toLocaleString()}) - Gastos generales (€${gastos.toLocaleString()}) debería ser €${expectedResultado.toLocaleString()}`,
          });
          confidence = 0.60;
          status = 'error';
        }
      }

      // Check result before tax
      if (extractedData.resultadoExplotacion && extractedData.ingresosFinancieros && extractedData.gastosFinancieros && extractedData.resultadoAntesTax) {
        const explot = parseFloat(extractedData.resultadoExplotacion.replace(/[€,]/g, ''));
        const ingFin = parseFloat(extractedData.ingresosFinancieros.replace(/[€,]/g, ''));
        const gastFin = parseFloat(extractedData.gastosFinancieros.replace(/[€,]/g, ''));
        const rat = parseFloat(extractedData.resultadoAntesTax.replace(/[€,]/g, ''));
        const expectedRAT = explot + ingFin - gastFin;

        if (Math.abs(rat - expectedRAT) > 10) {
          issues.push({
            field: 'resultadoAntesTax',
            severity: 'error',
            message: 'Error en el resultado antes de impuestos',
            suggestion: `Resultado explotación + Ingresos financieros - Gastos financieros debería ser €${expectedRAT.toLocaleString()}`,
          });
          confidence = 0.58;
          status = 'error';
        }
      }

      // Check for missing required fields
      if (!extractedData.cif || extractedData.cif === 'No encontrado') {
        issues.push({
          field: 'cif',
          severity: 'error',
          message: 'El CIF de la empresa no se encontró o no es legible',
          suggestion: 'Verifique que el NIF/CIF sea visible en el documento',
        });
        confidence = 0.65;
        status = 'error';
      }
    }

    if (fileName.includes('cuentas') || fileName.includes('annual')) {
      // Validate balance sheet equation: Activo = Pasivo + Patrimonio
      if (extractedData.totalActivo && extractedData.patrimonioNeto && extractedData.pasivoCirculante) {
        const assets = parseFloat(extractedData.totalActivo.replace(/[€,]/g, ''));
        const equity = parseFloat(extractedData.patrimonioNeto.replace(/[€,]/g, ''));
        const liabilities = parseFloat(extractedData.pasivoCirculante.replace(/[€,]/g, ''));
        const expectedAssets = equity + liabilities;

        if (Math.abs(assets - expectedAssets) > 100) {
          issues.push({
            field: 'totalActivo',
            severity: 'error',
            message: 'El balance no cuadra',
            suggestion: `Activo (€${assets.toLocaleString()}) debería ser igual a Patrimonio (€${equity.toLocaleString()}) + Pasivo (€${liabilities.toLocaleString()}) = €${expectedAssets.toLocaleString()}`,
          });
          confidence = 0.62;
          status = 'error';
        }
      }

      // Check net current assets calculation
      if (extractedData.activoCirculante && extractedData.pasivoCirculante && extractedData.fondoManiobra) {
        const currentAssets = parseFloat(extractedData.activoCirculante.replace(/[€,]/g, ''));
        const currentLiabilities = parseFloat(extractedData.pasivoCirculante.replace(/[€,]/g, ''));
        const fondoManiobra = parseFloat(extractedData.fondoManiobra.replace(/[€,]/g, ''));
        const expectedFondo = currentAssets - currentLiabilities;

        if (Math.abs(fondoManiobra - expectedFondo) > 10) {
          issues.push({
            field: 'fondoManiobra',
            severity: 'error',
            message: 'Error en el cálculo del fondo de maniobra',
            suggestion: `Activo circulante (€${currentAssets.toLocaleString()}) - Pasivo circulante (€${currentLiabilities.toLocaleString()}) debería ser €${expectedFondo.toLocaleString()}`,
          });
          confidence = 0.65;
          status = 'error';
        }
      }

      // Check total assets calculation
      if (extractedData.activoFijo && extractedData.fondoManiobra && extractedData.totalActivo) {
        const activoFijo = parseFloat(extractedData.activoFijo.replace(/[€,]/g, ''));
        const fondoManiobra = parseFloat(extractedData.fondoManiobra.replace(/[€,]/g, ''));
        const totalActivo = parseFloat(extractedData.totalActivo.replace(/[€,]/g, ''));
        const expectedTotal = activoFijo + fondoManiobra;

        if (Math.abs(totalActivo - expectedTotal) > 10) {
          issues.push({
            field: 'totalActivo',
            severity: 'error',
            message: 'Discrepancia en el total del activo',
            suggestion: `Activo fijo (€${activoFijo.toLocaleString()}) + Fondo de maniobra (€${fondoManiobra.toLocaleString()}) debería ser €${expectedTotal.toLocaleString()}`,
          });
          confidence = 0.60;
          status = 'error';
        }
      }
    }

    // Random confidence variation for realism
    if (issues.length === 0) {
      confidence = 0.92 + Math.random() * 0.07; // 92-99% for clean documents
    }

    return {
      status,
      confidence,
      issues,
    };
  };

  const extractMockData = (file: File): Record<string, any> => {
    // Mock data extraction based on file name patterns
    const fileName = file.name.toLowerCase();

    if ((fileName.includes('modelo200') || fileName.includes('m200') || fileName.includes('ct600')) && fileName.includes('page1')) {
      return {
        documentType: 'Modelo 200 — Impuesto sobre Sociedades (Página 1)',
        razonSocial: 'TechStart SL',
        cif: 'No encontrado',
        ejercicioFiscalInicio: '01/01/2022',
        ejercicioFiscalFin: '31/12/2022',
        cifraNegocios: '€2.450.000',
        costesVentas: '€980.000',
        margenBruto: '€1.485.000', // GLITCH: debería ser €1.470.000 (cifra negocios - costes ventas)
        gastosGenerales: '€1.120.000',
      };
    } else if ((fileName.includes('modelo200') || fileName.includes('m200') || fileName.includes('ct600')) && fileName.includes('page2')) {
      return {
        documentType: 'Modelo 200 — Impuesto sobre Sociedades (Página 2)',
        margenBruto: '€1.485.000',
        gastosGenerales: '€1.120.000',
        resultadoExplotacion: '€355.000', // GLITCH: debería ser €365.000 (margen - gastos)
        ingresosFinancieros: '€12.500',
        gastosFinancieros: '€8.200',
        resultadoAntesTax: '€354.300', // GLITCH: debería ser €359.300
        amortizaciones: '€45.000',
        ajustesFiscales: '€52.000',
        baseImponible: '€330.800',
        tipoImpositivo: '25%',
        cuotaIntegra: '€62.852',
      };
    } else if ((fileName.includes('modelo200') || fileName.includes('m200') || fileName.includes('ct600')) && fileName.includes('page3')) {
      return {
        documentType: 'Modelo 200 — Impuesto sobre Sociedades (Página 3 — Resumen)',
        cuotaIntegra: '€62.852',
        deducciones: '€0',
        cuotaLiquida: '€62.852',
        retenciones: '€0',
        cuotaDiferencial: '€62.852',
        fechaIngreso: '25 de julio de 2023',
        plazoDeclaracion: '25 de julio de 2023',
        fechaFirma: '31/12/2022',
        firmadoPor: 'Alex Martín — Administrador',
      };
    } else if (fileName.includes('cuentas') || fileName.includes('accounts') || fileName.includes('annual')) {
      return {
        documentType: 'Cuentas Anuales — Balance de Situación',
        razonSocial: 'TechStart SL',
        ejercicioFin: '31 de diciembre de 2022',
        activoFijo: '€410.000',
        activoCirculante: '€950.000',
        pasivoCirculante: '€310.000',
        fondoManiobra: '€655.000', // GLITCH: debería ser €640.000 (activo circulante - pasivo circulante)
        totalActivo: '€1.050.000', // GLITCH: debería ser €1.065.000
        capitalSocial: '€100.000',
        reservas: '€950.000',
        patrimonioNeto: '€1.050.000',
      };
    } else {
      return {
        documentType: 'Documento Fiscal',
        nombreArchivo: file.name,
        tamanoArchivo: `${(file.size / 1024).toFixed(2)} KB`,
        fechaSubida: new Date().toLocaleDateString('es-ES'),
      };
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (selectedFile?.id === id) {
      setSelectedFile(files.length > 1 ? files[0] : null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getDocumentStatus = (requiredDoc: RequiredDocument) => {
    const matchingFiles = files.filter((file) => {
      const fileName = file.file.name.toLowerCase();
      return requiredDoc.keywords.some((keyword) => fileName.includes(keyword));
    });
    return {
      isPresent: matchingFiles.length > 0,
      files: matchingFiles,
    };
  };

  const handleEditField = (key: string, currentValue: string) => {
    setEditingField(key);
    setEditValue(currentValue);
  };

  const handleSaveEdit = (key: string) => {
    if (selectedFile && selectedFile.extractedData) {
      const updatedData = {
        ...selectedFile.extractedData,
        [key]: editValue,
      };
      
      setFiles((prev) =>
        prev.map((f) =>
          f.id === selectedFile.id
            ? { ...f, extractedData: updatedData }
            : f
        )
      );
      
      setSelectedFile({
        ...selectedFile,
        extractedData: updatedData,
      });
    }
    
    setEditingField(null);
    setEditValue('');
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setEditValue('');
  };

  const loadSampleDocuments = async () => {
    const sampleFiles = [
      { url: '/samples/uk-ct600-page1.svg', name: 'Modelo200-Impuesto-Sociedades-2022-Page1.pdf', type: 'image/svg+xml' },
      { url: '/samples/uk-ct600-page2.svg', name: 'Modelo200-Impuesto-Sociedades-2022-Page2.pdf', type: 'image/svg+xml' },
      { url: '/samples/uk-ct600-page3.svg', name: 'Modelo200-Impuesto-Sociedades-2022-Page3.pdf', type: 'image/svg+xml' },
      { url: '/samples/uk-accounts-summary.svg', name: 'Cuentas-Anuales-TechStart-SL-2022.pdf', type: 'image/svg+xml' },
    ];

    const loadedFiles: UploadedFile[] = [];

    for (const sample of sampleFiles) {
      try {
        const response = await fetch(sample.url);
        const blob = await response.blob();
        const file = new File([blob], sample.name, { type: sample.type });
        
        const id = `${Date.now()}-${Math.random()}`;
        
        // Create preview and wait for it to load
        const preview = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            resolve(e.target?.result as string);
          };
          reader.readAsDataURL(file);
        });

        // Check if this is the Annual Accounts file and add blurry validation
        const fileName = file.name.toLowerCase();
        const isAnnualAccounts = fileName.includes('cuentas-anuales-techcorp');
        
        const uploadedFile: UploadedFile = {
          id,
          file,
          preview: isAnnualAccounts ? '/samples/blurry-document-preview.svg' : preview,
          extractedData: extractMockData(file),
          validationStatus: isAnnualAccounts ? 'warning' : undefined,
          confidenceScore: isAnnualAccounts ? 0.72 : undefined,
          validationIssues: isAnnualAccounts ? [{
            field: 'imageQuality',
            severity: 'warning',
            message: 'Document appears blurry or low quality',
            suggestion: 'Please upload a higher quality scan for better accuracy',
          }] : undefined,
          aiProcessingComplete: isAnnualAccounts ? true : undefined,
        };

        loadedFiles.push(uploadedFile);
      } catch (error) {
        console.error('Error loading sample file:', error);
      }
    }

    setFiles(loadedFiles);
    if (loadedFiles.length > 0) {
      setSelectedFile(loadedFiles[0]);
    }
    setIsLoading(false);
  };

  // Auto-load sample documents on mount
  useEffect(() => {
    loadSampleDocuments();
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f4f0] dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {onNavigateBack && (
            <button
              onClick={onNavigateBack}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 dark:text-white mb-4 transition-colors"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Back to Design System</span>
              <span className="sm:hidden">Back</span>
            </button>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <button onClick={onNavigateBack} className="hover:opacity-80 transition-opacity">
                <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-8 sm:h-10 w-auto" />
              </button>
              <div className="hidden sm:block h-8 w-px bg-gray-300"></div>
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                {language === 'es' ? 'Declaración del Impuesto sobre Sociedades 2022-2023' : 'Corporate Income Tax Filing 2022-2023'}
              </h1>
            </div>

            {/* Theme & Language Toggle */}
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
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {language === 'es' ? 'Sube el Modelo 200, cuentas anuales y documentos de respaldo de la Agencia Tributaria' : 'Upload your Modelo 200, annual accounts, and supporting Agencia Tributaria documents'}
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-candosa-orange mx-auto mb-4"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Loading your documents...</p>
            </div>
          </div>
        ) : (
          // File list and preview layout
          <div className="space-y-6">
            {/* Compact Upload Section */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                'relative border border-dashed rounded-lg p-4 transition-colors',
                isDragging
                  ? 'border-candosa-orange/50 bg-candosa-orange/5 dark:bg-candosa-orange/20/20'
                  : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 hover:border-gray-400 dark:hover:border-gray-500'
              )}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Upload
                    className={cn(
                      'flex-shrink-0',
                      isDragging ? 'text-candosa-orange dark:text-candosa-orange/80' : 'text-gray-400 dark:text-gray-500'
                    )}
                    size={24}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Upload additional documents
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Drag & drop or click to browse • PDF, JPG, PNG
                    </p>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileInput}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Button variant="secondary" size="sm">
                    <Plus size={16} />
                    Browse
                  </Button>
                </div>
              </div>
            </div>

            {/* Mobile document list toggle */}
            <div className="lg:hidden mb-4">
              <Button
                variant="secondary"
                size="md"
                fullWidth
                onPress={() => setIsMobileNavOpen(!isMobileNavOpen)}
              >
                <Menu size={20} />
                {selectedFile ? selectedFile.file.name : 'View Documents'} ({files.length})
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left sidebar - Document Checklist */}
            <div className={cn(
              "lg:col-span-4",
              "lg:block",
              isMobileNavOpen ? "block" : "hidden"
            )}>
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Required Documents
                    </h2>
                    <div className="flex items-center gap-2">
                      <Badge variant="gray">
                        {REQUIRED_DOCUMENTS.filter((doc) => getDocumentStatus(doc).isPresent).length}/{REQUIRED_DOCUMENTS.length}
                      </Badge>
                      <button
                        onClick={() => setIsMobileNavOpen(false)}
                        className="lg:hidden p-1 hover:bg-gray-100 dark:bg-gray-800 rounded"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Upload all required documents
                  </p>
                </div>

                <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[calc(100vh-300px)] overflow-y-auto">
                  {REQUIRED_DOCUMENTS.map((requiredDoc) => {
                    const status = getDocumentStatus(requiredDoc);
                    
                    if (!status.isPresent) {
                      // Show missing document - clickable to show upload UI
                      return (
                        <button
                          key={requiredDoc.id}
                          onClick={() => {
                            setUploadingForDocument(requiredDoc.id);
                            setSelectedFile(null);
                            setIsMobileNavOpen(false);
                          }}
                          className={cn(
                            "w-full p-4 text-left transition-colors hover:bg-gray-100 dark:hover:bg-gray-700",
                            uploadingForDocument === requiredDoc.id && "bg-candosa-orange/5 dark:bg-candosa-orange/20/30"
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <div className={cn(
                              "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center",
                              uploadingForDocument === requiredDoc.id ? "bg-candosa-orange/10 dark:bg-candosa-orange/20" : "bg-gray-200 dark:bg-gray-700"
                            )}>
                              <Upload size={20} className={uploadingForDocument === requiredDoc.id ? "text-candosa-orange dark:text-candosa-orange/80" : "text-gray-400 dark:text-gray-500"} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className={cn(
                                  "text-sm font-semibold",
                                  uploadingForDocument === requiredDoc.id ? "text-candosa-orange dark:text-candosa-orange/70" : "text-gray-700 dark:text-gray-300"
                                )}>
                                  {requiredDoc.name}
                                </p>
                                <Badge variant="error" className="text-xs">Missing</Badge>
                              </div>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {requiredDoc.description}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    }
                    
                    // Show uploaded documents for this category
                    return status.files.map((uploadedFile) => {
                      const getValidationIcon = () => {
                        if (!uploadedFile.aiProcessingComplete) {
                          return <Loader2 size={16} className="text-candosa-orange animate-spin" />;
                        }
                        switch (uploadedFile.validationStatus) {
                          case 'verified':
                            return <CheckCircle size={16} className="text-success-600" />;
                          case 'warning':
                            return <AlertTriangle size={16} className="text-warning-600" />;
                          case 'error':
                            return <AlertCircle size={16} className="text-error-600" />;
                          default:
                            return null;
                        }
                      };

                      const getValidationBadge = () => {
                        if (!uploadedFile.aiProcessingComplete) {
                          return (
                            <Badge variant="primary" size="sm" className="mt-2 rounded-full">
                              <Sparkles size={12} className="mr-1" />
                              AI Processing...
                            </Badge>
                          );
                        }
                        switch (uploadedFile.validationStatus) {
                          case 'verified':
                            return (
                              <Badge variant="success" size="sm" className="mt-2 rounded-full">
                                <CheckCircle size={12} className="mr-1" />
                                Verified {uploadedFile.confidenceScore ? `${Math.round(uploadedFile.confidenceScore * 100)}%` : ''}
                              </Badge>
                            );
                          case 'warning':
                            // Check if it's a blurry image warning
                            const isBlurryImage = uploadedFile.validationIssues?.some(issue => issue.field === 'imageQuality');
                            return (
                              <Badge variant="warning" size="sm" className="mt-2 rounded-full">
                                <AlertTriangle size={12} className="mr-1" />
                                {isBlurryImage ? '(re-upload)' : 'Needs Review'}
                              </Badge>
                            );
                          case 'error':
                            return (
                              <Badge variant="error" size="sm" className="mt-2 rounded-full">
                                <AlertCircle size={12} className="mr-1" />
                                Issues Found
                              </Badge>
                            );
                          default:
                            return null;
                        }
                      };

                      return (
                        <button
                          key={uploadedFile.id}
                          onClick={() => {
                            setSelectedFile(uploadedFile);
                            setUploadingForDocument(null);
                            setIsMobileNavOpen(false);
                          }}
                          className={cn(
                            'w-full p-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700',
                            selectedFile?.id === uploadedFile.id && 'bg-candosa-orange/5 dark:bg-candosa-orange/20/30'
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={cn(
                                'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
                                selectedFile?.id === uploadedFile.id
                                  ? 'bg-candosa-orange/10 dark:bg-candosa-orange/20'
                                  : uploadedFile.validationStatus === 'verified'
                                  ? 'bg-success-100 dark:bg-success-900'
                                  : uploadedFile.validationStatus === 'warning'
                                  ? 'bg-warning-100 dark:bg-warning-900'
                                  : uploadedFile.validationStatus === 'error'
                                  ? 'bg-error-100 dark:bg-error-900'
                                  : 'bg-gray-100 dark:bg-gray-700'
                              )}
                            >
                              <FileText
                                size={20}
                                className={
                                  selectedFile?.id === uploadedFile.id
                                    ? 'text-candosa-orange'
                                    : uploadedFile.validationStatus === 'verified'
                                    ? 'text-success-600'
                                    : uploadedFile.validationStatus === 'warning'
                                    ? 'text-warning-600'
                                    : uploadedFile.validationStatus === 'error'
                                    ? 'text-error-600'
                                    : 'text-gray-600 dark:text-gray-400'
                                }
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {uploadedFile.file.name}
                                </p>
                                {getValidationIcon()}
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {formatFileSize(uploadedFile.file.size)}
                              </p>
                              {getValidationBadge()}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(uploadedFile.id);
                              }}
                              className="flex-shrink-0 p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            >
                              <X size={16} className="text-gray-500 dark:text-gray-400" />
                            </button>
                          </div>
                        </button>
                      );
                    });
                  })}
                </div>
              </div>
            </div>

            {/* Right content - Document preview */}
            <div className={cn(
              "lg:col-span-8",
              isMobileNavOpen ? "hidden lg:block" : "block"
            )}>
              {uploadingForDocument ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="p-6">
                    {(() => {
                      const doc = REQUIRED_DOCUMENTS.find(d => d.id === uploadingForDocument);
                      return (
                        <>
                          <div className="mb-6">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                              Upload {doc?.name}
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {doc?.description}
                            </p>
                          </div>

                          {/* Document Information */}
                          <div className="bg-candosa-orange/5 dark:bg-candosa-orange/20/20 border border-candosa-orange/20 dark:border-candosa-orange/20 rounded-lg p-4 mb-6">
                            <div className="flex items-start justify-between mb-3">
                              <h3 className="text-sm font-semibold text-candosa-orange dark:text-candosa-orange/70">
                                About this document
                              </h3>

                            </div>
                            <div className="space-y-3">
                              <div>
                                <p className="text-xs font-semibold text-candosa-orange mb-1">What it is:</p>
                                <p className="text-sm text-candosa-orange">{doc?.purpose}</p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-candosa-orange mb-1">Where to find it:</p>
                                <p className="text-sm text-candosa-orange">{doc?.whereToFind}</p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-candosa-orange mb-1">Source:</p>
                                <p className="text-sm text-candosa-orange">{doc?.source}</p>
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    })()}

                    {/* Upload area */}
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={cn(
                        'border-2 border-dashed rounded-xl p-12 text-center transition-colors',
                        isDragging
                          ? 'border-candosa-orange/50 bg-candosa-orange/5'
                          : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                      )}
                    >
                      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Drop your file here
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        or click to browse from your computer
                      </p>
                      <div className="relative inline-block">
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.png,.jpg,.jpeg,.svg"
                          onChange={handleFileInput}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Button variant="primary" size="md">
                          <Plus size={16} />
                          Choose Files
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
                        Supported formats: PDF, PNG, JPG, SVG
                      </p>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <Button 
                        variant="secondary" 
                        size="md"
                        onPress={() => setUploadingForDocument(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              ) : selectedFile ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  {/* Preview header */}
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">
                          {selectedFile.file.name}
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {selectedFile.extractedData?.documentType || 'Tax Document'}
                        </p>
                      </div>
                      <Button variant="secondary" size="sm" className="w-full sm:w-auto">
                        <Download size={16} />
                        Download
                      </Button>
                    </div>

                    {/* AI Validation Status Banner */}
                    {selectedFile.aiProcessingComplete && selectedFile.validationStatus && (
                      <div className="mt-4">
                        {selectedFile.validationStatus === 'verified' && (
                          <div className="bg-success-50 border border-success-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <CheckCircle size={20} className="text-success-600 flex-shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <h4 className="text-sm font-semibold text-success-900 mb-1">
                                  Document Verified by AI
                                </h4>
                                <p className="text-sm text-success-800">
                                  Confidence: {selectedFile.confidenceScore ? `${Math.round(selectedFile.confidenceScore * 100)}%` : 'High'} - 
                                  All extracted data appears accurate and complete.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {selectedFile.validationStatus === 'warning' && selectedFile.validationIssues && (
                          <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <AlertTriangle size={20} className="text-warning-600 flex-shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <h4 className="text-sm font-semibold text-warning-900 mb-1">
                                  Review Recommended
                                </h4>
                                <p className="text-sm text-warning-800 mb-3">
                                  AI detected {selectedFile.validationIssues.length} potential {selectedFile.validationIssues.length === 1 ? 'issue' : 'issues'} that may need your attention.
                                </p>
                                <div className="space-y-2">
                                  {selectedFile.validationIssues.map((issue, idx) => (
                                    <div key={idx} className="bg-white dark:bg-gray-800 rounded p-3 border border-warning-200">
                                      <p className="text-sm font-medium text-warning-900 mb-1">
                                        {issue.field}: {issue.message}
                                      </p>
                                      {issue.suggestion && (
                                        <p className="text-xs text-warning-700 mb-2">
                                          💡 {issue.suggestion}
                                        </p>
                                      )}
                                      {issue.field === 'imageQuality' && (
                                        <label className="inline-block">
                                          <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg,.png"
                                            className="hidden"
                                            onChange={(e) => {
                                              const file = e.target.files?.[0];
                                              if (file && selectedFile) {
                                                removeFile(selectedFile.id);
                                                handleFiles([file]);
                                              }
                                            }}
                                          />
                                          <span className="text-xs text-candosa-orange hover:text-candosa-orange font-medium cursor-pointer underline">
                                            → Re-upload document
                                          </span>
                                        </label>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {selectedFile.validationStatus === 'error' && selectedFile.validationIssues && (
                          <div className="bg-error-50 border border-error-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <AlertCircle size={20} className="text-error-600 flex-shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <h4 className="text-sm font-semibold text-error-900 mb-1">
                                  Issues Found
                                </h4>
                                <p className="text-sm text-error-800 mb-3">
                                  AI found {selectedFile.validationIssues.length} critical {selectedFile.validationIssues.length === 1 ? 'issue' : 'issues'} that must be resolved.
                                </p>
                                <div className="space-y-2">
                                  {selectedFile.validationIssues.map((issue, idx) => (
                                    <div key={idx} className="bg-white dark:bg-gray-800 rounded p-3 border border-error-200">
                                      <p className="text-sm font-medium text-error-900 mb-1">
                                        {issue.field}: {issue.message}
                                      </p>
                                      {issue.suggestion && (
                                        <p className="text-xs text-error-700">
                                          💡 {issue.suggestion}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {selectedFile.validationStatus === 'processing' && (
                          <div className="bg-candosa-orange/5 border border-candosa-orange/20 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <Loader2 size={20} className="text-candosa-orange flex-shrink-0 mt-0.5 animate-spin" />
                              <div className="flex-1">
                                <h4 className="text-sm font-semibold text-candosa-orange mb-1">
                                  AI Processing Document...
                                </h4>
                                <p className="text-sm text-candosa-orange">
                                  Extracting data and validating accuracy. This usually takes a few seconds.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tabs */}
                    <div className="flex gap-1 mt-4 border-b border-gray-200 dark:border-gray-700 -mb-px">
                      <button
                        onClick={() => setActiveTab('original')}
                        className={cn(
                          'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                          activeTab === 'original'
                            ? 'border-candosa-orange text-candosa-orange dark:border-candosa-orange/50 dark:text-candosa-orange/80'
                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                        )}
                      >
                        Original Document
                      </button>
                      <button
                        onClick={() => setActiveTab('data')}
                        className={cn(
                          'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                          activeTab === 'data'
                            ? 'border-candosa-orange text-candosa-orange dark:border-candosa-orange/50 dark:text-candosa-orange/80'
                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                        )}
                      >
                        Extracted Data
                      </button>
                    </div>
                  </div>

                  {/* Preview content */}
                  <div className="p-6 max-h-[calc(100vh-400px)] overflow-y-auto">
                    {activeTab === 'original' ? (
                      <div className="space-y-4">
                        {selectedFile.preview ? (
                          selectedFile.file.type === 'application/pdf' ? (
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 relative">
                              <iframe
                                src={selectedFile.preview}
                                className={cn(
                                  "w-full h-[600px] rounded-lg border border-gray-200 dark:border-gray-700 bg-white",
                                  selectedFile.validationIssues?.some(issue => issue.field === 'imageQuality') && "blur-sm"
                                )}
                                title={selectedFile.file.name}
                              />
                              {selectedFile.validationIssues?.some(issue => issue.field === 'imageQuality') && (
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                  <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-6 max-w-md border-2 border-warning-300 pointer-events-auto">
                                    <div className="flex items-start gap-3 mb-4">
                                      <AlertTriangle className="text-warning-600 flex-shrink-0" size={24} />
                                      <div>
                                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Blurry Image Detected</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                          This document appears to be low quality or blurry. Please upload a higher resolution scan for better accuracy.
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex gap-2">
                                      <label className="flex-1">
                                        <input
                                          type="file"
                                          accept=".pdf,.jpg,.jpeg,.png"
                                          className="hidden"
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file && selectedFile) {
                                              removeFile(selectedFile.id);
                                              handleFiles([file]);
                                            }
                                          }}
                                        />
                                        <div
                                          onClick={(e) => {
                                            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                            input?.click();
                                          }}
                                          className="cursor-pointer w-full px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                                        >
                                          <Upload size={14} />
                                          <span>Retake / Re-upload</span>
                                        </div>
                                      </label>
                                      <button
                                        onClick={() => {
                                          if (selectedFile) {
                                            setFiles(prev => prev.map(f => 
                                              f.id === selectedFile.id 
                                                ? { ...f, validationIssues: f.validationIssues?.filter(issue => issue.field !== 'imageQuality'), validationStatus: 'verified' }
                                                : f
                                            ));
                                          }
                                        }}
                                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors"
                                      >
                                        Keep Anyway
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 relative">
                              <img
                                src={selectedFile.preview}
                                alt={selectedFile.file.name}
                                className={cn(
                                  "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white",
                                  selectedFile.validationIssues?.some(issue => issue.field === 'imageQuality') && "blur-sm"
                                )}
                              />
                              {selectedFile.validationIssues?.some(issue => issue.field === 'imageQuality') && (
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                  <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-6 max-w-md border-2 border-warning-300 pointer-events-auto">
                                    <div className="flex items-start gap-3 mb-4">
                                      <AlertTriangle className="text-warning-600 flex-shrink-0" size={24} />
                                      <div>
                                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Blurry Image Detected</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                          This document appears to be low quality or blurry. Please upload a higher resolution scan for better accuracy.
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex gap-2">
                                      <label className="flex-1">
                                        <input
                                          type="file"
                                          accept=".pdf,.jpg,.jpeg,.png"
                                          className="hidden"
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file && selectedFile) {
                                              removeFile(selectedFile.id);
                                              handleFiles([file]);
                                            }
                                          }}
                                        />
                                        <div
                                          onClick={(e) => {
                                            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                            input?.click();
                                          }}
                                          className="cursor-pointer w-full px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                                        >
                                          <Upload size={14} />
                                          <span>Retake / Re-upload</span>
                                        </div>
                                      </label>
                                      <button
                                        onClick={() => {
                                          if (selectedFile) {
                                            setFiles(prev => prev.map(f => 
                                              f.id === selectedFile.id 
                                                ? { ...f, validationIssues: f.validationIssues?.filter(issue => issue.field !== 'imageQuality'), validationStatus: 'verified' }
                                                : f
                                            ));
                                          }
                                        }}
                                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors"
                                      >
                                        Keep Anyway
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        ) : (
                          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
                            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Preview not available for this file type.
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {selectedFile.extractedData ? (
                          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                              Extracted Information
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                              Hover over any value to edit
                            </p>
                            <dl className="space-y-3">
                              {Object.entries(selectedFile.extractedData).map(
                                ([key, value]) => {
                                  // Find if this field has a validation issue
                                  const fieldIssue = selectedFile.validationIssues?.find(
                                    issue => issue.field.toLowerCase() === key.toLowerCase()
                                  );
                                  
                                  return (
                                    <div
                                      key={key}
                                      className={cn(
                                        "flex items-start justify-between py-2 border-b last:border-0 group",
                                        fieldIssue?.severity === 'error'
                                          ? 'bg-error-50 dark:bg-error-900/20 border-error-200 dark:border-error-800 px-3 rounded-lg'
                                          : fieldIssue?.severity === 'warning'
                                          ? 'bg-warning-50 dark:bg-warning-900/20 border-warning-200 dark:border-warning-800 px-3 rounded-lg'
                                          : 'border-gray-200 dark:border-gray-700'
                                      )}
                                    >
                                      <div className="flex-1">
                                        <dt className={cn(
                                          "text-sm font-medium capitalize flex items-center gap-2",
                                          fieldIssue?.severity === 'error'
                                            ? 'text-error-900 dark:text-error-200'
                                            : fieldIssue?.severity === 'warning'
                                            ? 'text-warning-900 dark:text-warning-200'
                                            : 'text-gray-600 dark:text-gray-400'
                                        )}>
                                          {fieldIssue && (
                                            fieldIssue.severity === 'error' 
                                              ? <AlertCircle size={16} className="text-error-600" />
                                              : <AlertTriangle size={16} className="text-warning-600" />
                                          )}
                                          {key.replace(/([A-Z])/g, ' $1').trim()}
                                        </dt>
                                        {fieldIssue && (
                                          <div className={cn(
                                            "text-xs mt-1",
                                            fieldIssue.severity === 'error' ? 'text-error-700' : 'text-warning-700'
                                          )}>
                                            <p className="font-medium">{fieldIssue.message}</p>
                                            {fieldIssue.suggestion && (
                                              <p className="mt-0.5 opacity-90">💡 {fieldIssue.suggestion}</p>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                      <dd className="text-sm font-semibold text-right flex-1 ml-4 text-gray-900 dark:text-white">
                                        {editingField === key ? (
                                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                          <input
                                            type="text"
                                            value={editValue}
                                            onChange={(e) => setEditValue(e.target.value)}
                                            className="flex-1 px-3 py-1.5 text-sm border border-candosa-orange/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-candosa-orange"
                                            autoFocus
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') handleSaveEdit(key);
                                              if (e.key === 'Escape') handleCancelEdit();
                                            }}
                                          />
                                          <div className="flex gap-2">
                                            <Button
                                              variant="primary"
                                              size="sm"
                                              onPress={() => handleSaveEdit(key)}
                                              fullWidth
                                              className="sm:w-auto"
                                            >
                                              Save
                                            </Button>
                                            <Button
                                              variant="secondary"
                                              size="sm"
                                              onPress={handleCancelEdit}
                                              fullWidth
                                              className="sm:w-auto"
                                            >
                                              Cancel
                                            </Button>
                                          </div>
                                        </div>
                                      ) : (
                                        <button
                                          onClick={() => handleEditField(key, value as string)}
                                          className="w-full text-right hover:bg-white dark:hover:bg-gray-800 hover:px-3 hover:py-1.5 hover:rounded-lg hover:border hover:border-gray-300 dark:hover:border-gray-600 transition-all cursor-text text-gray-900 dark:text-white"
                                        >
                                          {value}
                                        </button>
                                      )}
                                    </dd>
                                  </div>
                                  );
                                }
                              )}
                            </dl>
                          </div>
                        ) : (
                          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-12 text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              No data extracted from this document yet.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
                  <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Select a document from the list to preview
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-8 flex justify-end">
            <Button 
              variant="primary" 
              size="lg" 
              fullWidth 
              className="sm:w-auto"
              onPress={() => window.location.href = '/tax-filing/review'}
            >
              Continue to Review
              <ChevronRight size={20} />
            </Button>
          </div>
        </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-gray-800 mt-12 sm:mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <img src={theme === 'dark' ? candosaLogoDark : candosaLogo} alt="Candosa" className="h-5 sm:h-6 w-auto" />
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                © 2024 Candosa. All rights reserved.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <a href="#" className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                Help & Support
              </a>
            </div>
          </div>
        </div>
      </footer>
      
      {/* Bottom padding spacer */}
      <div className="h-[100px]"></div>
    </div>
  );
};

export default TaxFilingPage;
