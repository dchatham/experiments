import React from 'react';
import {
  Tabs as AriaTabs,
  TabList,
  Tab,
  TabPanel,
  type TabsProps as AriaTabsProps,
} from 'react-aria-components';
import { cn } from '@/utils/cn';

export interface TabsProps extends AriaTabsProps {
  variant?: 'line' | 'pills';
}

export const Tabs: React.FC<TabsProps> = ({ variant = 'line', className, children, ...props }) => {
  return (
    <AriaTabs
      className={cn('flex flex-col gap-4', className)}
      {...props}
    >
      {children}
    </AriaTabs>
  );
};

export const TabsList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { variant?: 'line' | 'pills' }>(
  ({ variant = 'line', className, ...props }, ref) => {
    return (
      <TabList
        ref={ref}
        className={cn(
          'flex gap-1',
          variant === 'line' && 'border-b border-gray-200',
          className
        )}
        {...props}
      />
    );
  }
);

export const TabItem = React.forwardRef<HTMLDivElement, React.ComponentProps<typeof Tab> & { variant?: 'line' | 'pills' }>(
  ({ variant = 'line', className, ...props }, ref) => {
    return (
      <Tab
        ref={ref}
        className={cn(
          'px-4 py-2 text-sm font-medium transition-colors cursor-pointer outline-none',
          'focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
          variant === 'line' && [
            'text-gray-600 border-b-2 border-transparent -mb-px',
            'hover:text-gray-900 hover:border-gray-300',
            'data-[selected]:text-primary-600 data-[selected]:border-primary-600',
          ],
          variant === 'pills' && [
            'text-gray-600 rounded-lg',
            'hover:text-gray-900 hover:bg-gray-100',
            'data-[selected]:text-primary-700 data-[selected]:bg-primary-50',
          ],
          className
        )}
        {...props}
      />
    );
  }
);

export const TabContent = React.forwardRef<HTMLDivElement, React.ComponentProps<typeof TabPanel>>(
  ({ className, ...props }, ref) => {
    return (
      <TabPanel
        ref={ref}
        className={cn('outline-none', className)}
        {...props}
      />
    );
  }
);

Tabs.displayName = 'Tabs';
TabsList.displayName = 'TabsList';
TabItem.displayName = 'TabItem';
TabContent.displayName = 'TabContent';
