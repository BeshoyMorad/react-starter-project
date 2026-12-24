import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createContract } from '@/lib/table';
import { decodeQueryState, encodeQueryState } from '@/lib/queryState';
import { useTableState } from './useTableState';
import type { TableStateOptions } from './types';

// Characterization specs: they pin the behavior (including the wire format of `baseParams`)
// shared with the Vue starter.

const setup = <TFilters extends object>(options: TableStateOptions<TFilters> = {}) => {
  const { result } = renderHook(() => useTableState<TFilters>(options));
  return () => result.current;
};

describe('useTableState', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('defaults', () => {
    it('starts on page 1 with limit 10 and no search, filters or sort', () => {
      const state = setup();

      expect(state().page).toBe(1);
      expect(state().cursor).toBeNull();
      expect(state().itemsPerPage).toBe(10);
      expect(state().search).toBe('');
      expect(state().sortKey).toBeUndefined();
      expect(state().order).toBeUndefined();
      expect(state().baseParams).toEqual({ limit: 10, page: 1 });
    });

    it('applies initial options', () => {
      const state = setup({
        limit: 25,
        initialSearch: 'abc',
        initialFilters: { status: 'active' },
        initialSort: { sortKey: 'name', order: 'DESC' },
      });

      expect(state().itemsPerPage).toBe(25);
      expect(state().search).toBe('abc');
      expect(state().filters).toEqual({ status: 'active' });
      expect(state().sortKey).toBe('name');
      expect(state().order).toBe('DESC');
    });
  });

  describe('baseParams wire format', () => {
    it('prefixes filters with filters[...] by default', () => {
      const state = setup({ initialFilters: { status: 'active', role: 'admin' } });

      expect(state().baseParams).toMatchObject({
        'filters[status]': 'active',
        'filters[role]': 'admin',
      });
    });

    it('puts filters at the root when the contract is flat', () => {
      const state = setup({
        contract: createContract({ request: { filters: 'flat' } }),
        initialFilters: { status: 'active' },
      });

      expect(state().baseParams.status).toBe('active');
      expect(state().baseParams).not.toHaveProperty('filters[status]');
    });

    it('keeps false and 0 but drops undefined, null and empty-string filters', () => {
      const state = setup({ initialFilters: { a: false, b: 0, c: undefined, d: null, e: '' } });

      expect(state().baseParams).toMatchObject({ 'filters[a]': false, 'filters[b]': 0 });
      expect(state().baseParams).not.toHaveProperty('filters[c]');
      expect(state().baseParams).not.toHaveProperty('filters[d]');
      expect(state().baseParams).not.toHaveProperty('filters[e]');
    });

    it('sends sortKey and order only when set', () => {
      const state = setup();
      expect(state().baseParams).not.toHaveProperty('sortKey', expect.anything());

      act(() => state().sort({ sortKey: 'name', order: 'ASC' }));

      expect(state().baseParams).toMatchObject({ sortKey: 'name', order: 'ASC' });
    });

    it('merges the extra query and lets it override built-in params', () => {
      const { result, rerender } = renderHook(
        ({ query }: { query: { limit?: number; tenant: string } }) => useTableState({ query }),
        { initialProps: { query: { tenant: 'a' } as { limit?: number; tenant: string } } }
      );

      expect(result.current.baseParams.tenant).toBe('a');

      rerender({ query: { tenant: 'b', limit: 99 } });

      expect(result.current.baseParams.tenant).toBe('b');
      expect(result.current.baseParams.limit).toBe(99);
    });

    it('sends page for offset pagination and never a cursor', () => {
      const state = setup({ paginationType: 'offset' });
      act(() => {
        state().setPage(3);
        state().setCursor('abc');
      });

      expect(state().baseParams.page).toBe(3);
      expect(state().baseParams).not.toHaveProperty('cursor');
    });

    it('sends cursor only once it is set for cursor pagination, and never a page', () => {
      const state = setup({ paginationType: 'cursor' });
      expect(state().baseParams).not.toHaveProperty('cursor');
      expect(state().baseParams).not.toHaveProperty('page');

      act(() => state().setCursor('next-1'));

      expect(state().baseParams.cursor).toBe('next-1');
      expect(state().baseParams).not.toHaveProperty('page');
    });

    it('sends neither page nor cursor when pagination type is none', () => {
      const state = setup({ paginationType: 'none' });

      expect(state().baseParams).not.toHaveProperty('page');
      expect(state().baseParams).not.toHaveProperty('cursor');
    });
  });

  describe('search', () => {
    it('debounces the search value used in params', () => {
      const state = setup({ searchDebounce: 300 });

      act(() => state().setSearch('john'));
      expect(state().isDebouncing).toBe(true);
      expect(state().debouncedSearch).toBe('');
      expect(state().baseParams.search).toBeUndefined();

      act(() => vi.advanceTimersByTime(300));

      expect(state().isDebouncing).toBe(false);
      expect(state().debouncedSearch).toBe('john');
      expect(state().baseParams.search).toBe('john');
    });

    it('restarts the wait on each keystroke', () => {
      const state = setup({ searchDebounce: 300 });

      act(() => state().setSearch('jo'));
      act(() => vi.advanceTimersByTime(200));
      act(() => state().setSearch('john'));
      act(() => vi.advanceTimersByTime(200));

      expect(state().debouncedSearch).toBe('');

      act(() => vi.advanceTimersByTime(100));

      expect(state().debouncedSearch).toBe('john');
    });

    it('omits an empty search from params', () => {
      const state = setup({ initialSearch: '' });

      expect(state().baseParams.search).toBeUndefined();
    });
  });

  describe('pagination reset', () => {
    it('resets page and cursor when the limit changes', () => {
      const state = setup();
      act(() => {
        state().setPage(4);
        state().setCursor('abc');
      });

      act(() => state().setItemsPerPage(20));

      expect(state().page).toBe(1);
      expect(state().cursor).toBeNull();
    });

    it('resets the page when filters change', () => {
      const state = setup();
      act(() => state().setPage(4));

      act(() => state().setFilters({ status: 'active' }));

      expect(state().page).toBe(1);
    });

    it('resets the page when sorting changes', () => {
      const state = setup();
      act(() => state().setPage(4));

      act(() => state().sort({ sortKey: 'name', order: 'ASC' }));

      expect(state().page).toBe(1);
    });

    it('resets the page when the debounced search changes', () => {
      const state = setup({ searchDebounce: 100 });
      act(() => state().setPage(4));

      act(() => state().setSearch('x'));
      expect(state().page).toBe(4);
      act(() => vi.advanceTimersByTime(100));

      expect(state().page).toBe(1);
    });

    it('does not reset the page when only the page changes', () => {
      const state = setup();

      act(() => state().setPage(5));

      expect(state().page).toBe(5);
    });
  });

  describe('filters', () => {
    it('merges partial filters', () => {
      const state = setup<{ a?: string; b?: string }>({ initialFilters: { a: '1' } });

      act(() => state().setFilters({ b: '2' }));

      expect(state().filters).toEqual({ a: '1', b: '2' });
    });

    it('clears all filters when setFilters gets an empty object', () => {
      const state = setup({ initialFilters: { a: '1' } });

      act(() => state().setFilters({}));

      expect(state().filters).toEqual({});
    });

    it('clears all filters with clearFilters', () => {
      const state = setup({ initialFilters: { a: '1' } });

      act(() => state().clearFilters());

      expect(state().filters).toEqual({});
      expect(state().hasFilters).toBe(false);
    });
  });

  describe('hasSearch, hasFilters, hasActiveFilters', () => {
    it('treats whitespace-only search as no search', () => {
      expect(setup({ initialSearch: '   ' })().hasSearch).toBe(false);
    });

    it('detects search from the raw value before the debounce settles', () => {
      const state = setup();

      act(() => state().setSearch('a'));

      expect(state().hasSearch).toBe(true);
    });

    it.each([
      ['a non-empty string', { a: 'x' }, true],
      ['false', { a: false }, true],
      ['0', { a: 0 }, true],
      ['an empty string', { a: '' }, false],
      ['null', { a: null }, false],
      ['undefined', { a: undefined }, false],
      ['an empty array', { a: [] }, false],
      ['a non-empty array', { a: [1] }, true],
      ['an empty object', { a: {} }, false],
      ['a non-empty object', { a: { b: 1 } }, true],
    ])('hasFilters for %s', (_label, initialFilters, expected) => {
      expect(setup({ initialFilters })().hasFilters).toBe(expected);
    });

    it('hasActiveFilters is true for search alone or filters alone', () => {
      expect(setup({ initialSearch: 'a' })().hasActiveFilters).toBe(true);
      expect(setup({ initialFilters: { a: 1 } })().hasActiveFilters).toBe(true);
      expect(setup()().hasActiveFilters).toBe(false);
    });
  });

  describe('urlState', () => {
    const memoryAdapter = (initial = '') => {
      let search = initial;
      const listeners = new Set<() => void>();
      return {
        read: () => search,
        write: vi.fn((next: string) => {
          search = next;
        }),
        subscribe: (cb: () => void) => {
          listeners.add(cb);
          return () => {
            listeners.delete(cb);
          };
        },
        change: (next: string) => {
          search = next;
          listeners.forEach((cb) => cb());
        },
      };
    };
    const company = { id: 42, name: 'Acme', logo: 'https://cdn.test/acme.png' };

    it('does nothing to the URL unless it is asked to', () => {
      const state = setup();
      act(() => state().setPage(3));
      expect(state().page).toBe(3);
    });

    it('starts from what a shared link says, over the initial options', () => {
      const adapter = memoryAdapter(
        encodeQueryState({
          page: 4,
          limit: 50,
          search: 'ana',
          sortKey: 'name',
          order: 'DESC',
          filters: { company: 42 },
          selections: { company },
        })
      );
      const state = setup({
        urlState: { adapter },
        limit: 10,
        initialSearch: 'zed',
        initialFilters: { status: 'active' },
      });

      expect(state().page).toBe(4);
      expect(state().itemsPerPage).toBe(50);
      expect(state().search).toBe('ana');
      expect(state().sortKey).toBe('name');
      expect(state().order).toBe('DESC');
      expect(state().filters).toEqual({ status: 'active', company: 42 });
      expect(state().selectionOf('company')).toEqual(company);
      expect(state().baseParams).toMatchObject({ page: 4, limit: 50, search: 'ana' });
    });

    it('writes page, limit, sort and filters, and leaves the default state out', () => {
      const adapter = memoryAdapter('tab=billing');
      const state = setup({ urlState: { adapter } });

      act(() => state().setPage(2));
      expect(adapter.read()).toBe('tab=billing&page=2');

      act(() => {
        state().setItemsPerPage(20);
        state().sort({ sortKey: 'name', order: 'ASC' });
      });
      const params = new URLSearchParams(adapter.read());
      expect(params.get('tab')).toBe('billing');
      expect(params.get('limit')).toBe('20');
      expect(params.get('sortKey')).toBe('name');
      expect(params.get('page')).toBeNull();
    });

    it('waits for the search debounce before writing it', () => {
      const adapter = memoryAdapter();
      const state = setup({ urlState: { adapter }, searchDebounce: 300 });

      act(() => state().setSearch('ana'));
      expect(adapter.read()).toBe('');
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(new URLSearchParams(adapter.read()).get('search')).toBe('ana');
    });

    it('saves the selected option with its filter and restores it from the link', () => {
      const adapter = memoryAdapter();
      const state = setup({ urlState: { adapter } });

      act(() => {
        state().setFilters({ company: 42 });
        state().setSelection('company', company);
      });

      const link = adapter.read();
      expect(decodeQueryState(link)).toMatchObject({
        filters: { company: 42 },
        selections: { company },
      });

      const opened = setup({ urlState: { adapter: memoryAdapter(link) } });
      expect(opened().filters).toEqual({ company: 42 });
      expect(opened().selectionOf('company')).toEqual(company);
    });

    it('drops a selection when its filter is cleared, and all of them with clearFilters', () => {
      const adapter = memoryAdapter();
      const state = setup({ urlState: { adapter } });
      act(() => {
        state().setFilters({ company: 42, owner: 7 });
        state().setSelection('company', company);
        state().setSelection('owner', [{ id: 7, name: 'Ana' }]);
      });

      act(() => state().setFilters({ company: undefined }));
      expect(state().selections).toEqual({ owner: [{ id: 7, name: 'Ana' }] });

      act(() => state().clearFilters());
      expect(state().selections).toEqual({});
      expect(adapter.read()).toBe('');
    });

    it('removes a selection set to undefined or an empty list', () => {
      const state = setup();
      act(() => state().setSelection('company', company));
      act(() => {
        state().setSelection('company', undefined);
        state().setSelection('owners', []);
      });
      expect(state().selections).toEqual({});
    });

    it('ignores a broken link and starts from the defaults', () => {
      const state = setup({
        urlState: { adapter: memoryAdapter('page=-4&limit=zzz&f=%%%&s=nope&order=up') },
      });
      expect(state().page).toBe(1);
      expect(state().itemsPerPage).toBe(10);
      expect(state().filters).toEqual({});
    });

    it('keeps the page out of the URL when asked, and uses the cursor for cursor paging', () => {
      const noPage = memoryAdapter();
      const a = setup({ urlState: { adapter: noPage, page: false } });
      act(() => a().setPage(3));
      expect(noPage.read()).toBe('');

      const cursorAdapter = memoryAdapter();
      const b = setup({ urlState: { adapter: cursorAdapter }, paginationType: 'cursor' });
      act(() => b().setCursor('abc'));
      expect(new URLSearchParams(cursorAdapter.read()).get('cursor')).toBe('abc');
      expect(new URLSearchParams(cursorAdapter.read()).get('page')).toBeNull();
    });

    it('prefixes the params so two tables on one page keep their own state', () => {
      const adapter = memoryAdapter();
      const users = setup({ urlState: { adapter, prefix: 'u_' } });
      const orders = setup({ urlState: { adapter, prefix: 'o_' } });
      act(() => users().setPage(2));
      act(() => orders().setPage(5));
      expect(new URLSearchParams(adapter.read()).get('u_page')).toBe('2');
      expect(new URLSearchParams(adapter.read()).get('o_page')).toBe('5');
    });

    it('follows the back button', () => {
      const adapter = memoryAdapter();
      const state = setup({ urlState: { adapter }, initialFilters: { status: 'all' } });
      act(() => state().setFilters({ status: 'active' }));

      act(() => adapter.change(encodeQueryState({ page: 3, limit: 25 })));
      expect(state().itemsPerPage).toBe(25);
      expect(state().filters).toEqual({ status: 'all' });
    });
  });
});
