import type { RowData } from '@tanstack/react-table';

// What a column can say about its own cell, read by the table head and rows: `meta: { align, width }`.
declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: 'left' | 'center' | 'right';
    width?: string;
    colSpan?: number;
  }
}
