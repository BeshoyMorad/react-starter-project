import type { QueryStateConfig } from '@/lib/queryState';
import type { QueryKey, UseInfiniteQueryResult, UseQueryResult } from '@tanstack/react-query';
import type {
  DataTableState,
  TableContract,
  TableFetcher,
  TablePagination,
  TableParams,
  TableQueryState,
} from '@/lib/table';

export type { DataTableState, TableParams } from '@/lib/table';

// ── Table State Types ─────────────────────────────────────────────────────────

export interface TableSort {
  sortKey?: string;
  order?: 'ASC' | 'DESC';
}

export interface TableStateOptions<TFilters extends object = object> {
  /** Save page, limit, search, sort, filters and the selected filter options in the URL. */
  urlState?: boolean | QueryStateConfig;
  /** Extra params sent with every request; they win over the built-in ones. */
  query?: TFilters;
  limit?: number;
  searchDebounce?: number;
  initialSearch?: string;
  initialFilters?: object;
  initialSort?: TableSort;
  paginationType?: 'offset' | 'cursor' | 'none';
  /** API contract: request param names and response shape. Defaults to `configureTable`'s. */
  contract?: TableContract;
}

export interface TableStateReturn<TFilters extends object = object> {
  search: string;
  setSearch: (search: string) => void;
  debouncedSearch: string;
  isDebouncing: boolean;
  filters: TFilters;
  setFilters: (newFilters: Partial<TFilters>) => void;
  clearFilters: () => void;
  /**
   * The option objects behind filter values (`{ id, name, logo }` of a company picked in an
   * infinite-scroll select), by filter name. They are saved in the URL with the filters, so a
   * shared link can fill the select without finding the option in a page of results.
   */
  selections: Record<string, unknown>;
  /** Stores (or with `undefined`, an empty list, removes) the options behind one filter. */
  setSelection: (key: string, option: unknown) => void;
  /** What to pass a select as `initialOptions` for one filter. */
  selectionOf: <TOption = Record<string, unknown>>(key: string) => TOption | TOption[] | undefined;
  hasSearch: boolean;
  hasFilters: boolean;
  hasActiveFilters: boolean;
  itemsPerPage: number;
  setItemsPerPage: (limit: number) => void;
  baseParams: TableParams;
  /** Builds params for the current state, with optional overrides (used for infinite paging). */
  buildParams: (overrides?: Partial<TableQueryState>) => TableParams;
  page: number;
  setPage: (page: number) => void;
  cursor: string | null;
  setCursor: (cursor: string | null) => void;
  sortKey: string | undefined;
  order: 'ASC' | 'DESC' | undefined;
  sort: (sorting: TableSort) => void;
}

// ── Data & Fetch Common Types ────────────────────────────────────────────────

export interface BaseDataFetchOptions<
  TFilters extends object = object,
> extends TableStateOptions<TFilters> {
  queryKey: QueryKey;
  endpoint: string;
  /** Transport: sends the request. Defaults to `configureTable`'s. */
  fetcher?: TableFetcher;
  /** More TanStack Query options (`enabled`, `staleTime`, ...). */
  queryOptions?: object;
  extractData?: (data: unknown) => unknown[];
}

export interface BaseDataQueryReturn<TData> {
  data: TData[];
  /** Complete pagination for `Table` (see `resolvePagination`); null before the first response. */
  pagination: TablePagination | null;
  /** The backend's payload for the rows, for fields sent next to them. */
  extraData: unknown;
  isEmpty: boolean;
  isSearchEmpty: boolean;
  isFilteredEmpty: boolean;
  tableState: DataTableState;
  dynamicQueryKey: QueryKey;
  changeLimit: (limit: number) => void;
}

// ── useDataTable Types ───────────────────────────────────────────────────────

export type UseTableOptions<TFilters extends object = object> = BaseDataFetchOptions<TFilters>;

export type UseDataTableReturn<
  TData,
  TFilters extends object = object,
  TError = Error,
> = TableStateReturn<TFilters> &
  BaseDataQueryReturn<TData> &
  Omit<UseQueryResult<unknown, TError>, 'data'> & {
    goToNext: () => void;
    goToPrev: () => void;
    goToPage: (page: number) => void;
  };

// ── useDataInfiniteScroll Types ──────────────────────────────────────────────

export type UseDataInfiniteScrollOptions<TFilters extends object = object> =
  BaseDataFetchOptions<TFilters>;

export type UseDataInfiniteScrollReturn<
  TData,
  TFilters extends object = object,
  TError = Error,
> = TableStateReturn<TFilters> &
  BaseDataQueryReturn<TData> &
  Omit<UseInfiniteQueryResult<unknown, TError>, 'data' | 'hasNextPage'> & {
    hasMore: boolean;
  };
