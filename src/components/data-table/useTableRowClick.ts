import type { MouseEvent } from 'react';

const INTERACTIVE =
  'button, a, input, select, textarea, [role="menuitem"], [role="button"], svg, path';

/** Row clicks that ignore clicks on the row's own buttons, links and inputs. */
export function useTableRowClick<TRow>(clickable: boolean, onRowClick?: (row: TRow) => void) {
  const handleRowClick = (row: TRow, event: MouseEvent) => {
    if (!clickable) return;
    const target = event.target as HTMLElement | null;
    if (!target || target.closest(INTERACTIVE)) return;

    onRowClick?.(row);
  };

  return { isRowClickable: clickable, handleRowClick };
}
