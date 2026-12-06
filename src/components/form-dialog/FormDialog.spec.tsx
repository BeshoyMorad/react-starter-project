import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { InputText } from '@/components/form/input-text/InputText';
import { FormDialog } from './FormDialog';

const schema = yup.object({
  name: yup.string().required('Name is required').min(3, 'Name is too short'),
});

function Host({ onSubmit, onCancel }: { onSubmit: () => void; onCancel?: () => void }) {
  const form = useForm({ resolver: yupResolver(schema), defaultValues: { name: '' } });
  return (
    <FormDialog
      testId="user"
      title="Edit user"
      form={form}
      onSubmit={onSubmit}
      onCancel={onCancel}
      defaultOpen
    >
      <InputText name="name" testId="name" label="Name" />
    </FormDialog>
  );
}

describe('FormDialog', () => {
  it('enables Submit once the form is dirty and submits the valid values', async () => {
    const onSubmit = vi.fn();
    render(<Host onSubmit={onSubmit} />);
    const submit = screen.getByTestId('user-confirm-button');
    expect(submit).toBeDisabled();

    await userEvent.type(screen.getByTestId('name'), 'Ann');
    await waitFor(() => expect(submit).toBeEnabled());
    await userEvent.click(submit);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ name: 'Ann' });
  });

  it('shows schema errors instead of submitting', async () => {
    const onSubmit = vi.fn();
    render(<Host onSubmit={onSubmit} />);

    await userEvent.type(screen.getByTestId('name'), 'A');
    await userEvent.click(screen.getByTestId('user-confirm-button'));

    expect(await screen.findByText('Name is too short')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onCancel and closes for the Cancel button', async () => {
    const onCancel = vi.fn();
    render(<Host onSubmit={() => {}} onCancel={onCancel} />);

    await userEvent.click(screen.getByTestId('user-cancel-button'));

    expect(onCancel).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
