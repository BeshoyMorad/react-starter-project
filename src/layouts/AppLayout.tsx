import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import { paths } from '@/router/paths';
import { useDarkTheme } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/icon';
import { cn } from '@/utils';
import { Sidebar } from '@/components/ui/sidebar';
import { appRoutes } from '@/router/appRoutes';
import { navSections } from '@/router/navigation';
import logo from '@/assets/images/logo.svg';

// Built once: the routes are static.
const sections = navSections(appRoutes);

export default function AppLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { toggleDark } = useDarkTheme();

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-50 w-64 shrink-0 -translate-x-full transition-transform duration-300 lg:static lg:translate-x-0 rtl:translate-x-full rtl:lg:translate-x-0',
          isSidebarOpen && 'translate-x-0 rtl:translate-x-0'
        )}
      >
        <Sidebar sections={sections} onNavigate={() => setSidebarOpen(false)} />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="bg-bg-surface border-primary-600/35 flex h-16 shrink-0 items-center justify-between px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              aria-label="Toggle navigation"
              className="text-text-primary flex size-9 shrink-0 items-center justify-center rounded-lg lg:hidden"
              onClick={() => setSidebarOpen((open) => !open)}
            >
              ☰
            </button>

            <div className="flex h-16 shrink-0 items-center px-2 sm:px-5">
              <Link
                to={paths.dashboard.root}
                className="text-text-primary flex items-center gap-1.5 text-sm font-semibold"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
                  <img src={logo} alt="" />
                </span>

                <span className="hidden font-semibold lg:block"> React Starter </span>
              </Link>
            </div>
          </div>

          <Button
            testId="theme-toggle"
            variant="ghost"
            size="icon"
            className="shrink-0"
            aria-label="Toggle dark mode"
            onClick={toggleDark}
          >
            <Icon icon="hugeicons--dark-mode" className="size-7" />
          </Button>
        </header>

        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="bg-bg-surface min-h-0 min-w-0 flex-1 overflow-auto">
          <div className="w-full px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
