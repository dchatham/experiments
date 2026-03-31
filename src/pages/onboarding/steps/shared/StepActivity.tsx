import { useState } from 'react';
import {
  Palette, ShoppingCart, Store, Monitor, BookOpen,
  UtensilsCrossed, Home, Factory, Heart, Truck,
  HelpCircle, X, Plus, ChevronLeft, MapPin,
} from 'lucide-react';
import { useOnboardingStore } from '../../store';
import type { LucideIcon } from 'lucide-react';

type Screen = 'categories' | 'activities' | 'summary';

interface ActivityItem {
  id: string;
  label: string;
  labelEn: string;
}

interface Category {
  id: string;
  label: string;
  labelEn: string;
  Icon: LucideIcon;
  activities: ActivityItem[];
}

const CATEGORIES: Category[] = [
  {
    id: 'art',
    label: 'Arte, ocio y turismo',
    labelEn: 'Art / entertainment / tourism',
    Icon: Palette,
    activities: [
      { id: 'art-acting', label: 'Actuación (cine y teatro)', labelEn: 'Acting (cinema & theater)' },
      { id: 'art-travel-agency', label: 'Agencia de viajes', labelEn: 'Travel Agency' },
      { id: 'art-graphic', label: 'Artes gráficas e impresión', labelEn: 'Graphic Arts & printing' },
      { id: 'art-dj', label: 'DJ y otras actividades musicales', labelEn: 'DJ & other musical activities' },
      { id: 'art-congresses', label: 'Congresos y asambleas', labelEn: 'Congresses & Assemblies' },
      { id: 'art-fitness-events', label: 'Eventos de fitness y deporte', labelEn: 'Fitness & Sport Events' },
      { id: 'art-tourism-guides', label: 'Guías turísticos', labelEn: 'Tourism guides' },
      { id: 'art-illustration', label: 'Ilustración, pintura y escultura', labelEn: 'Illustration, painting & sculpture' },
      { id: 'art-dubbing', label: 'Doblaje de películas', labelEn: 'Movie Dubbing' },
      { id: 'art-music', label: 'Música y espectáculos', labelEn: 'Music & Entertainment' },
      { id: 'art-sports-coaching', label: 'Entrenamiento deportivo y estudios', labelEn: 'Sports coaching & studios' },
      { id: 'art-vending', label: 'Máquinas expendedoras y recreativas', labelEn: 'Vending machines & Playgrounds' },
    ],
  },
  {
    id: 'ecommerce',
    label: 'Amazon / E-Commerce',
    labelEn: 'Amazon / E-Commerce',
    Icon: ShoppingCart,
    activities: [
      { id: 'ec-manufacturing', label: 'Fabricación de todo tipo de bienes', labelEn: 'Manufacturing of all types of goods' },
      { id: 'ec-wholesale-all', label: 'Venta al por mayor de todo tipo de bienes', labelEn: 'Wholesale of all types of goods' },
      { id: 'ec-wholesale-textiles', label: 'Venta al por mayor de textiles, ropa y calzado', labelEn: 'Wholesale of textiles, clothing & footwear' },
      { id: 'ec-books', label: 'Venta al por menor de libros y revistas (KDP)', labelEn: 'Retail of books & magazines (KDP)' },
      { id: 'ec-mail-catalog', label: 'Venta al por menor por correo o catálogo', labelEn: 'Retail via mail or catalog' },
    ],
  },
  {
    id: 'commerce',
    label: 'Otras actividades comerciales',
    labelEn: 'Other commercial activities',
    Icon: Store,
    activities: [
      { id: 'com-warehouse', label: 'Almacén y depósito general', labelEn: 'Warehouse & general deposit' },
      { id: 'com-intermediaries', label: 'Intermediarios comerciales', labelEn: 'Trade intermediaries' },
      { id: 'com-transport-aux', label: 'Actividades auxiliares de transporte', labelEn: 'Auxiliary transport activities' },
    ],
  },
  {
    id: 'digital',
    label: 'Servicios digitales y profesionales',
    labelEn: 'Digital & Professional services',
    Icon: Monitor,
    activities: [
      { id: 'dig-admin', label: 'Servicios de gestión administrativa', labelEn: 'Administrative management services' },
      { id: 'dig-real-estate-agent', label: 'Agente inmobiliario', labelEn: 'Real Estate Agent' },
      { id: 'dig-sales-agents', label: 'Agentes de ventas y comerciales', labelEn: 'Sales & Commercial agents' },
      { id: 'dig-photo-video', label: 'Fotografía y edición de vídeo', labelEn: 'Photography & Video Editing' },
      { id: 'dig-youtube-editing', label: 'Youtube (edición de vídeo)', labelEn: 'Youtube (video editing)' },
      { id: 'dig-content', label: 'Onlyfans / Youtube: Creación y producción de contenido', labelEn: 'Onlyfans / Youtube: Content creation & Production' },
      { id: 'dig-agriculture', label: 'Servicios agrícolas y ganaderos', labelEn: 'Agricultural & Livestock services' },
      { id: 'dig-chat-automation', label: 'Automatización de chats y especialistas IT', labelEn: 'Chat Automation & IT Specialists' },
      { id: 'dig-ai-hosting', label: 'IA / Hosting / IT: Procesamiento electrónico de terceros', labelEn: 'AI / Hosting / IT: Third-party electronic processing' },
      { id: 'dig-it-dev', label: 'Informática, programadores y analistas', labelEn: 'IT, Programmers & Analysts' },
      { id: 'dig-consulting', label: 'Consultoría y otros servicios técnicos', labelEn: 'Consulting & other technical services' },
      { id: 'dig-marketing', label: 'Profesionales de publicidad (Marketing y Consultoría)', labelEn: 'Advertising professionals (Marketing & Consultant)' },
      { id: 'dig-influencer', label: 'Influencer', labelEn: 'Influencer' },
      { id: 'dig-telecom', label: 'Telecomunicaciones, hardware y otros servicios', labelEn: 'Telecom, Hardware & other telecommunication services' },
      { id: 'dig-expert-reports', label: 'Informes periciales y tasadores de seguros', labelEn: 'Expert reports & Insurance appraisers' },
      { id: 'dig-trading', label: 'Trading, broker hipotecario e intermediación de préstamos', labelEn: 'Trading, Mortgage Broker & Loan Intermediation' },
      { id: 'dig-holding', label: 'Holding', labelEn: 'Holding' },
      { id: 'dig-translation', label: 'Traducción', labelEn: 'Translation' },
      { id: 'dig-risk', label: 'Gestión de riesgos', labelEn: 'Risk Management' },
      { id: 'dig-setter-closer', label: 'Setter / Closer y asesoría', labelEn: 'Setter / Closer & Advisory' },
      { id: 'dig-securities', label: 'Tenencia de valores', labelEn: 'Securities Holding' },
    ],
  },
  {
    id: 'education',
    label: 'Educación',
    labelEn: 'Education',
    Icon: BookOpen,
    activities: [
      { id: 'edu-regulated-training', label: 'Formación reglada', labelEn: 'Regulated training' },
      { id: 'edu-unregulated-training', label: 'Formación no reglada', labelEn: 'Unregulated training' },
      { id: 'edu-regulated-coaching', label: 'Coaching reglado', labelEn: 'Regulated coaching' },
      { id: 'edu-unregulated-coaching', label: 'Coaching no reglado', labelEn: 'Unregulated coaching' },
    ],
  },
  {
    id: 'hospitality',
    label: 'Hostelería',
    labelEn: 'Hospitality',
    Icon: UtensilsCrossed,
    activities: [
      { id: 'hos-bar', label: 'Cafetería, cafés y bares', labelEn: 'Cafeteria, Cafes & Bars' },
      { id: 'hos-pastry', label: 'Pastelería', labelEn: 'Pastry' },
      { id: 'hos-restaurant', label: 'Restaurante', labelEn: 'Restaurant' },
    ],
  },
  {
    id: 'real-estate',
    label: 'Inmobiliaria',
    labelEn: 'Real Estate',
    Icon: Home,
    activities: [
      { id: 're-rental', label: 'Alquiler (E-Rent)', labelEn: 'Rental (E-Rent)' },
      { id: 're-flipping', label: 'Compraventa y gestión de activos', labelEn: 'Flipping & Asset Management' },
      { id: 're-management', label: 'Gestión inmobiliaria', labelEn: 'Real Estate Management' },
      { id: 're-owners', label: 'Propietarios (viviendas e inmuebles industriales)', labelEn: 'Property Owners (housing & industrial premises)' },
      { id: 're-rent-to-rent', label: 'Rent to Rent (turismo)', labelEn: 'Rent to Rent (Tourism)' },
    ],
  },
  {
    id: 'industry',
    label: 'Industria',
    labelEn: 'Industry',
    Icon: Factory,
    activities: [
      { id: 'ind-architect', label: 'Arquitecto', labelEn: 'Architect' },
      { id: 'ind-construction', label: 'Construcción y reformas', labelEn: 'Construction & Renovation' },
      { id: 'ind-interior', label: 'Diseño de interiores', labelEn: 'Interior Design' },
      { id: 'ind-manufacturing', label: 'Manufactura', labelEn: 'Manufactory' },
      { id: 'ind-physio', label: 'Fisioterapia, nutrición y masajes', labelEn: 'Physiotherapy, Nutrition & Massages' },
      { id: 'ind-electrical', label: 'Instalaciones eléctricas', labelEn: 'Electrical Installations' },
      { id: 'ind-cleaning', label: 'Servicios de limpieza', labelEn: 'Cleaning services' },
      { id: 'ind-maintenance', label: 'Servicios de mantenimiento', labelEn: 'Maintenance services' },
      { id: 'ind-mechanics', label: 'Mecánica', labelEn: 'Mechanics' },
      { id: 'ind-pet-grooming', label: 'Peluquería de mascotas', labelEn: 'Pet Grooming' },
      { id: 'ind-therapies', label: 'Terapias y astrólogos', labelEn: 'Therapies & Astrologers' },
      { id: 'ind-veterinary', label: 'Veterinaria', labelEn: 'Veterinary' },
    ],
  },
  {
    id: 'health',
    label: 'Salud',
    labelEn: 'Health',
    Icon: Heart,
    activities: [
      { id: 'hea-beauty', label: 'Centro de estética', labelEn: 'Beauty Center' },
      { id: 'hea-dental', label: 'Clínica dental', labelEn: 'Dental Clinic' },
      { id: 'hea-medical', label: 'Clínica médica', labelEn: 'Medical Clinic' },
      { id: 'hea-nursing', label: 'Enfermería', labelEn: 'Nursing' },
      { id: 'hea-opticians', label: 'Ópticos, optometristas y podólogos', labelEn: 'Opticians, Optometrists & Podiatrists' },
      { id: 'hea-psychology', label: 'Psicólogos, antropólogos e historiadores', labelEn: 'Psychologists, Anthropologists & Historians' },
    ],
  },
  {
    id: 'transport',
    label: 'Transporte',
    labelEn: 'Transport',
    Icon: Truck,
    activities: [
      { id: 'tra-pilots', label: 'Pilotos y formadores de motorsport', labelEn: 'Pilots & Motorsport trainers' },
      { id: 'tra-courier', label: 'Mensajería y servicios de reparto', labelEn: 'Courier, Messenger & delivery services' },
      { id: 'tra-repair', label: 'Reparación de coches y bicicletas', labelEn: 'Repair of cars and bicycles' },
      { id: 'tra-freight', label: 'Transporte de mercancías por carretera', labelEn: 'Freight transport by road' },
      { id: 'tra-taxi', label: 'Taxi, VTC y transporte privado', labelEn: 'Taxi, VTC & Private hire transport' },
      { id: 'tra-short-rental', label: 'Alquiler a corto plazo', labelEn: 'Short term rentals' },
      { id: 'tra-long-rental', label: 'Alquiler a largo plazo', labelEn: 'Long term rentals' },
    ],
  },
];

