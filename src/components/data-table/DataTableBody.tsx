import type { MouseEvent, ReactNode } from 'react';
import type { Table } from '@tanstack/react-table';
import { cn } from '@/utils';
import { EmptyPlaceholder, ErrorPlaceholder } from '@/components/placeholders';
import { Skeleton } from '@/components/ui/skeleton';
import { TableBody, TableCell, TableRow } from '@/components/ui/table';
import { DataTableRow } from './TableRow';
import type { TableLabels } from './labels';

interface DataTableBodyProps<TRow> {
  table: Table<TRow>;
  columnCount: number;
  text: TableLabels;
  /** Show the error instead of the rows. */
  showError: boolean;
  loading?: boolean;
  skeletonRows: number;
  isSearchEmpty?: boolean;
  isFilteredEmpty?: boolean;
  empty?: ReactNode;
  errorAction?: () => void;
  isRowClickable: boolean;
  onRowClick: (row: TRow, event: MouseEvent) => void;
}

/** One state at a time: the error, loading skeletons, the rows, or the empty message. */
export function DataTableBody<TRow>({
  table,
  columnCount,
  text,
  showError,
  loading,
  skeletonRows,
  isSearchEmpty,
  isFilteredEmpty,
  empty,
  errorAction,
  isRowClickable,
  onRowClick,
}: DataTableBodyProps<TRow>) {
  const rows = table.getRowModel().rows;
  const fullRow = (content: ReactNode) => (
    <TableRow>
      <TableCell colSpan={columnCount}>{content}</TableCell>
    </TableRow>
  );

  let content: ReactNode;
  if (showError) {
    content = fullRow(
      <ErrorPlaceholder
        title={text.errorTitle}
        description={text.errorDescription}
        buttonLabel={text.retry}
        buttonAction={errorAction}
      />
    );
  } else if (loading) {
    content = Array.from({ length: skeletonRows }, (_, row) => (
      <TableRow key={`skeleton-row-${row}`}>
        {Array.from({ length: columnCount }, (_, col) => (
          <TableCell key={`skeleton-col-${col}`}>
            <Skeleton className="h-4 w-[60%]" />
          </TableCell>
        ))}
      </TableRow>
    ));
  } else if (rows.length) {
    content = rows.map((row) => (
      <DataTableRow
        key={row.id}
        row={row}
        className={cn(isRowClickable && 'hover:bg-bg-hovered cursor-pointer transition-colors')}
        onClick={(event) => onRowClick(row.original, event)}
      />
    ));
  } else {
    content = fullRow(
      empty ??
        (isSearchEmpty || isFilteredEmpty ? (
          <EmptyPlaceholder
            icon="hugeicons--search-remove"
            title={text.noResultsTitle}
            description={isSearchEmpty ? text.noSearchResults : text.noFilterResults}
          />
        ) : (
          <EmptyPlaceholder icon="hugeicons--search-remove" />
        ))
    );
  }

  return <TableBody>{content}</TableBody>;
}
