import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  resolvePagination,
  resolveTableContract,
  resolveTableFetcher,
  type TableParams,
} from '@/lib/table';
import { pageNavigation, tableStatus } from './tableHelpers';
import { useTableState } from './useTableState';
import type { UseTableOptions, UseDataTableReturn } from './types';

/**
 * A paginated table backed by TanStack Query.
 *
 * - The request params and the response shape come from the contract, the HTTP call from the
 *   fetcher. Both are set once with `configureTable` unless this call passes its own.
 * - `pagination` is always complete (see `resolvePagination`), whatever subset the backend sends.
 * - Pass `data`, `pagination` and the state flags to `Table`, and wire its events to the
 *   `goTo*` and `changeLimit` functions.
 */
export function useDataTable<TData = unknown, TFilters extends object = object, TError = Error>(
  options: UseTableOptions<TFilters>
): UseDataTableReturn<TData, TFilters, TError> {
  const { endpoint, extractData } = options;
  const contract = resolveTableContract(options.contract);
  const fetcher = resolveTableFetcher(options.fetcher);
  const paginationType = options.paginationType ?? 'offset';
  const state = useTableState<TFilters>({ ...options, contract });

  const dynamicQueryKey = [...options.queryKey, state.baseParams];

  const { data: rawResponse, ...query } = useQuery<unknown, TError>({
    queryKey: dynamicQueryKey,
    // The params are the last part of the key, so the request always matches its cache entry.
    queryFn: ({ queryKey }) => fetcher(endpoint, queryKey.at(-1) as TableParams),
    staleTime: 0,
    placeholderData: keepPreviousData,
    ...(options.queryOptions ?? {}),
  });

  const page = useMemo(
    () => (rawResponse == null ? null : contract.fromResponse<TData>(rawResponse, extractData)),
    [rawResponse, contract, extractData]
  );

  const data = useMemo<TData[]>(() => page?.items ?? [], [page]);

  const pagination =
    !page || paginationType === 'none'
      ? null
      : resolvePagination(page.pagination, {
          kind: paginationType,
          page: state.page,
          limit: state.itemsPerPage,
          itemCount: page.items.length,
        });

  return {
    ...state,
    ...query,
    dynamicQueryKey,
    data,
    pagination,
    extraData: page?.payload ?? null,
    ...tableStatus(data.length, query, state),
    ...pageNavigation(pagination, state),
  };
}
