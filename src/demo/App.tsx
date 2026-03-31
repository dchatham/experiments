import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mail, Search, Bell, FileText, Home,
  Check, X, AlertCircle, Info, Star, Heart, Download, Upload,
  Settings, User, Calendar, Clock, MapPin, Phone, Zap, Shield,
  TrendingUp, Package, CreditCard, ShoppingCart, Eye, Edit,
  Trash2, Plus, Minus, ArrowRight, ArrowLeft, ExternalLink
} from 'lucide-react';
import {
  Button,
  Input,
  Badge,
  Avatar,
  Checkbox,
  Toggle,
  Alert,
  Modal,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Tabs,
  TabsList,
  TabItem,
  TabContent,
  Breadcrumb,
  Pagination,
  Typography,
  ThemeToggle,
  CommandPalette,
} from '../components';
import { TaxFilingPage } from '../pages/TaxFiling';
import { TaxFilingReviewPage } from '../pages/TaxFilingReview';
import { LandingPage } from '../pages/LandingPage';
import { LandingPageWhatsappV2 } from '../pages/LandingPageWhatsappV2';
import { LandingPageWhatsappV3 } from '../pages/LandingPageWhatsappV3';
import { LandingPageWhatsappV4 } from '../pages/LandingPageWhatsappV4';
import { ManagerDashboardV2 } from '../pages/ManagerDashboardV2';
import { Messages } from '../pages/Messages';
import { CustomerDetail } from '../pages/CustomerDetail';
import { DesignSystem } from '../pages/DesignSystem';
import { FlowsPage } from '../pages/FlowsPage';
import { PageTracker } from '../pages/PageTracker';
import { CustomerDashboard } from '../pages/CustomerDashboard';
import { ComplianceService } from '../pages/services/ComplianceService';
import { AccountingService } from '../pages/services/AccountingService';
import { InsuranceService } from '../pages/services/InsuranceService';
import { EInvoicingService } from '../pages/services/EInvoicingService';
import { AffiliatesService } from '../pages/services/AffiliatesService';
import { BusinessProfile } from '../pages/BusinessProfile';
import { AccountSettings } from '../pages/AccountSettings';
import { CandosaHomePage } from '../pages/CandosaHomePage';
import { HomePageSpain } from '../pages/HomePageSpain';
import { WhatsAppSimPage } from '../pages/WhatsAppSimPage';
import { TikTokAdPage } from '../pages/TikTokAdPage';
import { SignInPage } from '../pages/SignInPage';
import { VapiCallPage } from '../pages/VapiCallPage';
import { InvoiceReconciliation } from '../pages/InvoiceReconciliation';
import { SoftOnboardingPage } from '../pages/onboarding-soft/SoftOnboardingPage';
import { OnboardingPage } from '../pages/onboarding/OnboardingPage';
import { SociosPage } from '../pages/onboarding/SociosPage';
import { OnboardingMapPage } from '../pages/onboarding/OnboardingMapPage';
import { OnboardingWhatsAppPage } from '../pages/onboarding-whatsapp/OnboardingWhatsAppPage';
import { NotificationJourneyMap } from '../pages/NotificationJourneyMap';
import { GestorChurnedClients } from '../pages/GestorChurnedClients';
import { TaxObligations } from '../pages/TaxObligations';
import { ClientProfile } from '../pages/admin/ClientProfile';
import { ActivityAI } from '../pages/onboarding/ActivityAI';
import { QuarterlyWorkflow } from '../pages/QuarterlyWorkflow';
import { CustomerQuarterlyPortal } from '../pages/CustomerQuarterlyPortal';
import { QuarterlyNotifSimPage } from '../pages/QuarterlyNotifSimPage';
import { WhatsAppOnboardingPage } from '../pages/WhatsAppOnboardingPage';
import { WhatsAppSeamlessPage } from '../pages/WhatsAppSeamlessPage';
import { ManagerDashboardV3 } from '../pages/ManagerDashboardV3';
import { BankReconciliation } from '../pages/BankReconciliation';
import { MagicLinkPage } from '../pages/missing/MagicLinkPage';
import { MagicLinkErrorPage } from '../pages/missing/MagicLinkErrorPage';
import { ContractSignPage } from '../pages/missing/ContractSignPage';
import { OnboardingPaymentPage } from '../pages/missing/OnboardingPaymentPage';
import { OnboardingDonePage } from '../pages/missing/OnboardingDonePage';
import { PricingPage } from '../pages/missing/PricingPage';
import { NotifPrefsPage } from '../pages/missing/NotifPrefsPage';
import { DocPortalPage } from '../pages/missing/DocPortalPage';
import { DocUploadPage } from '../pages/missing/DocUploadPage';
import { DocReplacePage } from '../pages/missing/DocReplacePage';
import { ClientTasksPage } from '../pages/missing/ClientTasksPage';
import { FiveHundredClientPage } from '../pages/missing/FiveHundredClientPage';
import { GovNotifsPage } from '../pages/missing/GovNotifsPage';
import { FailedPaymentClientPage } from '../pages/missing/FailedPaymentClientPage';
import { AdhocPurchasePage } from '../pages/missing/AdhocPurchasePage';
import { GestorHomePage } from '../pages/missing/GestorHomePage';
import { ClientListPage } from '../pages/missing/ClientListPage';
import { AssignationPage } from '../pages/missing/AssignationPage';
import { DocQueuePage } from '../pages/missing/DocQueuePage';
import { OcrReviewPage } from '../pages/missing/OcrReviewPage';
import { ExcludeDocPage } from '../pages/missing/ExcludeDocPage';
import { TaskInboxPage } from '../pages/missing/TaskInboxPage';
import { AuditPage } from '../pages/missing/AuditPage';
import { GrantsPage } from '../pages/missing/GrantsPage';
import { FiveHundredBackofficePage } from '../pages/missing/FiveHundredBackofficePage';
import { FailedPaymentsAdminPage } from '../pages/missing/FailedPaymentsAdminPage';
import { AdhocChargePage } from '../pages/missing/AdhocChargePage';
import { CustomerDetailV2 } from '../pages/CustomerDetailV2';
import { CustomerDetailV3 } from '../pages/CustomerDetailV3';
import { ClientInvoiceUpload } from '../pages/ClientInvoiceUpload';

function DemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const location = useLocation();

  useEffect(() => {
    document.title = 'Candosa Design System';
  }, [location]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-candosa-cream-light to-candosa-cream dark:from-gray-900 dark:to-gray-950">
      <header className="border-b border-gray-100 dark:border-gray-700 sticky top-0 z-40 bg-gradient-to-b from-candosa-cream-light to-candosa-cream dark:from-gray-900 dark:to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Candosa Design System</h1>
              <nav className="hidden md:flex gap-6">
                <Link
                  to="/"
                  className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white flex items-center gap-2"
                >
                  <Home size={16} />
                  Components
                </Link>
                <Link
                  to="/tax-filing"
                  className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white flex items-center gap-2"
                >
                  <FileText size={16} />
                  Tax Filing Demo
                </Link>
                <a href="#tokens" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                  Design Tokens
                </a>
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Button variant="secondary" size="sm">
                <Bell size={16} />
              </Button>
              <Avatar size="sm" src="https://i.pravatar.cc/150?img=1" alt="User" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '#' },
              { label: 'Components', href: '#' },
              { label: 'Demo' },
            ]}
          />
        </div>

        <div className="space-y-12">
          <section>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome to Candosa Design System</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 dark:text-gray-400 mb-8">
              A modern, accessible React component library built with React Aria and Tailwind CSS.
            </p>
          </section>

          {/* Philosophy Section */}
          <section id="philosophy" className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Hero Section with Fox */}
              <div className="relative bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 p-12">
                <div className="flex items-center justify-between gap-8">
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                      The Core Approach
                    </h2>
                    <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                      <span className="font-semibold">Tenets &gt; Principles:</span>{' '}
                      Unlike generic principles, tenets are specific, defensible, and used to settle debates.
                    </p>
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      <span className="font-semibold">Philosophy:</span>{' '}
                      The goal is to move from broad principles to a functional philosophy.
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <div className="w-48 h-48 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-800 dark:to-amber-800 flex items-center justify-center text-8xl">
                      🦊
                    </div>
                  </div>
                </div>
              </div>

              {/* Tenets Grid */}
              <div className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  The 7 Tie-Breakers
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  When faced with two paths, our design philosophy chooses:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-lg">
                        1
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Distribution over Centralization
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Place features in multiple contexts where needed rather than one single location.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-lg">
                        2
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Opt-in Complexity
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Keep the core experience simple and let users choose to access advanced power.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-lg">
                        3
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          System Truth
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Show how the system actually works instead of hiding complexity behind a "fake" simple interface.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-lg">
                        4
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Anticipation
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Predict and surface what the user needs next based on context instead of waiting for them to ask.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-lg">
                        5
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Deliberate Friction
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Make important or rare actions feel significant by adding intentional friction.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-lg">
                        6
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Customization
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Prioritize personal ownership and unique setups over a "one-size-fits-all" model.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-lg">
                        7
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Clarity over Speed
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Wait to ship a feature until the experience is refined and clear.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border-t border-gray-200 dark:border-gray-700 p-6">
                <p className="text-center text-sm text-gray-700 dark:text-gray-300">
                  Use these tie-breakers in meetings to settle design debates and maintain consistency.
                </p>
              </div>
            </div>
          </section>

          <section id="typography" className="mb-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Typography</h3>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Headings & Display</h4>
              <div className="space-y-4">
                <div>
                  <Typography variant="display" className="text-gray-900">
                    Display Text
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">60px / 72pt - Display</p>
                </div>
                <div>
                  <Typography variant="h1" className="text-gray-900">
                    Heading 1
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">48px / 56pt - H1</p>
                </div>
                <div>
                  <Typography variant="h2" className="text-gray-900">
                    Heading 2
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">36px / 44pt - H2</p>
                </div>
                <div>
                  <Typography variant="h3" className="text-gray-900">
                    Heading 3
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">30px / 38pt - H3</p>
                </div>
                <div>
                  <Typography variant="h4" className="text-gray-900">
                    Heading 4
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">24px / 32pt - H4</p>
                </div>
                <div>
                  <Typography variant="h5" className="text-gray-900">
                    Heading 5
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">20px / 30pt - H5</p>
                </div>
                <div>
                  <Typography variant="h6" className="text-gray-900">
                    Heading 6
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">18px / 28pt - H6</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Body Text</h4>
              <div className="space-y-4">
                <div>
                  <Typography variant="body" className="text-gray-900">
                    Regular body text - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">16px / 24pt - Body</p>
                </div>
                <div>
                  <Typography variant="body-sm" className="text-gray-900">
                    Small body text - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">14px / 20pt - Body Small</p>
                </div>
                <div>
                  <Typography variant="caption" className="text-gray-600 dark:text-gray-400">
                    Caption text - The quick brown fox jumps over the lazy dog.
                  </Typography>
                  <p className="text-xs text-gray-500 mt-1">12px / 16pt - Caption</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Font Weights</h4>
              <div className="space-y-3">
                <Typography variant="body" weight="light" className="text-gray-900">
                  Light (300) - The quick brown fox jumps over the lazy dog.
                </Typography>
                <Typography variant="body" weight="regular" className="text-gray-900">
                  Regular (400) - The quick brown fox jumps over the lazy dog.
                </Typography>
                <Typography variant="body" weight="medium" className="text-gray-900">
                  Medium (500) - The quick brown fox jumps over the lazy dog.
                </Typography>
                <Typography variant="body" weight="semibold" className="text-gray-900">
                  Semibold (600) - The quick brown fox jumps over the lazy dog.
                </Typography>
                <Typography variant="body" weight="bold" className="text-gray-900">
                  Bold (700) - The quick brown fox jumps over the lazy dog.
                </Typography>
                <Typography variant="body" weight="extrabold" className="text-gray-900">
                  Extra Bold (800) - The quick brown fox jumps over the lazy dog.
                </Typography>
              </div>
            </div>
          </section>

          <section id="icons" className="mb-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Icons</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              We use <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-700 underline">Lucide React</a> - 
              a beautiful, consistent icon library with 1000+ icons. All icons are customizable with size, color, and stroke width.
            </p>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Icon Sizes</h4>
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Star size={16} className="text-gray-700" />
                  <span className="text-xs text-gray-500">16px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Star size={20} className="text-gray-700" />
                  <span className="text-xs text-gray-500">20px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Star size={24} className="text-gray-700" />
                  <span className="text-xs text-gray-500">24px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Star size={32} className="text-gray-700" />
                  <span className="text-xs text-gray-500">32px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Star size={48} className="text-gray-700" />
                  <span className="text-xs text-gray-500">48px</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Common Icons</h4>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-6">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Check size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Check</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <X size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">X</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <AlertCircle size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Alert</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Info size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Info</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Star size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Star</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Heart size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Heart</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Download size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Download</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Upload size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Upload</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Settings size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Settings</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <User size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">User</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Calendar size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Calendar</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Clock size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Clock</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <MapPin size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">MapPin</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Phone size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Phone</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Mail size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Mail</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Search size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Search</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Zap size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Zap</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Shield size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Shield</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <TrendingUp size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Trending</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Package size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Package</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <CreditCard size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Card</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <ShoppingCart size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Cart</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Eye size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Eye</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Edit size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Edit</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Trash2 size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Trash</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Plus size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Plus</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <Minus size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Minus</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowRight size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Right</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">Left</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-lg hover:bg-gray-100 transition-colors">
                    <ExternalLink size={24} className="text-gray-700" />
                  </div>
                  <span className="text-xs text-gray-500">External</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Icon Colors</h4>
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Heart size={32} className="text-gray-700" />
                  <span className="text-xs text-gray-500">Default</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Heart size={32} className="text-primary-600" />
                  <span className="text-xs text-gray-500">Primary</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Heart size={32} className="text-success-600" />
                  <span className="text-xs text-gray-500">Success</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Heart size={32} className="text-warning-600" />
                  <span className="text-xs text-gray-500">Warning</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Heart size={32} className="text-error-600" />
                  <span className="text-xs text-gray-500">Error</span>
                </div>
              </div>
            </div>
          </section>

          <section id="components">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Base Components</h3>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Buttons</h4>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary Button</Button>
                <Button variant="secondary">Secondary Button</Button>
                <Button variant="tertiary">Tertiary Button</Button>
                <Button variant="link">Link Button</Button>
                <Button variant="destructive">Destructive Button</Button>
              </div>
              <div className="flex flex-wrap gap-3 mt-4">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button size="xl">Extra Large</Button>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Inputs</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Email"
                  placeholder="Enter your email"
                  type="email"
                  leftIcon={<Mail size={16} />}
                />
                <Input
                  label="Search"
                  placeholder="Search..."
                  leftIcon={<Search size={16} />}
                />
                <Input
                  label="With Error"
                  placeholder="Enter value"
                  error="This field is required"
                />
                <Input
                  label="With Helper Text"
                  placeholder="Enter value"
                  helperText="This is a helper text"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Badges</h4>
              <div className="flex flex-wrap gap-3">
                <Badge variant="primary">Primary</Badge>
                <Badge variant="gray">Gray</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="primary" dot>With Dot</Badge>
                <Badge variant="success" outline>Outline</Badge>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Avatars</h4>
              <div className="flex flex-wrap items-center gap-4">
                <Avatar size="xs" initials="XS" />
                <Avatar size="sm" initials="SM" />
                <Avatar size="md" initials="MD" status="online" />
                <Avatar size="lg" initials="LG" status="away" />
                <Avatar size="xl" initials="XL" status="busy" />
                <Avatar size="2xl" initials="2XL" />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Checkboxes & Toggles</h4>
              <div className="space-y-4">
                <Checkbox label="Accept terms and conditions" />
                <Checkbox label="Subscribe to newsletter" description="Get updates about new features" />
                <Toggle label="Enable notifications" />
                <Toggle label="Dark mode" description="Switch to dark theme" />
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Application UI Components</h3>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Alerts</h4>
              <div className="space-y-4">
                <Alert variant="info" title="Information">
                  This is an informational alert message.
                </Alert>
                <Alert variant="success" title="Success" onClose={() => {}}>
                  Your changes have been saved successfully.
                </Alert>
                <Alert variant="warning" title="Warning">
                  Please review your information before submitting.
                </Alert>
                <Alert variant="error" title="Error" onClose={() => {}}>
                  An error occurred while processing your request.
                </Alert>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Modal</h4>
              <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
              <Modal
                isOpen={isModalOpen}
                onOpenChange={setIsModalOpen}
                title="Example Modal"
                description="This is a modal dialog example"
                size="md"
              >
                <div className="space-y-4">
                  <p className="text-gray-600 dark:text-gray-400">
                    This is the modal content. You can put any content here including forms, images, or other components.
                  </p>
                  <div className="flex justify-end gap-3">
                    <Button variant="secondary" onPress={() => setIsModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button variant="primary" onPress={() => setIsModalOpen(false)}>
                      Confirm
                    </Button>
                  </div>
                </div>
              </Modal>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tabs</h4>
              <Tabs defaultSelectedKey="overview">
                <TabsList variant="line">
                  <TabItem id="overview" variant="line">Overview</TabItem>
                  <TabItem id="analytics" variant="line">Analytics</TabItem>
                  <TabItem id="settings" variant="line">Settings</TabItem>
                </TabsList>
                <TabContent id="overview">
                  <p className="text-gray-600 dark:text-gray-400">Overview content goes here.</p>
                </TabContent>
                <TabContent id="analytics">
                  <p className="text-gray-600 dark:text-gray-400">Analytics content goes here.</p>
                </TabContent>
                <TabContent id="settings">
                  <p className="text-gray-600 dark:text-gray-400">Settings content goes here.</p>
                </TabContent>
              </Tabs>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Table</h4>
              <Table striped hoverable>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>John Doe</TableCell>
                    <TableCell>john@example.com</TableCell>
                    <TableCell>Admin</TableCell>
                    <TableCell><Badge variant="success">Active</Badge></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Jane Smith</TableCell>
                    <TableCell>jane@example.com</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell><Badge variant="success">Active</Badge></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Bob Johnson</TableCell>
                    <TableCell>bob@example.com</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell><Badge variant="gray">Inactive</Badge></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pagination</h4>
              <Pagination
                currentPage={currentPage}
                totalPages={10}
                onPageChange={setCurrentPage}
              />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Gradients</h4>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Primary Gradient */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Primary</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#53B1FD'}}></div>
                    <span>#53B1FD</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#1570EF'}}></div>
                    <span>#1570EF</span>
                  </div>
                </div>

                {/* Success Gradient */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-success-400 to-success-600 shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Success</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#32D583'}}></div>
                    <span>#32D583</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#039855'}}></div>
                    <span>#039855</span>
                  </div>
                </div>

                {/* Warning Gradient */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-warning-400 to-warning-600 shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Warning</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#FDB022'}}></div>
                    <span>#FDB022</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#DC6803'}}></div>
                    <span>#DC6803</span>
                  </div>
                </div>

                {/* Error Gradient */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-error-400 to-error-600 shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Error</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#F97066'}}></div>
                    <span>#F97066</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D92D20'}}></div>
                    <span>#D92D20</span>
                  </div>
                </div>

                {/* Gray Gradient */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-gray-300 to-gray-500 shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Gray</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D0D5DD'}}></div>
                    <span>#D0D5DD</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#667085'}}></div>
                    <span>#667085</span>
                  </div>
                </div>

                {/* Subtle Primary */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-primary-100 to-primary-200 shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Subtle Primary</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D1E9FF'}}></div>
                    <span>#D1E9FF</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#B2DDFF'}}></div>
                    <span>#B2DDFF</span>
                  </div>
                </div>

                {/* Subtle Success */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-success-100 to-success-200 shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Subtle Success</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#D1FADF'}}></div>
                    <span>#D1FADF</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#A6F4C5'}}></div>
                    <span>#A6F4C5</span>
                  </div>
                </div>

                {/* Warm Background */}
                <div>
                  <div className="w-[200px] h-[200px] rounded-lg bg-gradient-to-br from-candosa-cream-light to-candosa-cream shadow-sm"></div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white mt-2">Background</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#F5F3F0'}}></div>
                    <span>#F5F3F0</span>
                    <span>→</span>
                    <div className="w-[15px] h-[15px] rounded border border-gray-300" style={{backgroundColor: '#E8E4DF'}}></div>
                    <span>#E8E4DF</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="tokens">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Design Tokens</h3>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Colors</h4>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <div className="h-20 rounded-lg bg-primary-500 mb-2"></div>
                  <p className="text-sm font-medium">Primary</p>
                </div>
                <div>
                  <div className="h-20 rounded-lg bg-gray-500 mb-2"></div>
                  <p className="text-sm font-medium">Gray</p>
                </div>
                <div>
                  <div className="h-20 rounded-lg bg-error-500 mb-2"></div>
                  <p className="text-sm font-medium">Error</p>
                </div>
                <div>
                  <div className="h-20 rounded-lg bg-warning-500 mb-2"></div>
                  <p className="text-sm font-medium">Warning</p>
                </div>
                <div>
                  <div className="h-20 rounded-lg bg-success-500 mb-2"></div>
                  <p className="text-sm font-medium">Success</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            Candosa Design System - Built with React, React Aria, and Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}

function GlobalNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/' || location.pathname === '/flows';

  // Cmd+H / Ctrl+H to go home
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'h') {
        e.preventDefault();
        navigate('/');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return null;
}

function App() {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Global keyboard shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <GlobalNav />
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
      <Routes>
        <Route path="/" element={<FlowsPage />} />
        <Route path="/flows" element={<FlowsPage />} />
        <Route path="/tracker" element={<PageTracker />} />
        <Route path="/home" element={<CandosaHomePage />} />
        <Route path="/landingpageWhatsapp" element={<LandingPage />} />
        <Route path="/landingpageWhatsapp-v2" element={<LandingPageWhatsappV2 />} />
        <Route path="/landingpageWhatsapp-v3" element={<LandingPageWhatsappV3 />} />
        <Route path="/landingpageWhatsapp-v4" element={<LandingPageWhatsappV4 />} />
        <Route path="/designsystems" element={<DemoPage />} />
        <Route path="/designSystem" element={<DesignSystem />} />
        <Route path="/tax-filing" element={<TaxFilingPage />} />
        <Route path="/tax-filing/review" element={<TaxFilingReviewPage />} />
        <Route path="/dashboard" element={<ManagerDashboardV2 />} />
        <Route path="/customer-dashboard" element={<CustomerDashboard />} />
        <Route path="/business-profile" element={<BusinessProfile />} />
        <Route path="/account-settings" element={<AccountSettings />} />
        <Route path="/services/compliance" element={<ComplianceService />} />
        <Route path="/services/accounting" element={<AccountingService />} />
        <Route path="/services/insurance" element={<InsuranceService />} />
        <Route path="/services/affiliates" element={<AffiliatesService />} />
        <Route path="/services/einvoicing" element={<EInvoicingService />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/customer/:customerId" element={<CustomerDetail />} />
        <Route path="/customer/:customerId/v2" element={<CustomerDetailV2 />} />
        <Route path="/customer/:customerId/v3" element={<CustomerDetailV3 />} />
        <Route path="/client/:customerId/upload" element={<ClientInvoiceUpload />} />
        <Route path="/customer/:customerId/bank-reconciliation" element={<BankReconciliation />} />
        <Route path="/portal" element={<TaxFilingPage />} />
        <Route path="/marketing" element={<CandosaHomePage />} />
        <Route path="/homepage_spain" element={<HomePageSpain />} />
        <Route path="/whatsapp" element={<WhatsAppSimPage />} />
        <Route path="/tiktok-ad" element={<TikTokAdPage />} />
        <Route path="/signup" element={<SignInPage />} />
        <Route path="/call" element={<VapiCallPage />} />
        <Route path="/invoice-reconciliation" element={<InvoiceReconciliation />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/socios" element={<SociosPage />} />
        <Route path="/onboarding-map" element={<OnboardingMapPage />} />
        <Route path="/onboarding-whatsapp" element={<OnboardingWhatsAppPage />} />
        <Route path="/onboarding-soft" element={<SoftOnboardingPage />} />
        <Route path="/notification-journey" element={<NotificationJourneyMap />} />
        <Route path="/admin/churned-clients" element={<GestorChurnedClients />} />
        <Route path="/tax-obligations" element={<TaxObligations />} />
        <Route path="/client-profile" element={<ClientProfile />} />
        <Route path="/activity-ai" element={<ActivityAI />} />
        <Route path="/quarterly" element={<QuarterlyWorkflow />} />
        <Route path="/customer-quarterly" element={<CustomerQuarterlyPortal />} />
        <Route path="/quarterly-notif" element={<QuarterlyNotifSimPage />} />
        <Route path="/whatsapp-onboarding" element={<WhatsAppOnboardingPage />} />
        <Route path="/whatsapp-seamless" element={<WhatsAppSeamlessPage />} />
        <Route path="/dashboard-v3" element={<ManagerDashboardV3 />} />
        <Route path="/magic-link" element={<MagicLinkPage />} />
        <Route path="/magic-link-error" element={<MagicLinkErrorPage />} />
        <Route path="/contract-sign" element={<ContractSignPage />} />
        <Route path="/onboarding-payment" element={<OnboardingPaymentPage />} />
        <Route path="/onboarding-done" element={<OnboardingDonePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/notif-prefs" element={<NotifPrefsPage />} />
        <Route path="/doc-portal" element={<DocPortalPage />} />
        <Route path="/doc-upload" element={<DocUploadPage />} />
        <Route path="/doc-replace" element={<DocReplacePage />} />
        <Route path="/client-tasks" element={<ClientTasksPage />} />
        <Route path="/555-client" element={<FiveHundredClientPage />} />
        <Route path="/gov-notifs" element={<GovNotifsPage />} />
        <Route path="/failed-payment-client" element={<FailedPaymentClientPage />} />
        <Route path="/adhoc-purchase" element={<AdhocPurchasePage />} />
        <Route path="/gestor-home" element={<GestorHomePage />} />
        <Route path="/client-list" element={<ClientListPage />} />
        <Route path="/assignation" element={<AssignationPage />} />
        <Route path="/doc-queue" element={<DocQueuePage />} />
        <Route path="/ocr-review" element={<OcrReviewPage />} />
        <Route path="/exclude-doc" element={<ExcludeDocPage />} />
        <Route path="/task-inbox" element={<TaskInboxPage />} />
        <Route path="/303-audit" element={<AuditPage />} />
        <Route path="/grants" element={<GrantsPage />} />
        <Route path="/555-backoffice" element={<FiveHundredBackofficePage />} />
        <Route path="/failed-payments-admin" element={<FailedPaymentsAdminPage />} />
        <Route path="/adhoc-charge" element={<AdhocChargePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
