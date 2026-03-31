type StatusType = 'exists' | 'extend' | 'missing' | 'approved' | 'pending' | 'excluded' | 'urgent' | 'done';

type Props = {
  status: StatusType;
  label?: string;
};

const statusConfig: Record<StatusType, { bg: string; text: string; label: string }> = {
  exists:   { bg: '#EAF3DE', text: '#3B6D11', label: 'Existe' },
  extend:   { bg: '#E6F1FB', text: '#185FA5', label: 'Extensión' },
  missing:  { bg: '#FCEBEB', text: '#A32D2D', label: 'Falta' },
  approved: { bg: '#EAF3DE', text: '#3B6D11', label: 'Aprobado' },
  pending:  { bg: '#FAEEDA', text: '#BA7517', label: 'Pendiente' },
  excluded: { bg: '#FCEBEB', text: '#A32D2D', label: 'Excluido' },
  urgent:   { bg: '#FCEBEB', text: '#A32D2D', label: 'Urgente' },
  done:     { bg: '#EAF3DE', text: '#3B6D11', label: 'Hecho' },
};

export const StatusBadge = ({ status, label }: Props) => {
  const config = statusConfig[status];
  return (
    <span
      style={{ backgroundColor: config.bg, color: config.text }}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
    >
      {label ?? config.label}
    </span>
  );
};
