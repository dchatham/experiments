import React from 'react';
import { Checkbox as AriaCheckbox, type CheckboxProps as AriaCheckboxProps } from 'react-aria-components';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface CheckboxProps extends AriaCheckboxProps {
  label?: string;
  description?: string;
  size?: 'sm' | 'md';
  children?: React.ReactNode;
}

const checkboxSizes = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
};

const iconSizes = {
  sm: 12,
  md: 16,
};

export const Checkbox = React.forwardRef<HTMLLabelElement, CheckboxProps>(
  ({ label, description, size = 'md', className, children, ...props }, ref) => {
    return (
      <AriaCheckbox
        ref={ref}
        className={cn('group flex items-start gap-3 cursor-pointer', className)}
        {...props}
      >
        {({ isSelected, isIndeterminate }) => (
          <>
            <div
              className={cn(
                'flex items-center justify-center rounded border-2 transition-colors mt-0.5',
                'group-focus-visible:ring-2 group-focus-visible:ring-primary-500 group-focus-visible:ring-offset-2',
                isSelected || isIndeterminate
                  ? 'bg-primary-600 border-primary-600'
                  : 'bg-white border-gray-300 group-hover:border-gray-400',
                checkboxSizes[size]
              )}
            >
              {isIndeterminate ? (
                <Minus className="text-white" size={iconSizes[size]} strokeWidth={3} />
              ) : isSelected ? (
                <Check className="text-white" size={iconSizes[size]} strokeWidth={3} />
              ) : null}
            </div>
            {(label || description || children) && (
              <div className="flex flex-col">
                {label && (
                  <span className="text-sm font-medium text-gray-700">{label}</span>
                )}
                {description && (
                  <span className="text-sm text-gray-500">{description}</span>
                )}
                {children}
              </div>
            )}
          </>
        )}
      </AriaCheckbox>
    );
  }
);

Checkbox.displayName = 'Checkbox';
