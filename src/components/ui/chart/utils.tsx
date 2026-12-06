import type { ReactElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

/**
 * Renders an element to HTML now. Unovis tooltips take HTML strings, so React tooltips are drawn
 * this way (static: no state or handlers survive).
 */
export function renderToHtml(element: ReactElement): string {
  const div = document.createElement('div');
  const root = createRoot(div);
  flushSync(() => root.render(element));
  const html = div.innerHTML;
  root.unmount();
  return html;
}

/** Each datum's tooltip HTML, made once: unovis asks again on every mouse move. */
export function cachedTemplate<D extends object, A extends unknown[]>(
  build: (datum: D, ...rest: A) => string
) {
  const cache = new WeakMap<D, string>();
  return (datum: D, ...rest: A): string => {
    const hit = cache.get(datum);
    if (hit !== undefined) return hit;
    const html = build(datum, ...rest);
    cache.set(datum, html);
    return html;
  };
}

/**
 * A crosshair template that draws `Component` (usually `ChartTooltipContent`) with the hovered
 * datum as `payload`. For hand-built unovis charts inside a `ChartContainer`.
 */
export function componentToString<P extends object>(
  config: unknown,
  Component: (
    props: P & { payload: Record<string, unknown>; config: unknown; x: number | Date }
  ) => ReactElement | null,
  props?: P
) {
  return cachedTemplate((datum: Record<string, unknown>, x: number | Date) => {
    const payload = (
      'data' in datum && typeof datum.data === 'object' && datum.data !== null ? datum.data : datum
    ) as Record<string, unknown>;
    return renderToHtml(<Component {...(props as P)} payload={payload} config={config} x={x} />);
  });
}
