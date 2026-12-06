import { GroupedBar, StackedBar } from '@unovis/ts';
import { VisGroupedBar, VisStackedBar } from '@unovis/react';
import { defaultColors, type BaseChartProps } from '@/components/ui/chart';
import { XYChartFrame } from '@/components/ui/chart/XYChartFrame';
import { useLegendItems } from '@/components/ui/chart/useLegendItems';

export interface BarChartProps<T extends Record<string, unknown>> extends BaseChartProps<T> {
  /** Bars side by side, or on top of each other. @default "grouped" */
  type?: 'stacked' | 'grouped';
  /** @default 6 */
  roundedCorners?: number;
  /** @default 0.2 */
  barPadding?: number;
}

export function BarChart<T extends Record<string, unknown>>(props: BarChartProps<T>) {
  const {
    data,
    categories,
    type = 'grouped',
    filterOpacity = 0.2,
    roundedCorners = 6,
    barPadding = 0.2,
  } = props;
  const colors = props.colors?.length ? props.colors : defaultColors(categories.length);
  const [legendItems, setLegendItems] = useLegendItems(categories, colors);

  const Bars = type === 'grouped' ? VisGroupedBar : VisStackedBar;
  const barSelector = type === 'grouped' ? GroupedBar.selectors.bar : StackedBar.selectors.bar;

  return (
    <XYChartFrame
      {...(props as BaseChartProps<Record<string, unknown>>)}
      colors={colors}
      legendItems={legendItems}
      onLegendItemsChange={setLegendItems}
      marginLeft={75}
      data={data}
      series={
        <Bars<T>
          x={(_d: T, i: number) => i}
          y={categories.map((category) => (d: T) => d[category] as number)}
          color={colors}
          roundedCorners={roundedCorners}
          barPadding={barPadding}
          attributes={{
            [barSelector]: {
              // d3 passes the index too; unovis types the accessor with the datum only.
              opacity: ((_d: T, i: number) =>
                legendItems[i % categories.length]?.inactive ? filterOpacity : 1) as unknown as (
                d: T
              ) => number,
            },
          }}
        />
      }
    />
  );
}
