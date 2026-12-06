import type { ReactNode } from 'react';
import type { BulletLegendItemInterface, Spacing } from '@unovis/ts';

type KeyOf<T extends Record<string, unknown>> = Extract<keyof T, string>;

/** One row of a chart tooltip. */
export interface ChartTooltipItem {
  name: string;
  color: string;
  value: string | number;
}

/** What a custom tooltip gets: the hovered point's title and one row per series. */
export interface ChartTooltipProps {
  title?: string;
  data: ChartTooltipItem[];
}

export interface BaseChartProps<T extends Record<string, unknown>> {
  /** The source data, in which each entry is a dictionary. */
  data: T[];
  /** Select the categories from your data. Used to populate the legend and tooltip. */
  categories: KeyOf<T>[];
  /** Sets the key to map the data to the axis. */
  index: KeyOf<T>;
  /** Change the default colors. */
  colors?: string[];
  /** Margin of the container. */
  margin?: Spacing;
  /** Opacity of the series that are not selected in the legend. @default 0.2 */
  filterOpacity?: number;
  /** Formats the X labels. */
  xFormatter?: (tick: number | Date, i: number, ticks: number[] | Date[]) => string;
  /** Formats the Y labels (and tooltip values). */
  yFormatter?: (tick: number | Date, i: number, ticks: number[] | Date[]) => string;
  /** @default true */
  showXAxis?: boolean;
  /** @default true */
  showYAxis?: boolean;
  /** @default true */
  showTooltip?: boolean;
  /** @default true */
  showLegend?: boolean;
  /** @default true */
  showGridLine?: boolean;
  /** Replaces the tooltip. It is rendered to static HTML, so it cannot hold state or handlers. */
  renderTooltip?: (props: ChartTooltipProps) => ReactNode;
  onLegendItemClick?: (item: BulletLegendItemInterface, index: number) => void;
  className?: string;
  /** Extra unovis components (annotations, plot lines, ...) inside the chart. */
  children?: ReactNode;
}

export interface DonutChartProps<T extends Record<string, unknown>> {
  data: T[];
  index: KeyOf<T>;
  category: KeyOf<T>;
  colors?: string[];
  margin?: Spacing;
  filterOpacity?: number;
  showLegend?: boolean;
  showTooltip?: boolean;
  type?: 'donut' | 'pie';
  sortFunction?: (a: unknown, b: unknown) => number | undefined;
  valueFormatter?: (tick: number, i?: number, ticks?: number[]) => string;
  centralLabel?: string;
  centralSubLabel?: string;
  arcWidth?: number;
  cornerRadius?: number;
  padAngle?: number;
  /** Replaces the central label with any content, drawn over the hole. */
  center?: ReactNode;
  /** Replaces the tooltip. It is rendered to static HTML, so it cannot hold state or handlers. */
  renderTooltip?: (props: ChartTooltipProps) => ReactNode;
  className?: string;
  children?: ReactNode;
}
