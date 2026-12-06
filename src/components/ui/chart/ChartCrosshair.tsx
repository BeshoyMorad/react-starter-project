import type { ReactNode } from 'react';
import type { BulletLegendItemInterface } from '@unovis/ts';
import { VisCrosshair, VisTooltip } from '@unovis/react';
import { ChartTooltip } from './ChartTooltip';
import type { ChartTooltipProps } from './interface';
import { crosshairTooltipData } from './tooltipData';
import { cachedTemplate, renderToHtml } from './utils';

export interface ChartCrosshairProps {
  colors?: string[];
  index: string;
  items?: BulletLegendItemInterface[];
  renderTooltip?: (props: ChartTooltipProps) => ReactNode;
  valueFormatter?: (tick: number | Date, i: number, ticks: number[] | Date[]) => string;
}

const defaultFormat = (value: number) => value.toLocaleString();

/** The vertical hover line of XY charts, with a tooltip for the row under it. */
export function ChartCrosshair({
  colors = [],
  index,
  items = [],
  renderTooltip,
  valueFormatter,
}: ChartCrosshairProps) {
  const format = valueFormatter ? (value: number) => valueFormatter(value, 0, []) : defaultFormat;
  const template = cachedTemplate((datum: Record<string, unknown>) => {
    const props = crosshairTooltipData(datum, index, items, format);
    return renderToHtml(<>{renderTooltip?.(props) ?? <ChartTooltip {...props} />}</>);
  });

  return (
    <>
      <VisTooltip horizontalShift={20} verticalShift={20} />
      <VisCrosshair<Record<string, unknown>>
        template={template}
        color={(_d: unknown, i: number) => colors[i] ?? 'transparent'}
      />
    </>
  );
}
