import type { BulletLegendItemInterface } from '@unovis/ts';
import type { ChartTooltipProps } from './interface';

const omitKey = (datum: Record<string, unknown>, key: string) =>
  Object.entries(datum).filter(([name]) => name !== key);

/** XY charts: the hovered row's index value as the title, one line per other field. */
export function crosshairTooltipData(
  datum: Record<string, unknown>,
  index: string,
  items: BulletLegendItemInterface[],
  format: (value: number) => string
): ChartTooltipProps {
  return {
    title: String(datum[index] ?? ''),
    data: omitKey(datum, index).map(([key, value]) => {
      const legend = items.find((item) => item.name === key);
      return {
        name: String(legend?.name ?? key),
        color: String(legend?.color ?? ''),
        value: typeof value === 'number' ? format(value) : String(value ?? ''),
      };
    }),
  };
}

/** Donut and pie: the hovered slice's name as the title and its value. */
export function sliceTooltipData(
  datum: Record<string, unknown>,
  sliceIndex: number,
  index: string,
  category: string | undefined,
  items: BulletLegendItemInterface[],
  format: (value: number) => string,
  fallbackColor = 'currentColor'
): ChartTooltipProps {
  const raw = ((datum as { data?: Record<string, unknown> }).data ?? datum) as Record<
    string,
    unknown
  >;
  const legend = items[sliceIndex];
  const valueKey =
    category || Object.keys(raw).find((key) => key !== index && typeof raw[key] === 'number') || '';
  const value = raw[valueKey] ?? (datum as { value?: unknown }).value;

  return {
    title: String(raw[index] || legend?.name || ''),
    data: [
      {
        name: category ? String(category) : String(legend?.name || 'Value'),
        value: format(Number(value)),
        color: String(legend?.color || fallbackColor),
      },
    ],
  };
}
