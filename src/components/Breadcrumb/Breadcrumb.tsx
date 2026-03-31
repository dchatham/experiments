import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
}

export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ items, separator, className, ...props }, ref) => {
    const defaultSeparator = <ChevronRight size={16} className="text-gray-400" />;

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn('flex items-center', className)}
        {...props}
      >
        <ol className="flex items-center gap-2">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <li key={index} className="flex items-center gap-2">
                {item.href ? (
                  <a
                    href={item.href}
                    className={cn(
                      'text-sm font-medium transition-colors',
                      isLast
                        ? 'text-gray-900 cursor-default'
                        : 'text-gray-600 hover:text-gray-900'
                    )}
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {item.label}
                  </a>
                ) : item.onClick ? (
                  <button
                    onClick={item.onClick}
                    className={cn(
                      'text-sm font-medium transition-colors',
                      isLast
                        ? 'text-gray-900 cursor-default'
                        : 'text-gray-600 hover:text-gray-900'
                    )}
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {item.label}
                  </button>
                ) : (
                  <span
                    className="text-sm font-medium text-gray-900"
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                )}
                {!isLast && (separator || defaultSeparator)}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }
);

Breadcrumb.displayName = 'Breadcrumb';
