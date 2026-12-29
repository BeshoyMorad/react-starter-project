import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { Field } from '@/components/form';
import { lastUrl, serve } from '@/tests/hookHarness';
import { renderWithProviders } from '@/tests/render';
import { scrollElement } from '@/tests/scroll';
import { InfiniteScrollSelect } from './InfiniteScrollSelect';
import type { InfiniteScrollSelectProps } from './types';

interface User extends Record<string, unknown> {
  id: number;
  name: string;
}

const PAGE_SIZE = 3;
const LAST_PAGE = 2;

/** Users 1-6 over two pages; `search` keeps the names that contain it. */
const usersPage = (url: URL) => {
  const page = Number(url.searchParams.get('page') ?? 1);
  const search = url.searchParams.get('search');
  const all = Array.from({ length: PAGE_SIZE * LAST_PAGE }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
  }));
  const matches = search ? all.filter((user) => user.name.includes(search)) : all;
  return {
    data: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    meta: { currentPage: page, hasNextPage: !search && page < LAST_PAGE },
  };
};

// Loose on purpose: the props type is a union (single or multiple) that `Partial` cannot keep.
function renderSelect(props: Partial<InfiniteScrollSelectProps<User>> & object = {}) {
  const endpoint = '/items';
  const urls = serve(endpoint, usersPage);
  const ref: { form?: UseFormReturn<{ user?: number }> } = {};
  function Host() {
    const form = useForm<{ user?: number }>();
    ref.form = form;
    return (
      <Form form={form} onSubmit={() => {}}>
        <InfiniteScrollSelect<User>
          name="user"
          testId="user"
          label="User"
          endpoint={endpoint}
          queryKey={[endpoint]}
          limit={PAGE_SIZE}
          {...(props as object)}
        />
      </Form>
    );
  }
  const { queryClient } = renderWithProviders(<Host />);
  return { urls, queryClient, form: () => ref.form! };
}

const open = () => userEvent.click(screen.getByTestId('user'));
const optionNames = () => screen.queryAllByRole('option').map((option) => option.textContent);

describe('Field.InfiniteScrollSelect', () => {
  it('shows the first page and loads the next one when the list is scrolled to its end', async () => {
    const { urls } = renderSelect();
    await open();

    await waitFor(() => expect(optionNames()).toEqual(['User 1', 'User 2', 'User 3']));

    const list = screen.getByRole('option', { name: 'User 1' }).parentElement!;
    scrollElement(list, { scrollHeight: 400, clientHeight: 250, scrollTop: 150 });

    await waitFor(() => expect(optionNames()).toHaveLength(6));
    expect(lastUrl(urls).searchParams.get('page')).toBe('2');
  });

  it('writes the picked option value to the form', async () => {
    const { form } = renderSelect();
    await open();

    await userEvent.click(await screen.findByRole('option', { name: 'User 2' }));

    expect(form().getValues('user')).toBe(2);
    expect(screen.getByTestId('user')).toHaveTextContent('User 2');
  });

  it('searches on the server', async () => {
    const { urls } = renderSelect({ searchable: true });
    await open();
    await screen.findByRole('option', { name: 'User 1' });

    await userEvent.type(screen.getByPlaceholderText('Search..'), '5');

    await waitFor(() => expect(optionNames()).toEqual(['User 5']), { timeout: 2000 });
    expect(lastUrl(urls).searchParams.get('search')).toBe('5');
  });

  it('lists initial options first, without duplicates, and leaves out excluded values', async () => {
    renderSelect({
      initialOptions: [
        { id: 9, name: 'Pinned' },
        { id: 1, name: 'User 1' },
      ],
      excludeValues: [2],
    });
    await open();

    await waitFor(() => expect(optionNames()).toEqual(['Pinned', 'User 1', 'User 3']));
  });

  it('sends no request while disabled', async () => {
    const { urls, queryClient } = renderSelect({ disabled: true });

    // A query that will fetch is already marked as fetching once the render has flushed.
    expect(queryClient.isFetching()).toBe(0);
    expect(urls).toHaveLength(0);
  });

  it('is in the Field registry, loaded on first use', async () => {
    const endpoint = '/items';
    serve(endpoint, usersPage);
    renderWithProviders(
      <Field.InfiniteScrollSelect testId="lazy-user" endpoint={endpoint} queryKey={[endpoint]} />
    );

    expect(await screen.findByTestId('lazy-user')).toBeInTheDocument();
  });
});
