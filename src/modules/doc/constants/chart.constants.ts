export const CHART_IMPORT_CODE = `import { DonutChart, AreaChart, BarChart, LineChart } from '@/components';
// Or each from its own folder:
import { AreaChart } from '@/components/ui/chart-area';`;

export const CHART_DONUT_CODE = `<DonutChart
  data={donutData}
  index="asset"
  category="funds"
  colors={[
    'var(--color-primary-500)',
    'var(--color-info-500)',
    'var(--color-success-500)',
    'var(--color-warning-500)',
  ]}
  center={
    <div className="flex flex-col items-center justify-center">
      <span className="text-text-primary text-2xl font-bold tracking-tight">19</span>
      <span className="text-text-caption text-xs font-medium">Total Funds</span>
    </div>
  }
/>`;

export const CHART_AREA_CODE = `<AreaChart
  data={areaData}
  index="month"
  categories={['performance']}
  colors={['var(--color-primary-500)']}
  curveType="monotoneX"
  renderTooltip={({ title, data }) => (
    <div className="border-border-default bg-bg-surface/95 flex min-w-44 flex-col gap-2 rounded-xl border p-3 shadow-xl">
      <p className="text-text-caption text-xs font-semibold uppercase">{title} Performance</p>
      {data.map((item) => (
        <div key={item.name} className="flex items-center justify-between gap-3">
          <EntityAvatar name="Sarah Connor" size="sm" />
          <span className="text-text-primary text-sm font-bold tabular-nums">{item.value}%</span>
        </div>
      ))}
    </div>
  )}
/>`;

export const CHART_BAR_CODE = `import { formatCurrency } from '@/utils/format';

const formatYAxisCurrency = (tick: number | Date): string =>
  typeof tick === 'number'
    ? formatCurrency(tick, { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    : String(tick);

{/* Wrapper controls explicit height and width */}
<div className="h-75 w-full">
  <BarChart
    data={barData}
    index="period"
    categories={['deposits', 'withdrawals']}
    colors={['var(--color-primary-500)', 'var(--color-danger-500)']}
    yFormatter={formatYAxisCurrency}
    className="h-full"
    roundedCorners={6}
  />
</div>`;
