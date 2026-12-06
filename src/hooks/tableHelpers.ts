import { deriveTableStatus, type DataTableState, type TablePagination } from '@/lib/table';
import type { TableStateReturn } from './types';

// The parts `useDataTable` and `useDataInfiniteScroll` share, kept out of both so each stays short.

export interface TableStatusFlags {
  tableState: DataTableState;
  isEmpty: boolean;
  isSearchEmpty: boolean;
  isFilteredEmpty: boolean;
}

/** Which state to show (loading, error, rows or which empty message), plus a flag for each empty one. */
export function tableStatus(
  rowCount: number,
  query: { isLoading: boolean; isError: boolean },
  state: Pick<TableStateReturn, 'hasSearch' | 'hasFilters'>
): TableStatusFlags {
  const tableState = deriveTableStatus({
    rowCount,
    isLoading: query.isLoading,
    isError: query.isError,
    hasSearch: state.hasSearch,
    hasFilters: state.hasFilters,
  });

  return {
    tableState,
    isEmpty: tableState === 'empty',
    isSearchEmpty: tableState === 'search-empty',
    isFilteredEmpty: tableState === 'filtered-empty',
  };
}

export interface PageNavigation {
  goToNext: () => void;
  goToPrev: () => void;
  goToPage: (page: number) => void;
  changeLimit: (limit: number) => void;
}

/** Moves the table state the way the pagination allows: by page number or by cursor. */
export function pageNavigation(
  pagination: TablePagination | null,
  state: Pick<TableStateReturn, 'setPage' | 'setCursor' | 'setItemsPerPage'>
): PageNavigation {
  return {
    goToNext: () => {
      if (!pagination?.hasNext) return;
      if (pagination.kind === 'cursor') state.setCursor(pagination.nextCursor);
      else state.setPage(pagination.page + 1);
    },
    goToPrev: () => {
      if (!pagination?.hasPrev) return;
      if (pagination.kind === 'cursor') state.setCursor(pagination.prevCursor);
      else state.setPage(Math.max(1, pagination.page - 1));
    },
    goToPage: (page) => {
      if (pagination?.kind !== 'cursor') state.setPage(page);
    },
    changeLimit: (limit) => {
      state.setItemsPerPage(limit);
    },
  };
}
