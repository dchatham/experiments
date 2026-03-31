import React from 'react';
import { cn } from '@/utils/cn';

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body' | 'body-sm' | 'caption';
  weight?: 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
  children: React.ReactNode;
}

const variantStyles = {
  display: 'text-6xl font-bold tracking-tight',
  h1: 'text-5xl font-bold tracking-tight',
  h2: 'text-4xl font-bold tracking-tight',
  h3: 'text-3xl font-semibold',
  h4: 'text-2xl font-semibold',
  h5: 'text-xl font-semibold',
  h6: 'text-lg font-semibold',
  body: 'text-base font-regular',
  'body-sm': 'text-sm font-regular',
  caption: 'text-xs font-regular',
};

const weightStyles = {
  light: 'font-light',
  regular: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
};

const defaultElements = {
  display: 'h1',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  body: 'p',
  'body-sm': 'p',
  caption: 'span',
} as const;

export const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ variant = 'body', weight, as, className, children, ...props }, ref) => {
    const Component = as || defaultElements[variant];
    
    return React.createElement(
      Component,
      {
        ref,
        className: cn(
          variantStyles[variant],
          weight && weightStyles[weight],
          className
        ),
        ...props,
      },
      children
    );
  }
);

Typography.displayName = 'Typography';
