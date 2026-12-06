import type { ReactNode } from 'react';
import type { BulletLegendItemInterface } from '@unovis/ts';
import { VisAxis, VisXYContainer } from '@unovis/react';
import { cn } from '@/utils';
import { ChartCrosshair } from './ChartCrosshair';
import { ChartLegend } from './ChartLegend';
import type { BaseChartProps } from './interface';

type Row = Record<string, unknown>;

interface XYChartFrameProps extends Omit<BaseChartProps<Row>, 'categories' | 'colors'> {
  colors: string[];
  legendItems: BulletLegendItemInterface[];
  onLegendItemsChange: (items: BulletLegendItemInterface[]) => void;
  /** Default left margin: room for the Y labels. */
  marginLeft: number;
  /** The series (areas, lines, bars). */
  series: ReactNode;
}

/** What the area, line and bar charts share: legend, container, crosshair and axes. */
export function XYChartFrame({
  data,
  index,
  colors,
  margin,
  marginLeft,
  xFormatter,
  yFormatter,
  showXAxis = true,
  showYAxis = true,
  showTooltip = true,
  showLegend = true,
  showGridLine = true,
  renderTooltip,
  onLegendItemClick,
  legendItems,
  onLegendItemsChange,
  className,
  series,
  children,
}: XYChartFrameProps) {
  const chartMargin = {
    top: margin?.top ?? 10,
    bottom: margin?.bottom ?? 24,
    left: margin?.left ?? marginLeft,
    right: margin?.right ?? 20,
  };

  return (
    <div
      className={cn('flex h-100 w-full flex-col items-end', className)}
      data-show-grid={showGridLine ? 'true' : 'false'}
    >
      {showLegend && (
        <ChartLegend
          items={legendItems}
          onItemsChange={onLegendItemsChange}
          onLegendItemClick={onLegendItemClick}
        />
      )}

      <VisXYContainer<Row>
        className="w-full"
        style={{ height: '100%' }}
        margin={chartMargin}
        data={data}
      >
        {showTooltip && (
          <ChartCrosshair
            colors={colors}
            items={legendItems}
            valueFormatter={yFormatter}
            index={index}
            renderTooltip={renderTooltip}
          />
        )}

        {series}

        {showXAxis && (
          <VisAxis<Row>
            type="x"
            numTicks={data.length}
            tickValues={data.map((_, i) => i)}
            tickFormat={
              xFormatter ?? ((v: number | Date) => String(data[Number(v)]?.[index] ?? ''))
            }
            gridLine={false}
            tickLine={false}
            domainLine
            tickTextColor="var(--vis-text-color)"
          />
        )}
        {showYAxis && (
          <VisAxis<Row>
            type="y"
            tickLine={false}
            tickFormat={yFormatter}
            domainLine
            gridLine={showGridLine}
            tickTextColor="var(--vis-text-color)"
          />
        )}

        {children}
      </VisXYContainer>
    </div>
  );
}
