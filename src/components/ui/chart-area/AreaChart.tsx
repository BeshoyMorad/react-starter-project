import { useId, type ReactNode } from 'react';
import { Area, CurveType, Line } from '@unovis/ts';
import { VisArea, VisLine } from '@unovis/react';
import { defaultColors, isInactive, type BaseChartProps } from '@/components/ui/chart';
import { XYChartFrame } from '@/components/ui/chart/XYChartFrame';
import { useLegendItems } from '@/components/ui/chart/useLegendItems';

export interface AreaChartProps<T extends Record<string, unknown>> extends BaseChartProps<T> {
  /** Type of curve. */
  curveType?: CurveType | `${CurveType}`;
  /** Fade each area to transparent. @default true */
  showGradient?: boolean;
  /** Extra SVG `<defs>` (gradients, patterns) the series can reference. */
  defs?: ReactNode;
}

export function AreaChart<T extends Record<string, unknown>>(props: AreaChartProps<T>) {
  const {
    data,
    categories,
    curveType = CurveType.MonotoneX,
    filterOpacity = 0.2,
    showGradient = true,
    defs,
  } = props;
  const chartId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const colors = props.colors?.length ? props.colors : defaultColors(categories.length);
  const [legendItems, setLegendItems] = useLegendItems(categories, colors);
  const opacityOf = (category: string) => (isInactive(legendItems, category) ? filterOpacity : 1);

  return (
    <XYChartFrame
      {...(props as BaseChartProps<Record<string, unknown>>)}
      colors={colors}
      legendItems={legendItems}
      onLegendItemsChange={setLegendItems}
      marginLeft={40}
      data={data}
      series={
        <>
          <svg width="0" height="0" aria-hidden="true">
            <defs>
              {defs}
              {colors.map((color, i) => (
                <linearGradient key={i} id={`${chartId}-color-${i}`} x1="0" y1="0" x2="0" y2="1">
                  {showGradient ? (
                    <>
                      <stop offset="5%" stopColor={color} stopOpacity="0.35" />
                      <stop offset="95%" stopColor={color} stopOpacity="0" />
                    </>
                  ) : (
                    <stop offset="0%" stopColor={color} />
                  )}
                </linearGradient>
              ))}
            </defs>
          </svg>

          {categories.map((category, i) => (
            <VisArea<T>
              key={`area-${category}`}
              x={(_d: T, i: number) => i}
              y={(d: T) => d[category] as number}
              color="auto"
              curveType={curveType as CurveType}
              attributes={{ [Area.selectors.area]: { fill: `url(#${chartId}-color-${i})` } }}
              opacity={opacityOf(category)}
            />
          ))}

          {categories.map((category, i) => (
            <VisLine<T>
              key={`line-${category}`}
              x={(_d: T, i: number) => i}
              y={(d: T) => d[category] as number}
              color={colors[i]}
              curveType={curveType as CurveType}
              attributes={{
                [Line.selectors.line]: {
                  opacity: opacityOf(category),
                  style: 'stroke-width: 2.5px;',
                },
              }}
            />
          ))}
        </>
      }
    />
  );
}
