import { cn } from '@/utils';

export interface Tab {
  name: string;
  /** The tab's value: its path in `route` mode. */
  value: string;
}

export interface TabsProps {
  tabs: Tab[];
  value?: string;
  onValueChange?: (value: string) => void;
}

const testIdOf = (tab: Tab) => `nav-tab-${tab.name.replace(/\s/g, '-').toLowerCase()}`;

/**
 * Tab buttons you control: you hold the value. It knows no router, so it works in a Vite app and
 * in Next.js alike. For tabs that are pages, use `RouteTabs` (React Router), or pass the current
 * path as `value` and navigate in `onValueChange`.
 */
export function Tabs({ tabs, value, onValueChange }: TabsProps) {
  const select = (tab: Tab) => onValueChange?.(tab.value);

  return (
    <div
      role="tablist"
      className="text-text-default bg-bg-default mb-4 flex w-fit rounded-lg text-sm"
    >
      {tabs.map((tab) => {
        const isActive = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-test-id={testIdOf(tab)}
            className={cn(
              'min-w-40 cursor-pointer rounded-lg px-6 py-3 whitespace-nowrap transition-colors duration-200',
              isActive && 'bg-bg-primary-default text-text-base'
            )}
            onClick={() => select(tab)}
          >
            {tab.name}
          </button>
        );
      })}
    </div>
  );
}
