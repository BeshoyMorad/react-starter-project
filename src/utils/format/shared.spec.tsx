import { describe, it, expect, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { useState } from 'react';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  getFormatDefaults,
  resetFormatDefaults,
  setFormatDefaults,
  toNumber,
} from './index';

afterEach(resetFormatDefaults);

describe('format defaults', () => {
  it('start as en-US, USD and an em dash', () => {
    expect(getFormatDefaults()).toEqual({ locale: 'en-US', fallback: '—', currency: 'USD' });
  });

  it('change the locale, currency and fallback for every formatter', () => {
    setFormatDefaults({ locale: 'de-DE', currency: 'EUR', fallback: 'n/a' });

    expect(formatNumber(1234.5)).toBe('1.234,5');
    expect(formatCurrency(1234.5)).toBe('1.234,50\u00a0€');
    expect(formatDate(null)).toBe('n/a');
  });

  it('a call option still wins over the defaults', () => {
    setFormatDefaults({ locale: 'de-DE' });

    expect(formatNumber(1234.5, { locale: 'en-US' })).toBe('1,234.5');
    expect(formatNumber(null, { fallback: '' })).toBe('');
  });
});

describe('format defaults that follow the app language', () => {
  it('read a function on every call', () => {
    let language = 'en-US';
    setFormatDefaults({ locale: () => language });
    expect(formatNumber(1234.5)).toBe('1,234.5');

    language = 'de-DE';
    expect(formatNumber(1234.5)).toBe('1.234,5');
  });

  it('re-render a component when the function reads its language state', () => {
    let switchLanguage!: (next: string) => void;
    function Price() {
      const [locale, setLocale] = useState('en-US');
      switchLanguage = setLocale;
      setFormatDefaults({ locale: () => locale });
      return <p>{formatNumber(1234.5)}</p>;
    }
    render(<Price />);
    expect(screen.getByText('1,234.5')).toBeInTheDocument();

    act(() => switchLanguage('de-DE'));

    expect(screen.getByText('1.234,5')).toBeInTheDocument();
  });
});

describe('toNumber', () => {
  it.each([
    [5, 5],
    ['1.5', 1.5],
    [' 7 ', 7],
    ['', null],
    ['  ', null],
    ['abc', null],
    [Number.NaN, null],
    [Number.POSITIVE_INFINITY, null],
    [null, null],
    [undefined, null],
    [{}, null],
  ])('%j gives %j', (input, expected) => {
    expect(toNumber(input)).toBe(expected);
  });
});
