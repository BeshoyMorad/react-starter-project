import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from './Checkbox';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

describe('toggle primitives', () => {
  it('Checkbox reports the new state and shows the tick when checked', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label="Agree" onCheckedChange={onCheckedChange} />);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Agree' }));

    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByTestId('checked-icon')).toBeInTheDocument();
  });

  it('Switch reports the new state', async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="On" onCheckedChange={onCheckedChange} />);

    await userEvent.click(screen.getByRole('switch', { name: 'On' }));

    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('switch')).toHaveAttribute('data-state', 'checked');
  });

  it('RadioGroup reports the picked value', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup onValueChange={onValueChange}>
        <RadioGroupItem value="a" aria-label="A" />
        <RadioGroupItem value="b" aria-label="B" />
      </RadioGroup>
    );

    await userEvent.click(screen.getByRole('radio', { name: 'B' }));

    expect(onValueChange).toHaveBeenCalledWith('b');
  });
});
