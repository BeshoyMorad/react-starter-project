import { useLocation, useNavigate } from 'react-router';
import { cn } from '@/utils';

export interface Tab {
  name: string;
  /** The tab's value: its path in `route` mode. */
  value: string;
}

export interface TabsProps {
  tabs: Tab[];
  /** `route`: each tab is a page (the URL picks the active one). `state`: you hold the value. */
  mode?: 'route' | 'state';
  value?: string;
  onValueChange?: (value: string) => void;
}

const testIdOf = (tab: Tab) => `nav-tab-${tab.name.replace(/\s/g, '-').toLowerCase()}`;

export function Tabs({ tabs, mode = 'state', value, onValueChange }: TabsProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const active = mode === 'route' ? pathname : value;

  const select = (tab: Tab) => {
    if (mode === 'route') void navigate(tab.value);
    else onValueChange?.(tab.value);
  };

  return (
    <div
      role="tablist"
      className="text-text-default bg-bg-default mb-4 flex w-fit rounded-lg text-sm"
    >
      {tabs.map((tab) => {
        const isActive = tab.value === active;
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
