import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
} from './Pagination';

function Numbered(props: { page?: number; onPageChange?: (page: number) => void }) {
  return (
    <Pagination total={100} itemsPerPage={10} siblingCount={1} showEdges {...props}>
      <PaginationContent>
        {({ items }) => (
          <>
            <PaginationFirst />
            <PaginationPrevious />
            {items.map((item, index) =>
              item.type === 'page' ? (
                <PaginationItem key={index} value={item.value}>
                  {item.value}
                </PaginationItem>
              ) : (
                <PaginationEllipsis key={index} />
              )
            )}
            <PaginationNext />
            <PaginationLast />
          </>
        )}
      </PaginationContent>
    </Pagination>
  );
}

describe('Pagination', () => {
  it('marks the current page and disables the steps that go nowhere', () => {
    render(<Numbered page={1} />);

    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'First Page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous Page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next Page' })).toBeEnabled();
  });

  it('reports the page the user picks, and lets the parent own it', async () => {
    const onPageChange = vi.fn();
    render(<Numbered page={5} onPageChange={onPageChange} />);

    await userEvent.click(screen.getByRole('button', { name: '6' }));
    await userEvent.click(screen.getByRole('button', { name: 'Last Page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous Page' }));

    expect(onPageChange.mock.calls.flat()).toEqual([6, 10, 4]);
    // Controlled: the page stays until the parent changes it.
    expect(screen.getByRole('button', { name: '5' })).toHaveAttribute('aria-current', 'page');
  });

  it('keeps its own page when the parent does not pass one', async () => {
    render(<Numbered />);

    await userEvent.click(screen.getByRole('button', { name: 'Next Page' }));

    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page');
  });

  it('does not report a click on the current page', async () => {
    const onPageChange = vi.fn();
    render(<Numbered page={3} onPageChange={onPageChange} />);

    await userEvent.click(screen.getByRole('button', { name: '3' }));

    expect(onPageChange).not.toHaveBeenCalled();
  });
});
