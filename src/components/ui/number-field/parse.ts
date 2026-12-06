/** The group and decimal symbols a locale writes numbers with. */
function separators(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  return {
    group: parts.find((part) => part.type === 'group')?.value ?? ',',
    decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
  };
}

/**
 * Reads what the user typed back into a number: `1,234.5`, `$1,234.50`, `50%` (with a percent
 * format). Empty or unreadable text gives `undefined`.
 */
export function parseNumber(
  text: string,
  locale: string,
  formatOptions?: Intl.NumberFormatOptions
): number | undefined {
  const { group, decimal } = separators(locale);
  const normalized = text
    .trim()
    .split(group)
    .join('')
    .replace(decimal, '.')
    .replace(/[^\d.-]/g, '');
  if (!normalized || normalized === '-' || normalized === '.') return undefined;

  const value = Number(normalized);
  if (!Number.isFinite(value)) return undefined;
  return formatOptions?.style === 'percent' ? value / 100 : value;
}

export function formatNumberValue(
  value: number | undefined,
  locale: string,
  formatOptions?: Intl.NumberFormatOptions
): string {
  if (value === undefined || Number.isNaN(value)) return '';
  return new Intl.NumberFormat(locale, { useGrouping: false, ...formatOptions }).format(value);
}

export function clamp(value: number, min?: number, max?: number): number {
  let result = value;
  if (min !== undefined) result = Math.max(result, min);
  if (max !== undefined) result = Math.min(result, max);
  return result;
}

/** Adds `delta` without floating-point noise (0.1 + 0.2 stays 0.3). */
export function addStep(value: number, delta: number): number {
  const decimals = (n: number) => (String(n).split('.')[1] ?? '').length;
  const precision = Math.max(decimals(value), decimals(delta));
  return Number((value + delta).toFixed(precision));
}
