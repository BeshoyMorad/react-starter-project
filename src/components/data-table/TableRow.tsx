import type { ComponentProps } from 'react';
import { flexRender, type Row } from '@tanstack/react-table';
import { cn } from '@/utils';
import { TableCell, TableRow } from '@/components/ui/table';
import './columnMeta';

export interface DataTableRowProps<TRow> extends ComponentProps<'tr'> {
  row: Row<TRow>;
}

export function DataTableRow<TRow>({ row, ...props }: DataTableRowProps<TRow>) {
  return (
    <TableRow {...props}>
      {row.getVisibleCells().map((cell) => {
        const meta = cell.column.columnDef.meta;
        return (
          <TableCell
            key={cell.id}
            className={cn(meta?.align === 'center' && 'text-center')}
            colSpan={meta?.colSpan}
            style={{ width: meta?.width }}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        );
      })}
    </TableRow>
  );
}
