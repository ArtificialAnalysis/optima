'use client';

import type { HTMLAttributes, ReactNode, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { ArrowDownIcon, ArrowUpIcon } from 'lucide-react';
import { cn } from './cn';
import styles from './data-table.module.css';

export type SortDirection = 'asc' | 'desc';

export function DataTable({ className, ...props }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className={styles.scroll}>
      <table {...props} className={cn(styles.table, className)} />
    </div>
  );
}

type HeaderProps = ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean };

export function DataHeader({ numeric, className, ...props }: HeaderProps) {
  return <th {...props} className={cn(styles.th, numeric && styles.end, className)} />;
}

type SortHeaderProps = Omit<HeaderProps, 'children'> & {
  label: ReactNode;
  direction: SortDirection | null;
  onSort: () => void;
  summary?: ReactNode;
};

export function SortHeader({ label, direction, onSort, summary, ...props }: SortHeaderProps) {
  const Arrow = direction === 'asc' ? ArrowUpIcon : ArrowDownIcon;
  return (
    <DataHeader {...props} aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none'}>
      <button type="button" onClick={onSort} className={styles.sort}>
        {label}
        <Arrow aria-hidden className={cn(styles.arrow, direction == null && styles.idle)} />
      </button>
      {summary != null && <span className={styles.summary}>{summary}</span>}
    </DataHeader>
  );
}

export function HeaderCount({ className, ...props }: HTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={cn(styles.count, className)} />;
}

export function DataRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr {...props} className={cn(styles.row, className)} />;
}

type CellProps = TdHTMLAttributes<HTMLTableCellElement> & {
  numeric?: boolean;
  emphasis?: 'primary' | 'muted';
};

export function DataCell({ numeric, emphasis, className, ...props }: CellProps) {
  return (
    <td
      {...props}
      className={cn(
        numeric && styles.num,
        emphasis === 'primary' && styles.primary,
        emphasis === 'muted' && styles.muted,
        className
      )}
    />
  );
}

export function CellNote({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={cn(styles.note, className)} />;
}
