import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createContract } from '@/lib/table';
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
});
