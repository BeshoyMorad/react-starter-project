import { EntityAvatar } from '@/components';
import { ExampleCard } from '@/components/card';
import { AreaChart } from '@/components/ui/chart-area';
import { BarChart } from '@/components/ui/chart-bar';
import { DonutChart } from '@/components/ui/chart-donut';
import { TEST_IDS } from '@/constants/testIds';
import { formatCurrency } from '@/utils/format';
import {
  CHART_AREA_CODE,
  CHART_BAR_CODE,
  CHART_DONUT_CODE,
  CHART_IMPORT_CODE,
} from './constants/chart.constants';

const donutData = [
  { asset: 'Equities', funds: 9 },
  { asset: 'Fixed Income', funds: 5 },
  { asset: 'Real Estate', funds: 3 },
  { asset: 'Private Equity', funds: 2 },
];

const areaData = [
  { month: 'Jan', performance: 28 },
  { month: 'Feb', performance: 45 },
  { month: 'Mar', performance: 38 },
  { month: 'Apr', performance: 62 },
  { month: 'May', performance: 56 },
  { month: 'Jun', performance: 81 },
  { month: 'Jul', performance: 74 },
  { month: 'Aug', performance: 92 },
];

const barData = [
  { period: 'Q1', deposits: 1250000, withdrawals: 450000 },
  { period: 'Q2', deposits: 1850000, withdrawals: 720000 },
  { period: 'Q3', deposits: 1420000, withdrawals: 980000 },
  { period: 'Q4', deposits: 2400000, withdrawals: 610000 },
];

const DONUT_COLORS = [
  'var(--color-primary-500)',
  'var(--color-info-500)',
  'var(--color-success-500)',
  'var(--color-warning-500)',
];

const formatYAxisCurrency = (tick: number | Date): string =>
  typeof tick === 'number'
    ? formatCurrency(tick, { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    : String(tick);

export default function ChartsDoc() {
  return (
    <div className="mx-auto w-full space-y-10 px-4 sm:px-6 lg:px-8">
      <section className="space-y-2">
        <h1 className="text-text-primary heading-font text-3xl font-bold tracking-tight">
          Charts Documentation
        </h1>
        <p className="text-text-secondary text-sm leading-6">
          Visualization primitives powered by Unovis. Configured with our design system tokens,
          Tailwind CSS variables, dark mode, and RTL support.
        </p>
      </section>

      <ExampleCard
        title="Installation & Imports"
        description="Base primitives reside in @/components/ui/chart. Each chart has its own folder, and all are exported from @/components."
        header="TypeScript"
        code={CHART_IMPORT_CODE}
      />

      <section data-test-id={TEST_IDS.charts.donutCard} className="space-y-3">
        <ExampleCard
          title="1. The KPI Donut Chart (Asset Allocation)"
          description="Donut chart with custom center hole metrics (19 Total Funds) and a neat side-by-side legend."
          howToUse="Use the center prop (or centralLabel and centralSubLabel) to render summary indicators in the center hole."
          header="TSX"
          code={CHART_DONUT_CODE}
          preview={
            <div className="w-full max-w-xl py-4">
              <DonutChart
                data={donutData}
                index="asset"
                category="funds"
                colors={DONUT_COLORS}
                className="w-full"
                center={
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-text-primary text-2xl font-bold tracking-tight">19</span>
                    <span className="text-text-caption text-xs font-medium">Total Funds</span>
                  </div>
                }
              />
            </div>
          }
        />
      </section>

      <section data-test-id={TEST_IDS.charts.areaCard} className="space-y-3">
        <ExampleCard
          title="2. Smooth Area Chart with Custom Tooltip"
          description="Curved Area Chart (curveType='monotoneX') filled with an SVG linear gradient linked to the existing primary color token and showcasing an EntityAvatar inside renderTooltip."
          howToUse="Use the renderTooltip prop to override the default tooltip with your own markup, like an EntityAvatar. Unovis shows tooltips as static HTML, so it cannot hold state or handlers."
          header="TSX"
          code={CHART_AREA_CODE}
          preview={
            <div className="h-75 w-full">
              <AreaChart
                data={areaData}
                index="month"
                categories={['performance']}
                colors={['var(--color-primary-500)']}
                curveType="monotoneX"
                renderTooltip={({ title, data }) => (
                  <div className="border-border-default bg-bg-surface/95 flex min-w-44 flex-col gap-2 rounded-xl border p-3 shadow-xl backdrop-blur-md">
                    <p className="text-text-caption text-xs font-semibold tracking-wider uppercase">
                      {title} Performance
                    </p>
                    {data.map((item) => (
                      <div key={item.name} className="flex items-center justify-between gap-3">
                        <EntityAvatar name="Sarah Connor" size="sm" />
                        <span className="text-text-primary text-sm font-bold tabular-nums">
                          {item.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              />
            </div>
          }
        />
      </section>

      <section data-test-id={TEST_IDS.charts.barCard} className="space-y-3">
        <ExampleCard
          title="3. Bar Chart (Redemption Velocity)"
          description="Grouped bars for deposits against withdrawals, with a currency formatted Y axis."
          howToUse="Give the chart a wrapper with an explicit height, and format the axis with yFormatter."
          header="TSX"
          code={CHART_BAR_CODE}
          preview={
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
            </div>
          }
        />
      </section>
    </div>
  );
}
