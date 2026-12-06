import type { ReactNode } from 'react';
import type { BulletLegendItemInterface } from '@unovis/ts';
import { VisTooltip } from '@unovis/react';
import { ChartTooltip } from './ChartTooltip';
import type { ChartTooltipProps } from './interface';
import { sliceTooltipData } from './tooltipData';
import { renderToHtml } from './utils';

export interface ChartSingleTooltipProps {
  /** The unovis selector of the hovered element (`Donut.selectors.segment`, say). */
  selector: string;
  index: string;
  category?: string;
  items?: BulletLegendItemInterface[];
  valueFormatter?: (tick: number, i?: number, ticks?: number[]) => string;
  renderTooltip?: (props: ChartTooltipProps) => ReactNode;
}

/** The tooltip of single-container charts (donut, pie): one slice at a time. */
export function ChartSingleTooltip({
  selector,
  index,
  category,
  items = [],
  valueFormatter,
  renderTooltip,
}: ChartSingleTooltipProps) {
  const format = valueFormatter ?? ((tick: number) => `${tick}`);

  const template = (
    datum: Record<string, unknown>,
    i: number,
    elements: (HTMLElement | SVGElement)[]
  ) => {
    const sliceIndex = (datum as { index?: number }).index ?? i;
    const element = elements[i];
    const fill = element ? getComputedStyle(element).fill : undefined;
    const props = sliceTooltipData(datum, sliceIndex, index, category, items, format, fill);
    return renderToHtml(<>{renderTooltip?.(props) ?? <ChartTooltip {...props} />}</>);
  };

  return <VisTooltip horizontalShift={20} verticalShift={20} triggers={{ [selector]: template }} />;
}
