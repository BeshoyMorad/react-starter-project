import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Form } from './Form';

const schema = yup.object({ name: yup.string().required('Name is required') });

function Host({ onSubmit, onInvalid }: { onSubmit: () => void; onInvalid?: () => void }) {
  const form = useForm({ resolver: yupResolver(schema), defaultValues: { name: '' } });
  return (
    <Form form={form} onSubmit={onSubmit} onInvalid={onInvalid}>
      <input aria-label="Name" {...form.register('name')} />
      <button type="submit">Save</button>
    </Form>
  );
}

describe('Form', () => {
  it('calls onInvalid, and not onSubmit, when the schema fails', async () => {
    const onSubmit = vi.fn();
    const onInvalid = vi.fn();
    render(<Host onSubmit={onSubmit} onInvalid={onInvalid} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onInvalid).toHaveBeenCalledOnce());
    expect(onInvalid.mock.calls[0]?.[0]).toHaveProperty('name');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onSubmit with the values, and not onInvalid, when the schema passes', async () => {
    const onSubmit = vi.fn();
    const onInvalid = vi.fn();
    render(<Host onSubmit={onSubmit} onInvalid={onInvalid} />);

    await userEvent.type(screen.getByLabelText('Name'), 'Ann');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ name: 'Ann' });
    expect(onInvalid).not.toHaveBeenCalled();
  });

  it('does not submit the page through the browser: validation is the schema', () => {
    render(<Host onSubmit={() => {}} />);

    expect(screen.getByRole('button', { name: 'Save' }).closest('form')).toHaveAttribute(
      'novalidate'
    );
  });
});
