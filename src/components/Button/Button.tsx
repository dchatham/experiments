import React from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { cn } from '@/utils/cn';

export interface ButtonProps extends AriaButtonProps {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'link' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  fullWidth?: boolean;
}

const buttonVariants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-xs border border-primary-600 dark:bg-primary-700 dark:hover:bg-primary-600 dark:border-primary-700',
  secondary: 'bg-white text-gray-700 hover:bg-gray-50 focus:ring-primary-500 shadow-xs border border-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:border-gray-600',
  tertiary: 'bg-transparent text-gray-600 hover:bg-gray-50 focus:ring-primary-500 dark:text-gray-300 dark:hover:bg-gray-800',
  link: 'bg-transparent text-primary-700 hover:text-primary-800 focus:ring-primary-500 dark:text-primary-400 dark:hover:text-primary-300',
  destructive: 'bg-error-600 text-white hover:bg-error-700 focus:ring-error-500 shadow-xs border border-error-600 dark:bg-error-700 dark:hover:bg-error-600 dark:border-error-700',
};

const buttonSizes = {
  sm: 'px-4 py-2 text-sm gap-2',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
  xl: 'px-7 py-3.5 text-base gap-2.5',
  '2xl': 'px-8 py-4 text-lg gap-3',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', fullWidth = false, className, children, ...props }, ref) => {
    return (
      <AriaButton
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold rounded-lg transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          buttonVariants[variant],
          buttonSizes[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {children}
      </AriaButton>
    );
  }
);

Button.displayName = 'Button';
