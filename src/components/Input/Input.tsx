import React from 'react';
import { TextField, Label, Input as AriaInput, type TextFieldProps } from 'react-aria-components';
import { cn } from '@/utils/cn';

export interface InputProps extends Omit<TextFieldProps, 'children'> {
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  inputClassName?: string;
}

const inputSizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-3.5 py-2.5 text-base',
  lg: 'px-4 py-3 text-base',
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ 
    label, 
    placeholder, 
    helperText, 
    error, 
    leftIcon, 
    rightIcon, 
    size = 'md',
    className,
    inputClassName,
    ...props 
  }, ref) => {
    return (
      <TextField className={cn('flex flex-col gap-1.5', className)} {...props}>
        {label && (
          <Label className="text-sm font-medium text-gray-700">
            {label}
          </Label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}
          <AriaInput
            ref={ref}
            placeholder={placeholder}
            className={cn(
              'w-full rounded-lg border bg-white transition-colors',
              'placeholder:text-gray-400',
              'focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-500',
              'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
              error ? 'border-error-300 focus:ring-error-100 focus:border-error-500' : 'border-gray-300',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              inputSizes[size],
              inputClassName
            )}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="text-sm text-error-600">{error}</p>
        )}
        {helperText && !error && (
          <p className="text-sm text-gray-600">{helperText}</p>
        )}
      </TextField>
    );
  }
);

Input.displayName = 'Input';
