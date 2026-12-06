import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Calendar } from './Calendar';

const month = new Date(2024, 0, 1);

describe('Calendar', () => {
  it('picks a day', async () => {
    const onSelect = vi.fn();
    render(<Calendar mode="single" defaultMonth={month} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: /January 15/ }));

    expect(onSelect.mock.lastCall?.[0]).toEqual(new Date(2024, 0, 15));
  });

  it('marks the selected day', () => {
    render(<Calendar mode="single" defaultMonth={month} selected={new Date(2024, 0, 10)} />);

    expect(screen.getByRole('button', { name: /January 10/ })).toHaveAttribute('data-selected');
  });

  it('disables days outside minDate and maxDate', () => {
    render(
      <Calendar
        mode="single"
        defaultMonth={month}
        minDate={new Date(2024, 0, 5)}
        maxDate={new Date(2024, 0, 20)}
      />
    );

    expect(screen.getByRole('button', { name: /January 4/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /January 5/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /January 21/ })).toBeDisabled();
  });

  it('shows month and year dropdowns in the month-and-year layout', async () => {
    render(<Calendar mode="single" defaultMonth={month} layout="month-and-year" />);

    const [months, years] = screen.getAllByRole('combobox') as [HTMLElement, HTMLElement];
    expect(months).toHaveValue('0');
    expect(years).toHaveValue('2024');

    await userEvent.selectOptions(years, '2020');
    expect(screen.getByRole('grid')).toHaveAccessibleName(/January 2020/);
  });
});
