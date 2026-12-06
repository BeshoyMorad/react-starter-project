import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('makes the trigger element itself the trigger, not a button around it', () => {
    render(<Tooltip trigger={<button aria-label="Settings" />}>Settings</Tooltip>);

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button')).toHaveAttribute('data-state', 'closed');
  });

  it('shows its text when the trigger gets focus', async () => {
    render(<Tooltip trigger={<button>Open</button>}>Opens the settings</Tooltip>);

    await userEvent.tab();

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Opens the settings');
  });
});
