import { describe, it, expect, beforeAll } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { setLocale, setupI18n } from '@/locales';
import { defaultTableLabels } from '@/components/data-table/labels';
import { useTableLabels } from './useTableLabels';

// The starter's translated table text: every label the table takes, in both locales.

beforeAll(async () => {
  await setupI18n();
});

describe('useTableLabels', () => {
  it('returns every table label in English, matching the component defaults', async () => {
    await setLocale('en');

    expect(renderHook(() => useTableLabels()).result.current).toEqual(defaultTableLabels);
  });

  it('returns Arabic text for every label', async () => {
    await setLocale('ar');
    const labels = renderHook(() => useTableLabels()).result.current;

    for (const key of Object.keys(defaultTableLabels) as (keyof typeof labels)[]) {
      expect(labels[key], key).not.toBe(defaultTableLabels[key]);
      expect(labels[key], key).not.toMatch(/^common\./);
    }
  });

  it('follows a language switch', async () => {
    await setLocale('en');
    const { result } = renderHook(() => useTableLabels());

    await act(() => setLocale('ar'));

    expect(result.current.next).not.toBe(defaultTableLabels.next);
    await setLocale('en');
  });
});
