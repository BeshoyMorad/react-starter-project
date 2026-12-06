import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AreaChart } from '@/components/ui/chart-area';
import { BarChart } from '@/components/ui/chart-bar';
import { DonutChart } from '@/components/ui/chart-donut';
import { LineChart } from '@/components/ui/chart-line';
import { ChartContainer } from './ChartContainer';
import { ChartLegendContent } from './ChartLegendContent';
import { ChartTooltip } from './ChartTooltip';
import { ChartTooltipContent } from './ChartTooltipContent';
import { defaultColors } from './context';
import { legendItemsFor, toggleLegendItems } from './legend';
import { crosshairTooltipData, sliceTooltipData } from './tooltipData';
import { cachedTemplate, componentToString, renderToHtml } from './utils';

const items = legendItemsFor(['deposits', 'withdrawals', 'fees'], ['red', 'blue', 'green']);
const shown = (list: typeof items) => list.filter((item) => !item.inactive).map((i) => i.name);

describe('toggleLegendItems', () => {
  it('isolates the clicked series', () => {
    expect(shown(toggleLegendItems(items, 1))).toEqual(['withdrawals']);
  });

  it('shows every series again when the only shown one is clicked', () => {
    const isolated = toggleLegendItems(items, 1);

    expect(shown(toggleLegendItems(isolated, 1))).toEqual(['deposits', 'withdrawals', 'fees']);
  });

  it('switches to another series when a hidden one is clicked', () => {
    const isolated = toggleLegendItems(items, 1);

    expect(shown(toggleLegendItems(isolated, 2))).toEqual(['fees']);
  });
});

describe('defaultColors', () => {
  it('cycles the five theme colors', () => {
    const colors = defaultColors(6);

    expect(colors).toHaveLength(6);
    expect(colors[5]).toBe(colors[0]);
  });
});

describe('tooltip data', () => {
  it('turns a hovered row into a title and one formatted line per series', () => {
    const data = crosshairTooltipData(
      { month: 'Jan', deposits: 1200, withdrawals: 300 },
      'month',
      items,
      (v) => `$${v}`
    );

    expect(data).toEqual({
      title: 'Jan',
      data: [
        { name: 'deposits', color: 'red', value: '$1200' },
        { name: 'withdrawals', color: 'blue', value: '$300' },
      ],
    });
  });

  it('turns a hovered slice into its name, the category and the value', () => {
    const slices = legendItemsFor(['Stocks', 'Bonds'], ['red', 'blue']);
    const data = sliceTooltipData(
      { data: { asset: 'Bonds', amount: 40 }, index: 1 },
      1,
      'asset',
      'amount',
      slices,
      (v) => `${v}%`
    );

    expect(data).toEqual({
      title: 'Bonds',
      data: [{ name: 'amount', value: '40%', color: 'blue' }],
    });
  });
});

describe('static tooltip HTML', () => {
  it('renders a React element to HTML', () => {
    const html = renderToHtml(
      <ChartTooltip title="Jan" data={[{ name: 'a', color: 'red', value: 3 }]} />
    );

    expect(html).toContain('Jan');
    expect(html).toContain('background-color: red');
  });

  it('builds each datum once', () => {
    const build = vi.fn((d: { id: number }) => `<p>${d.id}</p>`);
    const template = cachedTemplate(build);
    const datum = { id: 1 };

    template(datum);
    expect(template(datum)).toBe('<p>1</p>');
    expect(build).toHaveBeenCalledOnce();
  });

  it('componentToString draws the config labels for the hovered datum', () => {
    const template = componentToString(
      { visitors: { label: 'Visitors', color: 'red' } },
      ChartTooltipContent as never,
      { labelFormatter: (x: number | Date) => `Day ${String(x)}` }
    );

    const html = template({ visitors: 120 }, 3);

    expect(html).toContain('Visitors');
    expect(html).toContain('120');
    expect(html).toContain('Day 3');
  });
});

describe('ChartContainer', () => {
  const config = {
    desktop: { label: 'Desktop', color: 'red' },
    mobile: { label: 'Mobile', theme: { light: 'blue', dark: 'navy' } },
  };

  it('writes the config colors as CSS variables, per theme', () => {
    const { container } = render(<ChartContainer id="sales" config={config} />);
    const css = container.querySelector('style')!.textContent;

    expect(css).toContain('[data-chart=chart-sales]');
    expect(css).toContain('--color-desktop: red;');
    expect(css).toContain('--color-mobile: blue;');
    expect(css).toContain('.dark [data-chart=chart-sales]');
    expect(css).toContain('--color-mobile: navy;');
  });

  it('gives the legend content its config', () => {
    render(
      <ChartContainer config={config}>
        <ChartLegendContent />
      </ChartContainer>
    );

    expect(screen.getByText('Desktop')).toBeInTheDocument();
    expect(screen.getByText('Mobile')).toBeInTheDocument();
  });
});

describe('charts render', () => {
  const rows = [
    { month: 'Jan', deposits: 10, withdrawals: 4 },
    { month: 'Feb', deposits: 14, withdrawals: 6 },
  ];

  it.each([
    ['AreaChart', AreaChart],
    ['LineChart', LineChart],
    ['BarChart', BarChart],
  ])('%s mounts with its legend', (_name, Chart) => {
    const { container } = render(
      <Chart data={rows} index="month" categories={['deposits', 'withdrawals']} />
    );

    expect(container.querySelector('[data-show-grid="true"]')).toBeInTheDocument();
  });

  it('DonutChart shows custom center content', () => {
    render(
      <DonutChart
        data={[
          { asset: 'Stocks', amount: 60 },
          { asset: 'Bonds', amount: 40 },
        ]}
        index="asset"
        category="amount"
        center={<span>Total funds</span>}
      />
    );

    expect(screen.getByText('Total funds')).toBeInTheDocument();
  });
});
