import { createContext, use, type ReactNode } from 'react';

// Format: { THEME_NAME: CSS_SELECTOR }
export const THEMES = { light: '', dark: '.dark' } as const;

export type ChartConfig = {
  [k in string]: {
    label?: ReactNode;
    icon?: ReactNode;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  );
};

interface ChartContextProps {
  id: string;
  config: ChartConfig;
}

export const ChartContext = createContext<ChartContextProps | null>(null);

export function useChart(): ChartContextProps {
  const context = use(ChartContext);
  if (!context) throw new Error('useChart must be used inside <ChartContainer>.');
  return context;
}

const DEFAULT_CHART_COLORS = [
  'var(--color-primary-500)',
  'var(--color-info-500)',
  'var(--color-success-500)',
  'var(--color-warning-500)',
  'var(--color-danger-500)',
];

export function defaultColors(count: number = 3) {
  return Array.from(
    { length: count },
    (_, i) => DEFAULT_CHART_COLORS[i % DEFAULT_CHART_COLORS.length] as string
  );
}
