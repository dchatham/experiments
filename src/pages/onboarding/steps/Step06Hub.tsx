import { useState } from 'react';
import { CheckCircle2, ArrowRight, Clock, ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import { useOnboardingStore } from '../store';

type HubState = 'welcome' | 'calendly' | 'booked';

interface Props {
  language?: 'es' | 'en';
  onContinue: () => void;
}

const MOCK_TIMES = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
const MOCK_DAYS = [
  { day: 'Lun', date: 3, available: true },
  { day: 'Mar', date: 4, available: true },
  { day: 'Mié', date: 5, available: false },
  { day: 'Jue', date: 6, available: true },
  { day: 'Vie', date: 7, available: true },
];

const GESTOR = {
  name: 'Fernando Ramirez',
  role: { es: 'Gestor', en: 'Gestor' },
  bio: {
    es: 'Ubicado en Madrid, está especializado en la región de Canarias. ¡También le encanta jugar al fútbol!',
    en: 'Based in Madrid, he\'s specialized in the region of Canarias. He also loves playing football!',
  },
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=face',
};

export function Step06Hub({ language = 'es', onContinue }: Props) {
  const { updateFormData } = useOnboardingStore();
  const [state, setState] = useState<HubState>('welcome');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // Welcome — gestor assignment
  if (state === 'welcome') {
    return (
      <div className="flex flex-col gap-6">
        {/* Title + subtitle */}
        <div className="flex flex-col gap-3">
          <h2 className="text-[30px] font-semibold text-gray-900 dark:text-white leading-tight">
            {language === 'es'
              ? '¡Gracias por unirte! Te hemos asignado un gestor'
              : 'Thank you for joining us! We assigned you a gestor'}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {language === 'es'
              ? 'Tu gestor está aquí para ayudarte durante todo el proceso. Empieza reservando una llamada con él, después podrás iniciar el cuestionario de forma autónoma si lo deseas.'
              : 'Your gestor is here to help you during the entire process, start by booking a call with them now, then you will be able to start the questionnaire autonomously if you wish to.'}
          </p>
        </div>

        {/* Gestor card */}
        <div className="flex flex-col items-center gap-3 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.05)]">
          {/* Avatar */}
          <img
            src={GESTOR.avatar}
            alt={GESTOR.name}
            className="w-16 h-16 rounded-full object-cover border border-black/8"
          />

          {/* Name + role */}
          <div className="flex flex-col items-center text-center">
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {GESTOR.name}
            </p>
            <p className="text-base text-primary-700 dark:text-primary-400">
              {GESTOR.role[language]}
            </p>
          </div>

          {/* Bio */}
          <p className="text-base text-gray-500 dark:text-gray-400 text-center max-w-[480px]">
            {GESTOR.bio[language]}
          </p>

          {/* Book a call button */}
          <button
            onClick={() => setState('calendly')}
            className="flex items-center gap-2 h-11 px-5 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm mt-1"
          >
            <Phone size={16} />
            {language === 'es' ? 'Reservar llamada ahora' : 'Book a call now'}
          </button>
        </div>
      </div>
    );
  }

  // Mock Calendly calendar
  if (state === 'calendly') {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setState('welcome')}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {language === 'es' ? 'Elige una fecha y hora' : 'Pick a date and time'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === 'es' ? 'Llamada de onboarding — 30 min' : 'Onboarding call — 30 min'}
            </p>
          </div>
        </div>

        {/* Calendar */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800">
            <button className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              <ChevronLeft size={16} className="text-gray-500" />
            </button>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {language === 'es' ? 'Marzo 2026' : 'March 2026'}
            </span>
            <button className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              <ChevronRight size={16} className="text-gray-500" />
            </button>
          </div>

          {/* Day picker */}
          <div className="flex border-b border-gray-100 dark:border-gray-700">
            {MOCK_DAYS.map(({ day, date, available }) => (
              <button
                key={date}
                disabled={!available}
                onClick={() => setSelectedDay(date)}
                className={[
                  'flex-1 flex flex-col items-center py-3 text-xs transition-colors',
                  !available
                    ? 'opacity-30 cursor-not-allowed'
                    : selectedDay === date
                    ? 'bg-candosa-brand text-white'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300',
                ].join(' ')}
              >
                <span className="font-medium">{day}</span>
                <span className="mt-0.5">{date}</span>
              </button>
            ))}
          </div>

          {/* Time slots */}
          {selectedDay && (
            <div className="p-4 grid grid-cols-3 gap-2">
              {MOCK_TIMES.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={[
                    'flex items-center justify-center gap-1.5 h-10 rounded-lg border text-sm font-medium transition-colors',
                    selectedTime === time
                      ? 'bg-candosa-brand border-candosa-brand text-white'
                      : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-candosa-brand hover:text-candosa-brand',
                  ].join(' ')}
                >
                  <Clock size={12} />
                  {time}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Confirm */}
        {selectedDay && selectedTime && (
          <button
            onClick={() => {
              updateFormData({ callBooked: true });
              setState('booked');
            }}
            className="h-11 flex items-center justify-center gap-2 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm"
          >
            {language === 'es'
              ? `Confirmar — ${MOCK_DAYS.find((d) => d.date === selectedDay)?.day} ${selectedDay} a las ${selectedTime}`
              : `Confirm — ${MOCK_DAYS.find((d) => d.date === selectedDay)?.day} ${selectedDay} at ${selectedTime}`}
          </button>
        )}
      </div>
    );
  }

  // Booked confirmation
  return (
    <div className="flex flex-col items-center gap-6 py-4 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
        <CheckCircle2 size={30} className="text-emerald-600" />
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-[24px] font-semibold text-gray-900 dark:text-white">
          {language === 'es' ? '¡Llamada reservada!' : 'Call booked!'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-[360px]">
          {language === 'es'
            ? 'Recibirás un email de confirmación. Ahora completa el cuestionario para que podamos prepararnos.'
            : 'You will receive a confirmation email. Now complete the questionnaire so we can prepare.'}
        </p>
      </div>

      <button
        onClick={onContinue}
        className="flex items-center gap-2 h-11 px-6 bg-candosa-brand hover:bg-candosa-brand/90 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg transition-colors text-sm"
      >
        {language === 'es' ? 'Continuar el cuestionario' : 'Continue questionnaire'}
        <ArrowRight size={14} />
      </button>
    </div>
  );
}
