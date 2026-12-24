import { useEffect, useRef } from 'react';
import { decodeQueryState, encodeQueryState, type ResolvedQueryState } from '@/lib/queryState';

interface SyncValues<TFilters extends object> {
  debouncedSearch: string;
  itemsPerPage: number;
  sortKey: string | undefined;
  order: 'ASC' | 'DESC' | undefined;
  page: number;
  cursor: string | null;
  filters: TFilters;
  selections: Record<string, unknown>;
}

interface SyncSetters<TFilters extends object> {
  setSearch: (value: string) => void;
  setItemsPerPage: (value: number) => void;
  setSorting: (value: { sortKey?: string; order?: 'ASC' | 'DESC' }) => void;
  setPage: (value: number) => void;
  setCursor: (value: string | null) => void;
  setFilters: (value: TFilters) => void;
  setSelections: (value: Record<string, unknown>) => void;
}

interface SyncDefaults<TFilters extends object> {
  limit: number;
  search: string;
  filters: TFilters;
  sortKey?: string;
  order?: 'ASC' | 'DESC';
}

/**
 * Writes the table state to the URL whenever it changes (search after its debounce), and reads it
 * back when the URL changes from outside (the back button). What the URL does not say goes back to
 * `defaults`.
 */
export function useTableUrlSync<TFilters extends object>(
  url: ResolvedQueryState | null,
  values: SyncValues<TFilters>,
  setters: SyncSetters<TFilters>,
  defaults: SyncDefaults<TFilters>,
  paginationType: 'offset' | 'cursor' | 'none'
): void {
  // The newest setters and defaults, read by the listener without resubscribing on every render.
  const latest = useRef({ setters, defaults });
  useEffect(() => {
    latest.current = { setters, defaults };
  });

  const { debouncedSearch, itemsPerPage, sortKey, order, page, cursor, filters, selections } =
    values;

  useEffect(() => {
    if (!url) return;
    const current = url.adapter.read();
    const next = encodeQueryState(
      {
        page: url.page && paginationType === 'offset' ? page : undefined,
        cursor: url.page && paginationType === 'cursor' ? cursor : undefined,
        limit: itemsPerPage === defaults.limit ? undefined : itemsPerPage,
        search: debouncedSearch,
        sortKey,
        order,
        filters: filters as Record<string, unknown>,
        selections,
      },
      { prefix: url.prefix },
      current
    );
    if (next !== current.replace(/^\?/, '')) url.adapter.write(next);
    // `defaults.limit` is fixed for the life of the table.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    url,
    paginationType,
    page,
    cursor,
    itemsPerPage,
    debouncedSearch,
    sortKey,
    order,
    filters,
    selections,
  ]);

  useEffect(() => {
    if (!url?.adapter.subscribe) return;
    return url.adapter.subscribe(() => {
      const { setters: set, defaults: initial } = latest.current;
      const saved = decodeQueryState(url.adapter.read(), {
        prefix: url.prefix,
        maxLimit: url.maxLimit,
      });
      set.setSearch(saved.search ?? initial.search);
      set.setItemsPerPage(saved.limit ?? initial.limit);
      set.setSorting({
        sortKey: saved.sortKey ?? initial.sortKey,
        order: saved.order ?? initial.order,
      });
      set.setFilters({ ...initial.filters, ...saved.filters } as TFilters);
      set.setSelections(saved.selections ?? {});
      set.setPage(saved.page ?? 1);
      set.setCursor(saved.cursor ?? null);
    });
  }, [url]);
}
