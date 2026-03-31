import React from 'react';
import { X, AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  onClose?: () => void;
  icon?: React.ReactNode;
}

const alertVariants = {
  info: {
    container: 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800',
    icon: 'text-primary-600 dark:text-primary-400',
    title: 'text-primary-900 dark:text-primary-300',
    description: 'text-primary-700 dark:text-primary-400',
    defaultIcon: Info,
  },
  success: {
    container: 'bg-success-50 dark:bg-success-900/20 border-success-200 dark:border-success-800',
    icon: 'text-success-600 dark:text-success-400',
    title: 'text-success-900 dark:text-success-300',
    description: 'text-success-700 dark:text-success-400',
    defaultIcon: CheckCircle,
  },
  warning: {
    container: 'bg-warning-50 dark:bg-warning-900/20 border-warning-200 dark:border-warning-800',
    icon: 'text-warning-600 dark:text-warning-400',
    title: 'text-warning-900 dark:text-warning-300',
    description: 'text-warning-700 dark:text-warning-400',
    defaultIcon: AlertTriangle,
  },
  error: {
    container: 'bg-error-50 dark:bg-error-900/20 border-error-200 dark:border-error-800',
    icon: 'text-error-600 dark:text-error-400',
    title: 'text-error-900 dark:text-error-300',
    description: 'text-error-700 dark:text-error-400',
    defaultIcon: AlertCircle,
  },
};

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ variant = 'info', title, onClose, icon, className, children, ...props }, ref) => {
    const styles = alertVariants[variant];
    const DefaultIcon = styles.defaultIcon;

    return (
      <div
        ref={ref}
        className={cn(
          'flex gap-3 p-4 rounded-lg border',
          styles.container,
          className
        )}
        role="alert"
        {...props}
      >
        <div className={cn('flex-shrink-0', styles.icon)}>
          {icon || <DefaultIcon size={20} />}
        </div>
        <div className="flex-1 min-w-0">
          {title && (
            <h3 className={cn('text-sm font-semibold mb-1', styles.title)}>
              {title}
            </h3>
          )}
          {children && (
            <div className={cn('text-sm', styles.description)}>
              {children}
            </div>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={cn(
              'flex-shrink-0 p-0.5 rounded hover:bg-black/5 transition-colors',
              styles.icon
            )}
            aria-label="Close alert"
          >
            <X size={20} />
          </button>
        )}
      </div>
    );
  }
);

Alert.displayName = 'Alert';
