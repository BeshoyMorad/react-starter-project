import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import i18n, { setLocale, setupI18n } from '@/locales';
import * as clipboard from '@/utils/clipboard';
import { CopyText } from './CopyText';
import { EntityAvatar } from './EntityAvatar';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PageWrapper } from './PageWrapper';
import { StatusBadge } from './StatusBadge';
import { RouteTabs } from './RouteTabs';
import { Tabs } from './Tabs';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('StatusBadge', () => {
  it('colours each variant with the semantic tokens', () => {
    const { rerender } = render(<StatusBadge variant="success">Paid</StatusBadge>);
    expect(screen.getByText('Paid')).toHaveClass('text-text-success');

    rerender(<StatusBadge variant="danger">Paid</StatusBadge>);
    expect(screen.getByText('Paid')).toHaveClass('text-text-danger');
  });

  it('lets color replace the variant colours', () => {
    render(
      <StatusBadge variant="success" color="bg-black">
        Paid
      </StatusBadge>
    );

    expect(screen.getByText('Paid')).toHaveClass('bg-black');
    expect(screen.getByText('Paid')).not.toHaveClass('text-text-success');
  });
});

describe('Tabs', () => {
  const tabs = [
    { name: 'Overview', value: '/users/overview' },
    { name: 'Audit Log', value: '/users/audit' },
  ];

  it('reports the picked tab with a value', async () => {
    const onValueChange = vi.fn();
    render(
      <MemoryRouter>
        <Tabs tabs={tabs} value="/users/overview" onValueChange={onValueChange} />
      </MemoryRouter>
    );

    expect(screen.getByTestId('nav-tab-overview')).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByTestId('nav-tab-audit-log'));

    expect(onValueChange).toHaveBeenCalledWith('/users/audit');
  });

  it('navigates and follows the URL in RouteTabs', async () => {
    render(
      <MemoryRouter initialEntries={['/users/overview']}>
        <Routes>
          <Route path="*" element={<RouteTabs tabs={tabs} />} />
        </Routes>
      </MemoryRouter>
    );

    await userEvent.click(screen.getByTestId('nav-tab-audit-log'));

    expect(screen.getByTestId('nav-tab-audit-log')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('nav-tab-overview')).toHaveAttribute('aria-selected', 'false');
  });
});

describe('CopyText', () => {
  it('copies the text and shows a tick for a moment', async () => {
    const copy = vi.spyOn(clipboard, 'copyToClipboard').mockResolvedValue(true);
    const { container } = render(<CopyText text="INV-42" />);

    await userEvent.click(screen.getByRole('button', { name: 'INV-42' }));

    expect(copy).toHaveBeenCalledWith('INV-42');
    expect(container.querySelector('.hugeicons--tick-01')).toBeInTheDocument();
    await waitFor(
      () => expect(container.querySelector('.hugeicons--copy-01')).toBeInTheDocument(),
      {
        timeout: 2500,
      }
    );
  });

  it('shows no tick when the copy fails', async () => {
    vi.spyOn(clipboard, 'copyToClipboard').mockResolvedValue(false);
    const { container } = render(<CopyText text="INV-42" />);

    await userEvent.click(screen.getByRole('button'));

    expect(container.querySelector('.hugeicons--tick-01')).not.toBeInTheDocument();
  });
});

describe('EntityAvatar', () => {
  it('shows the name and its first two letters without a logo', () => {
    render(<EntityAvatar name="Acme Corp" />);

    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Ac')).toBeInTheDocument();
  });
});

describe('PageWrapper', () => {
  it('shows the title as the page heading, the actions and the content', () => {
    render(
      <PageWrapper title="Users" subtitle="All members" actions={<button>Add</button>}>
        <p>Rows</p>
      </PageWrapper>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument();
    expect(screen.getByText('All members')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
    expect(screen.getByText('Rows')).toBeInTheDocument();
  });
});

describe('LanguageSwitcher', () => {
  beforeAll(async () => {
    await setupI18n();
    await setLocale('en');
  });

  it('switches the app language', async () => {
    render(<LanguageSwitcher />);
    expect(screen.getByTestId('language-switcher-trigger')).toHaveTextContent('(ltr)');

    await userEvent.click(screen.getByTestId('language-switcher-trigger'));
    await userEvent.click(await screen.findByTestId('locale-option-ar'));

    await waitFor(() => expect(i18n.language).toBe('ar'));
    expect(screen.getByTestId('language-switcher-trigger')).toHaveTextContent('(rtl)');
    await act(() => setLocale('en'));
  });
});
