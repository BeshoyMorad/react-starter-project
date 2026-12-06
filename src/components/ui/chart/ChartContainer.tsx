import { useId, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/utils';
import { ChartContext, THEMES, type ChartConfig } from './context';

const containerClass =
  '[&_.tick_text]:fill-text-caption! [&_.tick_line]:stroke-border-default/50! flex aspect-video h-full w-full flex-col justify-center text-xs **:data-vis-single-container:h-full **:data-vis-single-container:w-full **:data-vis-xy-container:h-full **:data-vis-xy-container:w-full';

export interface ChartContainerProps {
  id?: string;
  className?: string;
  config: ChartConfig;
  /** Show the crosshair line. */
  cursor?: boolean;
  children?: ReactNode;
}

/** Gives its chart the config (labels, colors as `--color-<key>`) and the shared tooltip look. */
export function ChartContainer({ id, className, config, cursor, children }: ChartContainerProps) {
  const uniqueId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const chartId = `chart-${id || uniqueId}`;

  return (
    <ChartContext value={{ id: uniqueId, config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn(containerClass, className)}
        style={
          {
            '--vis-tooltip-padding': '0px',
            '--vis-tooltip-background-color': 'transparent',
            '--vis-tooltip-border-color': 'transparent',
            '--vis-tooltip-text-color': 'none',
            '--vis-tooltip-shadow-color': 'none',
            '--vis-tooltip-backdrop-filter': 'none',
            '--vis-crosshair-circle-stroke-color': '#0000',
            '--vis-crosshair-line-stroke-width': cursor ? '1px' : '0px',
            '--vis-font-family': 'var(--font-sans)',
          } as CSSProperties
        }
      >
        {children}
        <ChartStyle id={chartId} config={config} />
      </div>
    </ChartContext>
  );
}

/** The config colors as CSS variables, per theme. */
function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorConfig = Object.entries(config).filter(([, item]) => item.theme || item.color);
  if (!colorConfig.length) return null;

  const css = Object.entries(THEMES)
    .map(([theme, prefix]) => {
      const vars = colorConfig
        .map(([key, item]) => {
          const color = item.theme?.[theme as keyof typeof item.theme] || item.color;
          return color ? `  --color-${key}: ${color};` : null;
        })
        .filter(Boolean)
        .join('\n');
      return `${prefix} [data-chart=${id}] {\n${vars}\n}`;
    })
    .join('\n');

  return <style>{css}</style>;
}
