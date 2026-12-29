import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

function renderDialog(props: Partial<ConfirmDialogProps> = {}) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDialog
      testId="delete"
      title="Delete user?"
      description="This cannot be undone."
      trigger={<Button testId="open">Open</Button>}
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
    />
  );
  return { onConfirm, onCancel };
}

const open = () => userEvent.click(screen.getByTestId('open'));
const dialog = () => screen.queryByRole('dialog');

describe('ConfirmDialog', () => {
  it('shows the title and description, confirms and closes', async () => {
    const { onConfirm, onCancel } = renderDialog();
    await open();

    expect(screen.getByRole('dialog')).toHaveTextContent('This cannot be undone.');
    await userEvent.click(screen.getByTestId('delete-confirm-button'));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
  });

  it('calls onCancel once for the Cancel button', async () => {
    const { onCancel } = renderDialog();
    await open();

    await userEvent.click(screen.getByTestId('delete-cancel-button'));

    expect(onCancel).toHaveBeenCalledOnce();
    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
  });

  it('calls onCancel when closed with Escape', async () => {
    const { onCancel } = renderDialog();
    await open();

    await userEvent.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('stays open after Confirm without autoClose, until the parent closes it', async () => {
    const { onConfirm, onCancel } = renderDialog({ autoClose: false, open: true });

    await userEvent.click(screen.getByTestId('delete-confirm-button'));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
    expect(dialog()).toBeInTheDocument();
  });

  it('marks Confirm busy while loading', () => {
    renderDialog({ loading: true, open: true });

    expect(screen.getByTestId('delete-confirm-button')).toHaveAttribute('aria-busy', 'true');
  });

  it('uses the given button labels', async () => {
    renderDialog({ cancelLabel: 'إلغاء', confirmLabel: 'حذف' });
    await open();

    expect(screen.getByTestId('delete-cancel-button')).toHaveTextContent('إلغاء');
    expect(screen.getByTestId('delete-confirm-button')).toHaveTextContent('حذف');
  });
});
