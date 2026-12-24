import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ConfirmSwitch, type ConfirmSwitchProps } from './ConfirmSwitch';

function Harness(props: Partial<ConfirmSwitchProps> & { initial?: boolean }) {
  const { initial = false, ...rest } = props;
  const [value, setValue] = useState(initial);
  return <ConfirmSwitch testId="active" value={value} onValueChange={setValue} {...rest} />;
}

const toggle = () => screen.getByRole('switch', { hidden: true });
const state = () => toggle().getAttribute('data-state');
const dialog = () => screen.queryByRole('dialog');

const deferred = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((res) => {
    resolve = res;
  });
  return { promise, resolve };
};

describe('ConfirmSwitch', () => {
  it('asks first: a click opens the dialog and the switch does not change yet', async () => {
    render(<Harness />);
    await userEvent.click(toggle());
    expect(dialog()).toBeInTheDocument();
    expect(state()).toBe('unchecked');
  });

  it('changes the switch when the dialog is confirmed, and reports the new value', async () => {
    const onConfirm = vi.fn();
    render(<Harness onConfirm={onConfirm} />);
    await userEvent.click(toggle());
    await userEvent.click(screen.getByTestId('active-dialog-confirm-button'));

    await waitFor(() => expect(state()).toBe('checked'));
    expect(onConfirm).toHaveBeenCalledWith(true);
    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
  });

  it('keeps the value when the dialog is cancelled', async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(<Harness initial onCancel={onCancel} onConfirm={onConfirm} />);
    await userEvent.click(toggle());
    await userEvent.click(screen.getByTestId('active-dialog-cancel-button'));

    expect(state()).toBe('checked');
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('waits for the action: loading while it runs, the switch changes when it resolves', async () => {
    const action = deferred();
    const confirmAction = vi.fn(() => action.promise);
    render(<Harness confirmAction={confirmAction} />);
    await userEvent.click(toggle());
    await userEvent.click(screen.getByTestId('active-dialog-confirm-button'));

    expect(confirmAction).toHaveBeenCalledWith(true);
    expect(state()).toBe('unchecked');
    expect(screen.getByTestId('active-dialog-confirm-button')).toHaveAttribute('aria-busy', 'true');

    action.resolve();
    await waitFor(() => expect(state()).toBe('checked'));
    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
  });

  it('keeps the value, closes the dialog and reports the error when the action fails', async () => {
    const failure = new Error('server said no');
    const onError = vi.fn();
    const onConfirm = vi.fn();
    render(
      <Harness
        confirmAction={() => Promise.reject(failure)}
        onError={onError}
        onConfirm={onConfirm}
      />
    );
    await userEvent.click(toggle());
    await userEvent.click(screen.getByTestId('active-dialog-confirm-button'));

    await waitFor(() => expect(onError).toHaveBeenCalledWith(failure));
    expect(state()).toBe('unchecked');
    expect(onConfirm).not.toHaveBeenCalled();
    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
  });

  it('shows the dialog for the value it is going to: on and off can differ', async () => {
    render(
      <Harness
        initial
        confirmOn={{ title: 'Enable?' }}
        confirmOff={{
          title: 'Disable this account?',
          confirmLabel: 'Disable',
          confirmVariant: 'danger',
        }}
      />
    );
    await userEvent.click(toggle());
    expect(screen.getByRole('dialog')).toHaveTextContent('Disable this account?');
    expect(screen.getByRole('dialog')).not.toHaveTextContent('Enable?');
    expect(screen.getByTestId('active-dialog-confirm-button')).toHaveTextContent('Disable');
  });

  it('does nothing when disabled', async () => {
    render(<Harness disabled />);
    await userEvent.click(toggle());
    expect(dialog()).not.toBeInTheDocument();
  });

  it('names the switch with its label', () => {
    render(<Harness label="Active" />);
    expect(screen.getByLabelText('Active')).toBe(toggle());
  });
});
