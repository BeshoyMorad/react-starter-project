import { CurveType, Line } from '@unovis/ts';
import { VisLine } from '@unovis/react';
import { defaultColors, isInactive, type BaseChartProps } from '@/components/ui/chart';
import { XYChartFrame } from '@/components/ui/chart/XYChartFrame';
import { useLegendItems } from '@/components/ui/chart/useLegendItems';

export interface LineChartProps<T extends Record<string, unknown>> extends BaseChartProps<T> {
  /** Type of curve. */
  curveType?: CurveType | `${CurveType}`;
}

export function LineChart<T extends Record<string, unknown>>(props: LineChartProps<T>) {
  const { data, categories, curveType = CurveType.MonotoneX, filterOpacity = 0.2 } = props;
  const colors = props.colors?.length ? props.colors : defaultColors(categories.length);
  const [legendItems, setLegendItems] = useLegendItems(categories, colors);

  return (
    <XYChartFrame
      {...(props as BaseChartProps<Record<string, unknown>>)}
      colors={colors}
      legendItems={legendItems}
      onLegendItemsChange={setLegendItems}
      marginLeft={40}
      series={categories.map((category, i) => (
        <VisLine<T>
          key={category}
          x={(_d: T, i: number) => i}
          y={(d: T) => d[category] as number}
          curveType={curveType as CurveType}
          color={colors[i]}
          attributes={{
            [Line.selectors.line]: {
              opacity: isInactive(legendItems, category) ? filterOpacity : 1,
              style: 'stroke-width: 2.5px;',
            },
          }}
        />
      ))}
      data={data}
    />
  );
}
