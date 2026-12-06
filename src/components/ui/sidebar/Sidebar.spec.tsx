import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { Sidebar, type SidebarSection } from './Sidebar';

const sections: SidebarSection[] = [
  {
    title: 'Forms',
    to: '/forms',
    icon: 'hugeicons--input',
    links: [
      { title: 'Text Input', to: '/forms/text-input' },
      { title: 'Select', to: '/forms/select' },
    ],
  },
  { title: 'Hooks', to: '/hooks', links: [{ title: 'useDataTable', to: '/hooks/use-data-table' }] },
];

const renderSidebar = (route = '/', onNavigate = vi.fn()) => {
  render(
    <MemoryRouter initialEntries={[route]}>
      <Sidebar sections={sections} onNavigate={onNavigate} />
    </MemoryRouter>
  );
  return onNavigate;
};

describe('Sidebar', () => {
  it('lists each section with its links and marks the current page', () => {
    renderSidebar('/forms/select');

    expect(screen.getByRole('link', { name: 'Text Input' })).toHaveAttribute(
      'href',
      '/forms/text-input'
    );
    expect(screen.getByRole('link', { name: 'Select' })).toHaveAttribute('aria-current', 'page');
  });

  it('filters the links by title and hides sections without a match', async () => {
    renderSidebar();

    await userEvent.type(screen.getByTestId('sidebar-search'), 'data');

    expect(screen.getByRole('link', { name: 'useDataTable' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Text Input' })).not.toBeInTheDocument();
  });

  it('folds a section with its toggle button', async () => {
    renderSidebar();
    const toggle = screen.getByRole('button', { name: 'Show or hide Forms' });

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Text Input' })).not.toBeInTheDocument();
  });

  it('reports a followed link, so the mobile layout can close', async () => {
    const onNavigate = renderSidebar();

    await userEvent.click(
      within(screen.getByRole('navigation')).getByRole('link', { name: 'Select' })
    );

    expect(onNavigate).toHaveBeenCalledOnce();
  });
});
