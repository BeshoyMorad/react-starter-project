import type { ChartTooltipProps } from './interface';

/** The default tooltip of the chart components: a title and one row per series. */
export function ChartTooltip({ title, data }: ChartTooltipProps) {
  return (
    <div className="border-border-default bg-bg-surface/95 min-w-40 rounded-xl border px-3 py-2.5 text-xs shadow-xl backdrop-blur-md transition-all">
      {title && (
        <div className="border-border-default/60 text-text-primary mb-2 border-b pb-1.5 text-xs font-semibold">
          {title}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        {data.map((item, key) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-text-caption text-xs font-medium">{item.name}</span>
            </div>
            <span className="text-text-primary text-xs font-bold tabular-nums">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
