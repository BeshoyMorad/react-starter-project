import { useState } from 'react';
import type { BulletLegendItemInterface } from '@unovis/ts';
import { legendItemsFor } from './legend';

/** The legend state of a chart; it starts over (all shown) when the series names change. */
export function useLegendItems(names: string[], colors: string[]) {
  const key = names.join('\u0000');
  const [state, setState] = useState(() => ({ key, items: legendItemsFor(names, colors) }));
  const items = state.key === key ? state.items : legendItemsFor(names, colors);
  const setItems = (next: BulletLegendItemInterface[]) => setState({ key, items: next });
  return [items, setItems] as const;
}
