import { cn } from '@/utils';
import { useChart } from './context';

export interface ChartLegendContentProps {
  hideIcon?: boolean;
  nameKey?: string;
  verticalAlign?: 'bottom' | 'top';
  className?: string;
}

/** A static legend from the surrounding `ChartContainer`'s config. */
export function ChartLegendContent({
  hideIcon = false,
  nameKey,
  verticalAlign = 'bottom',
  className,
}: ChartLegendContentProps) {
  const { config } = useChart();

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-4',
        verticalAlign === 'top' ? 'pb-3' : 'pt-3',
        className
      )}
    >
      {Object.entries(config).map(([key, itemConfig]) => (
        <div
          key={nameKey || key}
          className="[&>svg]:text-text-caption flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3"
        >
          {itemConfig.icon && !hideIcon ? (
            itemConfig.icon
          ) : (
            <div
              className="h-2 w-2 shrink-0 rounded-xs"
              style={{ backgroundColor: itemConfig.color }}
            />
          )}
          {itemConfig.label}
        </div>
      ))}
    </div>
  );
}
