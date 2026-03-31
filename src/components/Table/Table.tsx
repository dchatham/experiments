import React from 'react';
import { ChevronsUpDown, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  striped?: boolean;
  hoverable?: boolean;
}

export interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {}
export interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
}

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  sortable?: boolean;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: () => void;
}

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ striped = false, hoverable = true, className, ...props }, ref) => {
    return (
      <div className="overflow-x-auto">
        <table
          ref={ref}
          className={cn(
            'w-full text-sm text-left',
            striped && '[&_tbody_tr:nth-child(even)]:bg-gray-50 dark:[&_tbody_tr:nth-child(even)]:bg-gray-800/50',
            hoverable && '[&_tbody_tr]:hover:bg-gray-50 dark:[&_tbody_tr]:hover:bg-gray-700/40 [&_tbody_tr]:transition-colors',
            className
          )}
          {...props}
        />
      </div>
    );
  }
);

export const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className, ...props }, ref) => {
    return (
      <thead
        ref={ref}
        className={cn('bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-700', className)}
        {...props}
      />
    );
  }
);

export const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className, ...props }, ref) => {
    return (
      <tbody
        ref={ref}
        className={cn('divide-y divide-gray-200 dark:divide-gray-700', className)}
        {...props}
      />
    );
  }
);

export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, selected, ...props }, ref) => {
    return (
      <tr
        ref={ref}
        className={cn(
          selected && 'bg-primary-50 dark:bg-primary-900/20',
          className
        )}
        {...props}
      />
    );
  }
);

export const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, sortable, sortDirection = null, onSort, children, ...props }, ref) => {
    return (
      <th
        ref={ref}
        onClick={sortable ? onSort : undefined}
        className={cn(
          'px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap',
          sortable && 'cursor-pointer select-none hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors',
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-1.5">
          {children}
          {sortable && (
            <span className="flex-shrink-0">
              {sortDirection === 'asc' ? (
                <ChevronUp size={13} strokeWidth={2.5} className="text-gray-700 dark:text-gray-300" />
              ) : sortDirection === 'desc' ? (
                <ChevronDown size={13} strokeWidth={2.5} className="text-gray-700 dark:text-gray-300" />
              ) : (
                <ChevronsUpDown size={13} strokeWidth={2} className="text-gray-400 opacity-60" />
              )}
            </span>
          )}
        </div>
      </th>
    );
  }
);

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, ...props }, ref) => {
    return (
      <td
        ref={ref}
        className={cn('px-6 py-4 text-gray-900 dark:text-gray-200', className)}
        {...props}
      />
    );
  }
);

// Empty state — renders as a full-width row inside <TableBody>
export interface TableEmptyStateProps {
  colSpan?: number;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const TableEmptyState = ({
  colSpan = 100,
  icon,
  title,
  description,
  action,
}: TableEmptyStateProps) => (
  <tr>
    <td colSpan={colSpan} className="px-6 py-16 text-center">
      {icon && (
        <div className="flex justify-center mb-3 text-gray-300 dark:text-gray-600">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">{title}</p>
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </td>
  </tr>
);

// Skeleton row — renders animated placeholder cells inside <TableBody>
export interface TableSkeletonRowProps {
  cols?: number;
  hasCheckbox?: boolean;
}

export const TableSkeletonRow = ({ cols = 4, hasCheckbox = false }: TableSkeletonRowProps) => (
  <tr className="animate-pulse">
    {hasCheckbox && (
      <td className="px-6 py-4">
        <div className="size-4 bg-gray-200 dark:bg-gray-700 rounded" />
      </td>
    )}
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-6 py-4">
        <div
          className={cn(
            'h-3.5 bg-gray-200 dark:bg-gray-700 rounded',
            i === 0 ? 'w-28' : i === cols - 1 ? 'w-14' : 'w-full'
          )}
        />
      </td>
    ))}
  </tr>
);

Table.displayName = 'Table';
TableHeader.displayName = 'TableHeader';
TableBody.displayName = 'TableBody';
TableRow.displayName = 'TableRow';
TableHead.displayName = 'TableHead';
TableCell.displayName = 'TableCell';
TableEmptyState.displayName = 'TableEmptyState';
TableSkeletonRow.displayName = 'TableSkeletonRow';
