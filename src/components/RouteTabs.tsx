import { useLocation, useNavigate } from 'react-router';
import { Tabs, type Tab } from '@/components/Tabs';

export interface RouteTabsProps {
  /** Each tab's `value` is its path. */
  tabs: Tab[];
}

/** Tabs that are pages: the URL picks the active tab and a click navigates (React Router). */
export function RouteTabs({ tabs }: RouteTabsProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return <Tabs tabs={tabs} value={pathname} onValueChange={(path) => void navigate(path)} />;
}
