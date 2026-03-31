import React from 'react';
import { Switch, type SwitchProps } from 'react-aria-components';
import { cn } from '@/utils/cn';

export interface ToggleProps extends Omit<SwitchProps, 'children'> {
  label?: string;
  description?: string;
  size?: 'sm' | 'md';
  children?: React.ReactNode;
}

const toggleSizes = {
  sm: {
    track: 'w-9 h-5',
    thumb: 'w-4 h-4',
    translate: 'translate-x-4',
  },
  md: {
    track: 'w-11 h-6',
    thumb: 'w-5 h-5',
    translate: 'translate-x-5',
  },
};

export const Toggle = React.forwardRef<HTMLLabelElement, ToggleProps>(
  ({ label, description, size = 'md', className, children, ...props }, ref) => {
    return (
      <Switch
        ref={ref}
        className={cn('group flex items-start gap-3 cursor-pointer', className)}
        {...props}
      >
        {({ isSelected }) => (
          <>
            <div
              className={cn(
                'relative inline-flex items-center rounded-full transition-colors',
                'group-focus-visible:ring-2 group-focus-visible:ring-primary-500 group-focus-visible:ring-offset-2',
                isSelected ? 'bg-primary-600' : 'bg-gray-200',
                toggleSizes[size].track
              )}
            >
              <span
                className={cn(
                  'inline-block rounded-full bg-white shadow-sm transition-transform',
                  'translate-x-0.5',
                  isSelected && toggleSizes[size].translate,
                  toggleSizes[size].thumb
                )}
              />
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
      </Switch>
    );
  }
);

Toggle.displayName = 'Toggle';
