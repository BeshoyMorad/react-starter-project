import { useEffect, useState } from 'react';
import { resolveTableContract, type TableParams, type TableQueryState } from '@/lib/table';
import type { TableSort, TableStateOptions, TableStateReturn } from './types';

const hasValue = (val: unknown) => {
  if (val === undefined || val === null || val === '') return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'object') return Object.keys(val).length > 0;
  return true;
};

// eslint-disable-next-line max-lines-per-function
export function useTableState<TFilters extends object>(
  options: TableStateOptions<TFilters>
): TableStateReturn<TFilters> {
  const {
    query,
    limit = 10,
    searchDebounce = 500,
    initialSearch = '',
    initialFilters = {},
    initialSort = {},
    paginationType = 'offset',
  } = options;
  const contract = resolveTableContract(options.contract);

  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [filters, setFiltersState] = useState<TFilters>(() => ({ ...initialFilters }) as TFilters);
  const [itemsPerPage, setItemsPerPageState] = useState(limit);
  const [sorting, setSorting] = useState<TableSort>(initialSort);
  // Pagination states
  const [page, setPage] = useState(1);
  const [cursor, setCursor] = useState<string | null>(null);

  // Search, filters, page size and sorting each start the list over from the first page.
  const resetPaging = () => {
    setPage(1);
    setCursor(null);
  };

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
      setCursor(null);
    }, searchDebounce);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch, searchDebounce]);

  const setFilters = (newFilters: Partial<TFilters>) => {
    setFiltersState((current) =>
      Object.keys(newFilters).length === 0
        ? ({} as TFilters)
        : ({ ...current, ...newFilters } as TFilters)
    );
    resetPaging();
  };

  const clearFilters = () => {
    setFiltersState({} as TFilters);
    resetPaging();
  };

  const setItemsPerPage = (next: number) => {
    if (next === itemsPerPage) return;
    setItemsPerPageState(next);
    resetPaging();
  };

  const sort = (next: TableSort) => {
    setSorting({ sortKey: next.sortKey, order: next.order });
    resetPaging();
  };

  const snapshot = (): TableQueryState => ({
    search: debouncedSearch || undefined,
    limit: itemsPerPage,
    sortKey: sorting.sortKey || undefined,
    order: sorting.order || undefined,
    filters: filters as Record<string, unknown>,
    page,
    cursor,
    paginationType,
    extra: query,
  });

  const buildParams = (overrides: Partial<TableQueryState> = {}): TableParams =>
    contract.toParams({ ...snapshot(), ...overrides });

  const hasSearch = search.trim().length > 0 || debouncedSearch.trim().length > 0;
  const hasFilters = Object.values(filters as Record<string, unknown>).some(hasValue);

  return {
    search,
    setSearch,
    debouncedSearch,
    isDebouncing: search !== debouncedSearch,
    filters,
    setFilters,
    clearFilters,
    hasSearch,
    hasFilters,
    hasActiveFilters: hasSearch || hasFilters,
    itemsPerPage,
    setItemsPerPage,
    baseParams: buildParams(),
    buildParams,
    page,
    setPage,
    cursor,
    setCursor,
    sortKey: sorting.sortKey,
    order: sorting.order,
    sort,
  };
}
