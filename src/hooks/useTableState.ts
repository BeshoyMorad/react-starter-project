import { useCallback, useEffect, useState } from 'react';
import { readQueryState, resolveQueryState } from '@/lib/queryState';
import { resolveTableContract, type TableParams, type TableQueryState } from '@/lib/table';
import type { TableSort, TableStateOptions, TableStateReturn } from './types';
import { useTableUrlSync } from './useTableUrlSync';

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

  // What a shared link says beats the initial options. Read once, when the table is created.
  const [url] = useState(() => resolveQueryState(options.urlState));
  const [saved] = useState(() => readQueryState(url));

  const [search, setSearch] = useState(saved.search ?? initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(saved.search ?? initialSearch);
  const [filters, setFiltersState] = useState<TFilters>(
    () => ({ ...initialFilters, ...saved.filters }) as TFilters
  );
  const [storedSelections, setSelections] = useState<Record<string, unknown>>(() => ({
    ...saved.selections,
  }));
  const [itemsPerPage, setItemsPerPageState] = useState(saved.limit ?? limit);
  const [sorting, setSorting] = useState<TableSort>({
    sortKey: saved.sortKey ?? initialSort.sortKey,
    order: saved.order ?? initialSort.order,
  });
  // Pagination states
  const [page, setPage] = useState(
    paginationType === 'offset' && url?.page ? (saved.page ?? 1) : 1
  );
  const [cursor, setCursor] = useState<string | null>(
    paginationType === 'cursor' && url?.page ? (saved.cursor ?? null) : null
  );

  const setSelection = useCallback((key: string, option: unknown) => {
    const empty =
      option === undefined || option === null || (Array.isArray(option) && !option.length);
    setSelections((current) => {
      if (empty) {
        if (!(key in current)) return current;
        return Object.fromEntries(Object.entries(current).filter(([name]) => name !== key));
      }
      return { ...current, [key]: option };
    });
  }, []);
  const selectionOf = <TOption = Record<string, unknown>>(key: string) =>
    selections[key] as TOption | TOption[] | undefined;

  // A selection only makes sense while its filter has a value.
  const selections = Object.fromEntries(
    Object.entries(storedSelections).filter(([key]) =>
      hasValue((filters as Record<string, unknown>)[key])
    )
  );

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
    if (Object.keys(newFilters).length === 0) setSelections({});
    resetPaging();
  };

  const clearFilters = () => {
    setFiltersState({} as TFilters);
    setSelections({});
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

  useTableUrlSync(
    url,
    {
      debouncedSearch,
      itemsPerPage,
      sortKey: sorting.sortKey,
      order: sorting.order,
      page,
      cursor,
      filters,
      selections,
    },
    {
      setSearch: (value) => {
        setSearch(value);
        setDebouncedSearch(value);
      },
      setItemsPerPage: setItemsPerPageState,
      setSorting,
      setPage,
      setCursor,
      setFilters: setFiltersState,
      setSelections,
    },
    { limit, search: initialSearch, filters: initialFilters as TFilters, ...initialSort },
    paginationType
  );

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
    selections,
    setSelection,
    selectionOf,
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
