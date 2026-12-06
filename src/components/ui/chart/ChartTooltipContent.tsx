import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/utils';
import type { ChartConfig } from './context';

export interface ChartTooltipContentProps {
  hideLabel?: boolean;
  hideIndicator?: boolean;
  indicator?: 'line' | 'dot' | 'dashed';
  labelKey?: string;
  labelFormatter?: (d: number | Date) => string;
  payload?: Record<string, unknown>;
  config?: ChartConfig;
  className?: string;
  x?: number | Date;
  children?: ReactNode;
}

/** A tooltip body driven by a `ChartConfig`: one row per configured key in the payload. */
export function ChartTooltipContent({
  hideLabel,
  hideIndicator,
  indicator = 'dot',
  labelKey,
  labelFormatter,
  payload = {},
  config = {},
  className,
  x,
  children,
}: ChartTooltipContentProps) {
  const rows = Object.entries(payload)
    .map(([key, value]) => ({
      key,
      value,
      itemConfig: config[key],
      indicatorColor: (config[key]?.color ?? payload.fill) as string | undefined,
    }))
    .filter((row) => row.itemConfig);

  const nestLabel = Object.keys(payload).length === 1 && indicator !== 'dot';
  let tooltipLabel: ReactNode = null;
  if (!hideLabel) {
    if (labelFormatter && x !== undefined) tooltipLabel = labelFormatter(x);
    else if (labelKey) tooltipLabel = config[labelKey]?.label || String(payload[labelKey] ?? '');
    else if (x !== undefined) tooltipLabel = String(x);
  }

  return (
    <div
      className={cn(
        'border-border-default/50 bg-bg-surface grid min-w-32 items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl',
        className
      )}
    >
      {children ?? (
        <>
          {!nestLabel && tooltipLabel && <div className="font-medium">{tooltipLabel}</div>}
          <div className="grid gap-1.5">
            {rows.map(({ key, value, itemConfig, indicatorColor }) => (
              <div
                key={key}
                className={cn(
                  '[&>svg]:text-text-caption flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5',
                  indicator === 'dot' && 'items-center'
                )}
              >
                {itemConfig?.icon ??
                  (!hideIndicator && (
                    <div
                      className={cn('shrink-0 rounded-xs border-(--color-border) bg-(--color-bg)', {
                        'h-2.5 w-2.5': indicator === 'dot',
                        'w-1': indicator === 'line',
                        'w-0 border-[1.5px] border-dashed bg-transparent': indicator === 'dashed',
                        'my-0.5': nestLabel && indicator === 'dashed',
                      })}
                      style={
                        {
                          '--color-bg': indicatorColor,
                          '--color-border': indicatorColor,
                        } as CSSProperties
                      }
                    />
                  ))}

                <div
                  className={cn(
                    'flex flex-1 justify-between leading-none',
                    nestLabel ? 'items-end' : 'items-center'
                  )}
                >
                  <div className="grid gap-1.5">
                    {nestLabel && <div className="font-medium">{tooltipLabel}</div>}
                    <span className="text-text-caption">{itemConfig?.label || String(value)}</span>
                  </div>
                  {value != null && value !== '' && (
                    <span className="text-text-default font-mono font-medium tabular-nums">
                      {value.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
