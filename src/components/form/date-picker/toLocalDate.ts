import type { DateInput } from './types';

/** The day a value stands for, in local time. Date-only strings are not shifted by the offset. */
export function toLocalDate(value: DateInput): Date | undefined {
  if (!value) return undefined;
  if (typeof value === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