const OTHER_CATEGORY: Category = {
  id: 'other',
  label: 'Otro',
  labelEn: 'Other',
  Icon: HelpCircle,
  activities: [],
};

const ALL_CATEGORIES = [...CATEGORIES, OTHER_CATEGORY];

interface Props {
  language?: 'es' | 'en';
  onValid?: () => void;
}

export function StepActivity({ language = 'es', onValid }: Props) {
  const { formData, updateFormData } = useOnboardingStore();
  const [screen, setScreen] = useState<Screen>(
    formData.activities.length > 0 ? 'summary' : 'categories',
  );
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherText, setOtherText] = useState('');

  const selected = formData.activities;

  const getLabel = (id: string): string => {
    if (id.startsWith('custom:')) return id.slice(7);
    for (const cat of CATEGORIES) {
      const act = cat.activities.find((a) => a.id === id);
      if (act) return language === 'es' ? act.label : act.labelEn;
    }
    return id;
  };

  const removeActivity = (id: string) => {
    const next = selected.filter((a) => a !== id);
    updateFormData({ activities: next });
    if (next.length === 0) setScreen('categories');
  };

  const handleCategoryClick = (cat: Category) => {
    setActiveCategory(cat);
    setShowOtherInput(cat.id === 'other');
    setOtherText('');
    setScreen('activities');
  };

  const handleActivityClick = (actId: string) => {
    if (actId === 'other') {
      setShowOtherInput(true);
      setOtherText('');
    } else {
      if (!selected.includes(actId)) {
        updateFormData({ activities: [...selected, actId] });
      }
      setScreen('summary');
    }
  };

  const handleOtherSubmit = () => {
    const trimmed = otherText.trim();
    if (!trimmed) return;
    const id = `custom:${trimmed}`;
    if (!selected.includes(id)) {
      updateFormData({ activities: [...selected, id] });
    }
    setOtherText('');
    setShowOtherInput(false);
    setScreen('summary');
  };

  const handleActivitiesBack = () => {
    if (showOtherInput && activeCategory?.id !== 'other') {
      setShowOtherInput(false);
    } else {
      setScreen('categories');
      setShowOtherInput(false);
      setActiveCategory(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
          {language === 'es' ? '¿Cuál es tu actividad?' : 'What is your activity?'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {screen === 'summary'
            ? language === 'es'
              ? 'Puedes añadir varias actividades si es necesario.'
              : 'You can add multiple activities if needed.'
            : language === 'es'
              ? 'Selecciona la categoría que mejor describe lo que haces.'
              : 'Select the category that best describes what you do.'}
        </p>
      </div>

      {/* ── Categories ─────────────────────────────────────────────────────────── */}
      {screen === 'categories' && (
        <div className="grid grid-cols-3 gap-3">
          {ALL_CATEGORIES.map((cat) => {
            const Icon = cat.Icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className="flex flex-col items-center gap-2.5 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-candosa-brand hover:bg-candosa-brand/5 dark:hover:bg-candosa-brand/10 transition-all text-center"
              >
                <Icon size={22} className="text-candosa-brand shrink-0" />
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300 leading-tight">
                  {language === 'es' ? cat.label : cat.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Activities ─────────────────────────────────────────────────────────── */}
      {screen === 'activities' && activeCategory && (
        <div className="flex flex-col gap-4">
          {/* Breadcrumb / back chip */}
          <button
            type="button"
            onClick={handleActivitiesBack}
            className="flex items-center gap-1.5 self-start pl-2 pr-3 py-1.5 rounded-full bg-candosa-brand/10 dark:bg-candosa-brand/20 text-candosa-brand text-xs font-medium hover:bg-candosa-brand/20 dark:hover:bg-candosa-brand/30 transition-colors"
          >
            <ChevronLeft size={14} />
            {language === 'es' ? activeCategory.label : activeCategory.labelEn}
          </button>

          {showOtherInput ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {language === 'es' ? 'Describe tu actividad' : 'Describe your activity'}
              </p>
              <textarea
                value={otherText}
                onChange={(e) => setOtherText(e.target.value)}
                placeholder={
                  language === 'es'
                    ? 'Ej: Consultoría de sostenibilidad para empresas…'
                    : 'E.g. Sustainability consulting for businesses…'
                }
                className="w-full h-24 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent resize-none"
              />
              <button
                type="button"
                onClick={handleOtherSubmit}
                disabled={!otherText.trim()}
                className="self-end flex items-center gap-2 h-9 px-4 bg-candosa-brand hover:bg-candosa-brand/90 disabled:bg-gray-200 dark:disabled:bg-gray-700 text-white disabled:text-gray-400 dark:disabled:text-gray-500 font-semibold rounded-lg text-sm transition-colors"
              >
                {language === 'es' ? 'Añadir' : 'Add'}
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {language === 'es' ? 'Selecciona la actividad' : 'Select the activity'}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {activeCategory.activities.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleActivityClick(act.id)}
                    className="flex items-center justify-center p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-candosa-brand hover:bg-candosa-brand/5 dark:hover:bg-candosa-brand/10 transition-all text-center min-h-[64px]"
                  >
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300 leading-tight">
                      {language === 'es' ? act.label : act.labelEn}
                    </span>
                  </button>
                ))}
                {/* Other card */}
                <button
                  type="button"
                  onClick={() => handleActivityClick('other')}
                  className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-candosa-brand hover:bg-candosa-brand/5 dark:hover:bg-candosa-brand/10 transition-all text-center min-h-[64px]"
                >
                  <HelpCircle size={16} className="text-gray-400 dark:text-gray-500" />
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400 leading-tight">
                    {language === 'es' ? 'Otro' : 'Other'}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Summary ────────────────────────────────────────────────────────────── */}
      {screen === 'summary' && (
        <div className="flex flex-col gap-4">
          {selected.map((id) => (
            <div
              key={id}
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-candosa-brand bg-candosa-brand/5 dark:bg-candosa-brand/10"
            >
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {getLabel(id)}
              </span>
              <button
                type="button"
                onClick={() => removeActivity(id)}
                className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors shrink-0"
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => setScreen('categories')}
            className="flex items-center justify-center gap-2 h-11 w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            {language === 'es' ? 'Añadir otra actividad' : 'Add another activity'}
          </button>

          {/* Premises question */}
          <div className="flex flex-col gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {language === 'es'
                ? '¿Tienes un local, oficina o establecimiento físico?'
                : 'Do you have a physical office, shop or premises?'}
            </p>
            <div className="flex gap-2">
              {[
                { label: language === 'es' ? 'Sí' : 'Yes', v: true },
                { label: 'No', v: false },
              ].map(({ label, v }) => (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => updateFormData({ hasPremises: v })}
                  className={[
                    'h-9 px-5 rounded-lg border text-sm font-medium transition-colors',
                    formData.hasPremises === v
                      ? 'bg-candosa-brand border-candosa-brand text-white'
                      : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300',
                  ].join(' ')}
                >
                  {label}
                </button>
              ))}
            </div>
            {formData.hasPremises && (
              <div className="relative mt-1">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={formData.premisesAddress}
                  onChange={(e) => updateFormData({ premisesAddress: e.target.value })}
                  placeholder={language === 'es' ? 'Dirección del local o establecimiento' : 'Address of premises'}
                  className="h-11 pl-9 pr-3.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-candosa-brand focus:border-transparent"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hidden form for footer CTA */}
      <form
        id="step-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (selected.length > 0) onValid?.();
        }}
      />
    </div>
  );
}
