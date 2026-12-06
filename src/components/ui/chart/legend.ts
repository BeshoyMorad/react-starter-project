import type { BulletLegendItemInterface } from '@unovis/ts';

/**
 * A legend click: isolates the clicked series, or shows every series again when the clicked one
 * is already the only one shown.
 */
export function toggleLegendItems(
  items: BulletLegendItemInterface[],
  index: number
): BulletLegendItemInterface[] {
  const isActive = !items[index]?.inactive;
  const isFiltered = items.some((item) => item.inactive);
  if (isFiltered && isActive) return items.map((item) => ({ ...item, inactive: false }));
  return items.map((item, i) => ({ ...item, inactive: i !== index }));
}

/** One legend entry per name, all shown. */
export const legendItemsFor = (names: string[], colors: string[]): BulletLegendItemInterface[] =>
  names.map((name, i) => ({ name, color: colors[i], inactive: false }));

export const isInactive = (items: BulletLegendItemInterface[], name: string) =>
  items.find((item) => item.name === name)?.inactive ?? false;
