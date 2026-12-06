import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './DropdownMenu';

describe('DropdownMenu', () => {
  it('runs an item and shows its icon, or a spinner while loading', async () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem testId="edit" icon="hugeicons--edit-02" onSelect={onSelect}>
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem testId="save" icon="hugeicons--floppy-disk" loading>
            Save
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    expect(screen.getByTestId('save-icon')).toHaveClass('hugeicons--loading-03', 'animate-spin');

    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
