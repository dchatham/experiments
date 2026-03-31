import React from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'gray' | 'error' | 'warning' | 'success';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  outline?: boolean;
}

const badgeVariants = {
  primary: {
    solid: 'bg-primary-50 text-primary-700 border-primary-200',
    outline: 'bg-white text-primary-700 border-primary-300',
  },
  gray: {
    solid: 'bg-gray-50 text-gray-700 border-gray-200',
    outline: 'bg-white text-gray-700 border-gray-300',
  },
  error: {
    solid: 'bg-error-50 text-error-700 border-error-200',
    outline: 'bg-white text-error-700 border-error-300',
  },
  warning: {
    solid: 'bg-warning-50 text-warning-700 border-warning-200',
    outline: 'bg-white text-warning-700 border-warning-300',
  },
  success: {
    solid: 'bg-success-50 text-success-700 border-success-200',
    outline: 'bg-white text-success-700 border-success-300',
  },
};

const badgeSizes = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-0.5 text-sm gap-1.5',
  lg: 'px-3 py-1 text-sm gap-1.5',
};

const dotColors = {
  primary: 'bg-primary-500',
  gray: 'bg-gray-500',
  error: 'bg-error-500',
  warning: 'bg-warning-500',
  success: 'bg-success-500',
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'gray', size = 'md', dot = false, outline = false, className, children, ...props }, ref) => {
    const variantStyle = outline ? badgeVariants[variant].outline : badgeVariants[variant].solid;
    
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center font-medium rounded-full border',
          variantStyle,
          badgeSizes[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
