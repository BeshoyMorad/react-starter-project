import { useEffect, useRef, type CSSProperties } from 'react';
import { Donut, type BulletLegendItemInterface } from '@unovis/ts';
import { VisDonut, VisSingleContainer } from '@unovis/react';
import { cn } from '@/utils';
import {
  ChartLegend,
  ChartSingleTooltip,
  defaultColors,
  toggleLegendItems,
  type DonutChartProps,
} from '@/components/ui/chart';
import { useLegendItems } from '@/components/ui/chart/useLegendItems';

/** Dims the slices of hidden series (unovis has no per-slice opacity option). */
function syncSegmentStates(
  container: HTMLElement | null,
  items: BulletLegendItemInterface[],
  filterOpacity: number
) {
  if (!container) return;
  const hasInactive = items.some((item) => item.inactive);
  container.querySelectorAll<SVGPathElement>('path[unovis-pattern-index]').forEach((el) => {
    const idx = Number.parseInt(el.getAttribute('unovis-pattern-index') ?? '', 10);
    const inactive = hasInactive && (items[idx]?.inactive ?? false);
    el.toggleAttribute('data-inactive', inactive);
    el.style.setProperty('opacity', inactive ? `${filterOpacity}` : '1', 'important');
  });
}

export function DonutChart<T extends Record<string, unknown>>({
  data,
  index,
  category,
  colors: colorsProp,
  margin = { top: 0, bottom: 0, left: 0, right: 0 },
  filterOpacity = 0.2,
  showLegend = true,
  showTooltip = true,
  type = 'donut',
  sortFunction = () => undefined,
  valueFormatter = (tick: number) => `${tick}`,
  centralLabel,
  centralSubLabel,
  arcWidth = 28,
  cornerRadius = 4,
  padAngle = 0.02,
  center,
  renderTooltip,
  className,
  children,
}: DonutChartProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const colors = colorsProp?.length
    ? colorsProp
    : defaultColors(data.filter((d) => d[category]).length);
  const [legendItems, setLegendItems] = useLegendItems(
    data.map((item) => String(item[index])),
    colors
  );

  const hasInactive = legendItems.some((item) => item.inactive);
  const activeCategoryIndex = hasInactive ? legendItems.findIndex((item) => !item.inactive) : -1;
  const donutColors = hasInactive
    ? colors.map((c, i) =>
        legendItems[i]?.inactive
          ? `color-mix(in srgb, ${c} ${filterOpacity * 100}%, transparent)`
          : c
      )
    : colors;
  const totalValue = data.reduce((sum, row) => sum + Number(row[category] ?? 0), 0);

  // Unovis redraws the slices after React commits; restyle them on the next frame.
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      syncSegmentStates(containerRef.current, legendItems, filterOpacity)
    );
    return () => cancelAnimationFrame(frame);
  }, [legendItems, filterOpacity]);

  const onSegmentClick = (d: { index?: number }, _event: PointerEvent, i: number) => {
    setLegendItems(toggleLegendItems(legendItems, typeof d?.index === 'number' ? d.index : i));
  };

  return (
    <div
      className={cn(
        'flex w-full flex-col items-center justify-between gap-6 md:flex-row',
        className
      )}
    >
      <div
        ref={containerRef}
        className="relative flex min-h-55 w-full flex-1 items-center justify-center"
        style={{ '--vis-donut-filter-opacity': `${filterOpacity}` } as CSSProperties}
        data-active-index={activeCategoryIndex}
      >
        <VisSingleContainer<T[]>
          className="w-full"
          style={{ height: '100%' }}
          margin={margin}
          data={data}
        >
          {showTooltip && (
            <ChartSingleTooltip
              selector={Donut.selectors.segment}
              index={index}
              category={category}
              items={legendItems}
              valueFormatter={valueFormatter}
              renderTooltip={renderTooltip}
            />
          )}

          <VisDonut<T>
            value={(d: T) => Number(d[category])}
            sortFunction={sortFunction as (a: T, b: T) => number}
            color={donutColors}
            arcWidth={type === 'donut' ? arcWidth : 0}
            cornerRadius={cornerRadius}
            padAngle={padAngle}
            centralLabel={
              center
                ? undefined
                : (centralLabel ?? (type === 'donut' ? valueFormatter(totalValue) : undefined))
            }
            centralSubLabel={center ? undefined : centralSubLabel}
            events={{ [Donut.selectors.segment]: { click: onSegmentClick } }}
          />

          {children}
        </VisSingleContainer>

        {center && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            {center}
          </div>
        )}
      </div>

      {showLegend && (
        <div className="flex min-w-0 items-center justify-center md:max-w-2/5">
          <ChartLegend className="w-auto" items={legendItems} onItemsChange={setLegendItems} />
        </div>
      )}
    </div>
  );
}
