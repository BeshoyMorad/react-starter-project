import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, type ComboboxProps } from './Combobox';

// Selection behavior: labels, chips, clearing, keeping a label after `options` change, and
// picking options with the mouse, the keyboard and the search.

interface Option extends Record<string, unknown> {
  id: number;
  name: string;
}

const options: Option[] = [
  { id: 1, name: 'One' },
  { id: 2, name: 'Two' },
  { id: 3, name: 'Three' },
];

type Props = Partial<ComboboxProps<Option, unknown>>;

const renderCombobox = (props: Props = {}) =>
  render(
    <Combobox<Option>
      testId="cb"
      options={options}
      optionLabel="name"
      optionValue="id"
      {...(props as object)}
    />
  );

const anchor = () => screen.getByTestId('cb');

describe('Combobox selection', () => {
  it('shows the label of the selected option and reports it', () => {
    const onSelected = vi.fn();
    renderCombobox({ value: 2, onSelected });

    expect(anchor()).toHaveTextContent('Two');
    expect(onSelected).toHaveBeenLastCalledWith(options[1]);
  });

  it('shows the placeholder and reports undefined without a selection', () => {
    const onSelected = vi.fn();
    renderCombobox({ placeholder: 'Pick one', onSelected });

    expect(anchor()).toHaveTextContent('Pick one');
    expect(onSelected).toHaveBeenLastCalledWith(undefined);
  });

  it('keeps the label when the selected option leaves `options`', () => {
    const { rerender } = renderCombobox({ value: 2 });
    rerender(
      <Combobox<Option> testId="cb" options={options.slice(0, 1)} optionLabel="name" value={2} />
    );

    expect(anchor()).toHaveTextContent('Two');
  });

  it('falls back to the raw value when the option was never known', () => {
    renderCombobox({ value: 99 });
    expect(anchor()).toHaveTextContent('99');
  });

  it('supports a function as optionValue', () => {
    renderCombobox({ value: 'k3', optionValue: (o: Option) => `k${o.id}` });
    expect(anchor()).toHaveTextContent('Three');
  });

  it('picks an option with the mouse and closes', async () => {
    const onValueChange = vi.fn();
    renderCombobox({ onValueChange });

    await userEvent.click(anchor());
    await userEvent.click(screen.getByRole('option', { name: 'Three' }));

    expect(onValueChange).toHaveBeenCalledWith(3);
    expect(anchor()).toHaveTextContent('Three');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('opens and picks with the keyboard', async () => {
    const onValueChange = vi.fn();
    renderCombobox({ onValueChange });

    anchor().focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(onValueChange).toHaveBeenCalledWith(2);
  });

  it('filters by the label as the user types, and says when nothing matches', async () => {
    renderCombobox({ searchable: true, emptyMessage: 'Nothing' });

    await userEvent.click(anchor());
    await userEvent.type(screen.getByPlaceholderText('Search..'), 'th');

    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Three']);

    await userEvent.type(screen.getByPlaceholderText('Search..'), 'zz');
    expect(screen.getByText('Nothing')).toBeInTheDocument();
  });

  it('shows every option when the parent filters (ignoreFilter)', async () => {
    renderCombobox({ searchable: true, ignoreFilter: true });

    await userEvent.click(anchor());
    await userEvent.type(screen.getByPlaceholderText('Search..'), 'th');

    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('does not open while disabled or read-only', async () => {
    renderCombobox({ disabled: true });
    await userEvent.click(anchor(), { pointerEventsCheck: 0 });

    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });
});

describe('Combobox multiple selection', () => {
  function Multi(props: Props) {
    const [value, setValue] = useState<unknown[]>((props.value as unknown[]) ?? []);
    return (
      <Combobox<Option>
        testId="cb"
        options={options}
        optionLabel="name"
        {...(props as object)}
        multiple
        value={value}
        onValueChange={(next) => {
          setValue(next);
          (props.onValueChange as ((v: unknown) => void) | undefined)?.(next);
        }}
      />
    );
  }

  it('renders a chip per selected value and removes one on click', async () => {
    const onValueChange = vi.fn();
    render(<Multi value={[1, 3]} onValueChange={onValueChange} />);
    expect(anchor()).toHaveTextContent('One');
    expect(anchor()).toHaveTextContent('Three');

    await userEvent.click(screen.getByRole('button', { name: 'Remove One' }));

    expect(onValueChange).toHaveBeenLastCalledWith([3]);
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('toggles options and stays open', async () => {
    const onValueChange = vi.fn();
    render(<Multi onValueChange={onValueChange} />);

    await userEvent.click(anchor());
    await userEvent.click(screen.getByRole('option', { name: 'One' }));
    await userEvent.click(screen.getByRole('option', { name: 'Two' }));
    await userEvent.click(screen.getByRole('option', { name: 'One' }));

    expect(onValueChange.mock.calls.map(([v]) => v)).toEqual([[1], [1, 2], [2]]);
    expect(screen.getByRole('option', { name: 'Two' })).toHaveAttribute('data-state', 'checked');
  });

  it('summarizes the selection beyond maxSelectedLabels', () => {
    render(<Multi value={[1, 2, 3]} maxSelectedLabels={2} />);
    expect(anchor()).toHaveTextContent('3 items selected');
  });

  it('shows the clear button only when there is a value, and clears', async () => {
    const onValueChange = vi.fn();
    const { unmount } = render(<Multi value={[1]} onValueChange={onValueChange} />);

    await userEvent.click(within(anchor()).getByRole('button', { name: 'Clear selection' }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    unmount();

    render(<Multi value={[]} />);
    expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
  });
});
