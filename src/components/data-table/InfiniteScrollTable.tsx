import { useState, type ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import type { TableSort } from '@/hooks/types';
import { cn } from '@/utils';
import { mergeLabels } from '@/utils/labels';
import { Icon } from '@/components/icon';
import { Table as UITable, TableHeader } from '@/components/ui/table';
import { DataTableBody } from './DataTableBody';
import { DataTableHead } from './TableHead';
import { defaultTableLabels, type TableLabels } from './labels';
import { useDataTableState } from './useDataTableState';
import { useTableRowClick } from './useTableRowClick';

export interface InfiniteScrollTableProps<TRow> {
  columns: ColumnDef<TRow, unknown>[];
  data: TRow[];
  loading?: boolean;
  isFetchingNextPage?: boolean;
  hasMore?: boolean;
  height?: string;
  maxHeight?: string;
  skeletonRows?: number;
  className?: string;
  clickable?: boolean;
  isFilteredEmpty?: boolean;
  isSearchEmpty?: boolean;
  isError?: boolean;
  /** Empty-state text; defaults are English. */
  labels?: Partial<TableLabels>;
  errorAction?: () => void;
  /** Replaces the empty message. */
  empty?: ReactNode;
  /** Called when the list is scrolled to its end and there is more to load. */
  onLoadMore?: () => void;
  onSort?: (sorting: TableSort) => void;
  onRowClick?: (row: TRow) => void;
}

/** A table that loads the next page when scrolled to its end (pair it with `useDataInfiniteScroll`). */
export function InfiniteScrollTable<TRow>({
  columns,
  data,
  loading = false,
  isFetchingNextPage = false,
  hasMore = false,
  height = 'auto',
  maxHeight = '20px',
  skeletonRows = 10,
  className,
  clickable = false,
  isFilteredEmpty,
  isSearchEmpty,
  isError = false,
  labels,
  errorAction,
  empty,
  onLoadMore,
  onSort,
  onRowClick,
}: InfiniteScrollTableProps<TRow>) {
  const text = mergeLabels(defaultTableLabels, labels);
  const { isRowClickable, handleRowClick } = useTableRowClick(clickable, onRowClick);
  const { table } = useDataTableState({ data, columns, onSort });
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const hasRows = table.getRowModel().rows.length > 0;

  useInfiniteScroll(container, () => onLoadMore?.(), {
    distance: 20,
    canLoadMore: hasMore && !isFetchingNextPage && !loading && !isError,
  });

  return (
    <UITable
      containerRef={setContainer}
      containerClass={cn(
        'rounded-md relative w-full',
        (maxHeight || height) && hasRows ? 'overflow-y-auto' : 'overflow-y-hidden',
        className
      )}
      containerStyle={{ height, maxHeight }}
      footer={
        isFetchingNextPage && (
          <div className="flex w-full justify-center py-4">
            <Icon
              icon="hugeicons--loading-03"
              className="size-6 animate-spin"
              testId="loading-icon"
            />
          </div>
        )
      }
    >
      <TableHeader className="bg-bg-surface sticky top-0 z-20 shadow-sm">
        <DataTableHead table={table} />
      </TableHeader>

      <DataTableBody
        table={table}
        columnCount={columns.length}
        text={text}
        showError={isError && !hasRows}
        loading={loading}
        skeletonRows={skeletonRows}
        isSearchEmpty={isSearchEmpty}
        isFilteredEmpty={isFilteredEmpty}
        empty={empty}
        errorAction={errorAction}
        isRowClickable={isRowClickable}
        onRowClick={handleRowClick}
      />
    </UITable>
  );
}
