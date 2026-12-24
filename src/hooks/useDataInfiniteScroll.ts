import { useMemo } from 'react';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import {
  resolvePagination,
  resolveTableContract,
  resolveTableFetcher,
  type TablePage,
} from '@/lib/table';
import { pageNavigation, tableStatus } from './tableHelpers';
import { useTableState } from './useTableState';
import type { UseDataInfiniteScrollOptions, UseDataInfiniteScrollReturn } from './types';

/**
 * An infinite list backed by TanStack Query. Same `fetcher`, `contract` and options as
 * `useDataTable`. Offset lists ask for page 2, 3, ... by counting, so the backend does not have
 * to report the current page; cursor lists follow the cursor it returns.
 */
// eslint-disable-next-line max-lines-per-function -- most of it is one useInfiniteQuery options object
export function useDataInfiniteScroll<
  TData = unknown,
  TFilters extends object = object,
  TError = Error,
>(
  options: UseDataInfiniteScrollOptions<TFilters>
): UseDataInfiniteScrollReturn<TData, TFilters, TError> {
  const { endpoint, extractData } = options;
  const contract = resolveTableContract(options.contract);
  const fetcher = resolveTableFetcher(options.fetcher);
  // An infinite list has no page to share: the rest of the state is saved in the URL.
  const urlState = options.urlState
    ? { ...(options.urlState === true ? {} : options.urlState), page: false }
    : undefined;
  const state = useTableState<TFilters>({ ...options, contract, urlState });
  const kind = options.paginationType === 'cursor' ? 'cursor' : 'offset';
  const limit = state.itemsPerPage;

  const dynamicQueryKey = [...options.queryKey, 'infinite', state.baseParams];

  const readPage = (raw: unknown) => contract.fromResponse<TData>(raw, extractData);
  const paginationOf = (page: TablePage<TData>, pageParam: unknown) =>
    resolvePagination(page.pagination, {
      kind,
      page: typeof pageParam === 'number' ? pageParam : 1,
      limit,
      itemCount: page.items.length,
    });

  const {
    data: rawPages,
    fetchNextPage,
    hasNextPage,
    ...query
  } = useInfiniteQuery<unknown, TError>({
    queryKey: dynamicQueryKey,
    queryFn: ({ pageParam }) =>
      fetcher(
        endpoint,
        state.buildParams(
          kind === 'cursor'
            ? { cursor: typeof pageParam === 'string' ? pageParam : null }
            : { page: typeof pageParam === 'number' ? pageParam : 1 }
        )
      ),
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      const pagination = paginationOf(readPage(lastPage), lastPageParam);
      if (!pagination.hasNext) return undefined;
      if (kind === 'cursor') return pagination.nextCursor ?? undefined;
      return pagination.page + 1;
    },
    initialPageParam: kind === 'cursor' ? null : 1,
    placeholderData: keepPreviousData,
    staleTime: 0,
    ...(options.queryOptions ?? {}),
  });

  const pages = useMemo(
    () => rawPages?.pages.map((raw) => contract.fromResponse<TData>(raw, extractData)) ?? [],
    [rawPages, contract, extractData]
  );
  const data = useMemo<TData[]>(() => pages.flatMap((p) => p.items), [pages]);
  const last = pages.at(-1);
  const pagination = last ? paginationOf(last, rawPages?.pageParams.at(-1)) : null;

  return {
    ...state,
    ...query,
    dynamicQueryKey,
    data,
    pagination,
    extraData: pages.at(0)?.payload ?? null,
    ...tableStatus(data.length, query, state),
    changeLimit: pageNavigation(pagination, state).changeLimit,
    fetchNextPage,
    hasMore: hasNextPage,
  };
}
