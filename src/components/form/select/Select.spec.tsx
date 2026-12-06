import { describe, it, expect } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Form } from '@/components/ui/form';
import { Select } from './Select';

interface Country extends Record<string, unknown> {
  code: string;
  name: string;
}

const countries: Country[] = [
  { code: 'eg', name: 'Egypt' },
  { code: 'sa', name: 'Saudi Arabia' },
];

function renderSelect(multiple: boolean, schema: yup.AnySchema) {
  const ref: { form?: UseFormReturn<{ country?: unknown }> } = {};
  function Host() {
    const form = useForm<{ country?: unknown }>({
      resolver: yupResolver(yup.object({ country: schema })) as never,
    });
    ref.form = form;
    return (
      <Form form={form} onSubmit={() => {}}>
        <Select<Country>
          name="country"
          testId="country"
          label="Country"
          options={countries}
          optionLabel="name"
          optionValue="code"
          {...(multiple ? { multiple: true } : {})}
        />
        <button type="submit">Save</button>
      </Form>
    );
  }
  render(<Host />);
  return () => ref.form!;
}

const open = () => userEvent.click(screen.getByTestId('country'));

describe('Field.Select', () => {
  it('writes the picked option value to the form', async () => {
    const form = renderSelect(false, yup.string().required());

    await open();
    await userEvent.click(screen.getByRole('option', { name: 'Saudi Arabia' }));

    expect(form().getValues('country')).toBe('sa');
    expect(screen.getByTestId('country')).toHaveTextContent('Saudi Arabia');
  });

  it('holds a list in multiple mode, starting empty', async () => {
    const form = renderSelect(true, yup.array().min(1).required());
    expect(form().getValues('country')).toEqual([]);

    await open();
    await userEvent.click(screen.getByRole('option', { name: 'Egypt' }));
    await userEvent.click(screen.getByRole('option', { name: 'Saudi Arabia' }));

    expect(form().getValues('country')).toEqual(['eg', 'sa']);
  });

  it('shows the schema error and marks the combobox invalid after a failed submit', async () => {
    renderSelect(false, yup.string().required('Pick a country'));

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Pick a country')).toBeInTheDocument();
    expect(screen.getByTestId('country')).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows a value the form sets', async () => {
    const form = renderSelect(false, yup.string());

    act(() => form().setValue('country', 'eg'));

    await waitFor(() => expect(screen.getByTestId('country')).toHaveTextContent('Egypt'));
  });

  it('shows nothing again after the form resets', async () => {
    const form = renderSelect(false, yup.string());
    await open();
    await userEvent.click(screen.getByRole('option', { name: 'Egypt' }));

    act(() => form().reset());

    await waitFor(() => expect(screen.getByTestId('country')).toHaveTextContent('Select..'));
  });
});
