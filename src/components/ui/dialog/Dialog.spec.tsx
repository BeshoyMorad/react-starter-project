import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog } from './Dialog';

const open = () => userEvent.click(screen.getByRole('button', { name: 'Open' }));

describe('Dialog', () => {
  it('opens from its trigger with a title, description, body and footer', async () => {
    render(
      <Dialog
        title="Edit user"
        description="Change the name"
        trigger={<button>Open</button>}
        footer={<span>Footer</span>}
      >
        Body
      </Dialog>
    );
    await open();

    const dialog = screen.getByRole('dialog', { name: 'Edit user' });
    expect(dialog).toHaveAccessibleDescription('Change the name');
    expect(dialog).toHaveTextContent('Body');
    expect(dialog).toHaveTextContent('Footer');
  });

  it('closes with the close button and Escape', async () => {
    render(<Dialog title="T" trigger={<button>Open</button>} closeLabel="إغلاق" />);

    await open();
    await userEvent.click(screen.getByRole('button', { name: 'إغلاق' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await open();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('stays open on Escape and outside clicks when told to', async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog
        title="T"
        trigger={<button>Open</button>}
        dismissable={false}
        closeOnEscape={false}
        onOpenChange={onOpenChange}
      />
    );
    await open();
    onOpenChange.mockClear();

    await userEvent.keyboard('{Escape}');
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    if (overlay) await userEvent.click(overlay, { pointerEventsCheck: 0 });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('keeps an accessible name when the header is hidden', async () => {
    render(<Dialog title="Hidden title" hideHeader trigger={<button>Open</button>} />);
    await open();

    expect(screen.getByRole('dialog', { name: 'Hidden title' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });
});
