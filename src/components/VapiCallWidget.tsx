import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone } from 'lucide-react';

interface VapiCallWidgetProps {
  language?: 'en' | 'es';
  triggerLabel?: string;
  className?: string;
}

export const VapiCallWidget: React.FC<VapiCallWidgetProps> = ({
  language = 'en',
  triggerLabel,
  className = '',
}) => {
  const navigate = useNavigate();

  const handleClick = () => navigate(`/call?lang=${language}`);

  const label = triggerLabel || (language === 'es' ? 'Hablar con ventas ahora' : 'Talk to sales now');

  return (
    <button
      onClick={handleClick}
      className={className || `inline-flex items-center gap-2 px-5 py-2.5 bg-candosa-orange hover:bg-candosa-orange/90 text-white font-semibold rounded-xl text-sm transition-all active:scale-95`}
    >
      <Phone size={16} />
      {label}
    </button>
  );
};
