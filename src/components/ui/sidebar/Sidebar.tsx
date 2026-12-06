import { useState } from 'react';
import { NavLink as RouterLink } from 'react-router';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { InputText } from '@/components/form/input-text/InputText';

export interface SidebarLink {
  title: string;
  to: string;
}

export interface SidebarSection extends SidebarLink {
  icon?: string;
  links: SidebarLink[];
}

export interface SidebarProps {
  sections: SidebarSection[];
  searchPlaceholder?: string;
  /** Spoken name of each section's open/close button; `{title}` is the section title. */
  toggleLabel?: string;
  /** Called when a link is followed (the mobile layout closes the sidebar). */
  onNavigate?: () => void;
}

/** Sections of links, each foldable, with a search that filters the links by title. */
export function Sidebar({
  sections,
  searchPlaceholder = 'Search...',
  toggleLabel = 'Show or hide {title}',
  onNavigate,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const search = query.trim().toLowerCase();

  const visible = search
    ? sections
        .map((section) => ({
          ...section,
          links: section.links.filter((link) => link.title.toLowerCase().includes(search)),
        }))
        .filter((section) => section.links.length > 0)
    : sections;
  // While searching, every section with a match is open.
  const isOpen = (section: SidebarSection) => Boolean(search) || !closed[section.to];

  return (
    <aside className="bg-bg-surface border-primary-600/35 relative flex h-screen w-64 shrink-0 flex-col border-s border-e">
      <div className="px-4 pt-3">
        <InputText
          testId="sidebar-search"
          type="search"
          value={query}
          onValueChange={(value) => setQuery(String(value ?? ''))}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          icon="hugeicons--search-01"
          iconPosition="left"
        />
      </div>

      <nav className="[&::-webkit-scrollbar-thumb]:bg-primary-600/10 hover:[&::-webkit-scrollbar-thumb]:bg-primary-600/25 flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
        {visible.map((section) => {
          const open = isOpen(section);
          const listId = `sidebar-${section.to.replace(/\W+/g, '-')}`;
          return (
            <section key={section.to} className="mt-2 flex flex-col gap-1">
              <div className="flex h-9 items-center justify-between">
                <RouterLink
                  to={section.to}
                  end
                  className={({ isActive }) =>
                    cn('flex flex-1 items-center', isActive && 'text-primary-600 font-semibold')
                  }
                  onClick={onNavigate}
                >
                  {section.icon && <Icon icon={section.icon} className="text-primary-600 size-4" />}
                  <span className="text-text-tertiary px-3 text-[11px] font-semibold tracking-wider uppercase">
                    {section.title}
                  </span>
                </RouterLink>

                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={listId}
                  aria-label={toggleLabel.replace('{title}', section.title)}
                  className="text-text-tertiary hover:bg-surface-secondary hover:text-text-primary flex size-8 items-center justify-center rounded-md transition-colors"
                  onClick={() => setClosed((state) => ({ ...state, [section.to]: open }))}
                >
                  <Icon
                    icon="hugeicons--arrow-down-01"
                    className={cn('size-4 transition-transform duration-200', open && 'rotate-180')}
                  />
                </button>
              </div>

              <div id={listId} hidden={!open} className="mx-3 flex flex-col">
                {section.links.map((link) => (
                  <RouterLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        'hover:text-text-primary flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors',
                        isActive && 'bg-primary-600/15 text-primary-600 font-semibold'
                      )
                    }
                    onClick={onNavigate}
                  >
                    {link.title}
                  </RouterLink>
                ))}
              </div>
            </section>
          );
        })}
      </nav>
    </aside>
  );
}
