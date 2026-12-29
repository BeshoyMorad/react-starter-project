import { describe, it, expect, vi, beforeAll } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { TEST_IDS } from '@/constants/testIds';
import { setLocale, setupI18n } from '@/locales';
import * as redirect from '@/router/redirect';
import { useAuthStore } from '@/stores/auth';
import { renderWithProviders, server } from '@/tests/setup';
import Login from './Login';

const ids = TEST_IDS.auth.login;

beforeAll(async () => {
  await setupI18n();
  await setLocale('en');
});

const fill = async (email: string, password: string) => {
  await userEvent.type(screen.getByTestId(ids.email), email);
  await userEvent.type(screen.getByTestId(ids.password), password);
  await userEvent.click(screen.getByTestId(ids.submitButton));
};

describe('Login', () => {
  it('shows the schema errors and sends nothing for an empty form', async () => {
    const request = vi.fn();
    server.use(http.post('*/login', () => (request(), HttpResponse.json({}))));
    renderWithProviders(<Login />);

    await userEvent.click(screen.getByTestId(ids.submitButton));

    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(request).not.toHaveBeenCalled();
  });

  it('stores the tokens and redirects after a successful sign-in', async () => {
    const goBack = vi.spyOn(redirect, 'handleRedirect').mockImplementation(() => {});
    server.use(
      http.post('*/login', () =>
        HttpResponse.json({ data: { access_token: 'a1', refresh_token: 'r1', user: { id: 1 } } })
      )
    );
    renderWithProviders(<Login />);

    await fill('ann@mail.test', 'correct-horse-battery');

    await waitFor(() => expect(goBack).toHaveBeenCalledOnce());
    expect(useAuthStore.getState().accessToken).toBe('a1');
  });

  it('disables the button while the request is in flight', async () => {
    let answer!: () => void;
    const held = new Promise<void>((resolve) => (answer = resolve));
    vi.spyOn(redirect, 'handleRedirect').mockImplementation(() => {});
    server.use(
      http.post('*/login', async () => {
        await held;
        return HttpResponse.json({ data: { access_token: 'a1' } });
      })
    );
    renderWithProviders(<Login />);

    await fill('ann@mail.test', 'correct-horse-battery');

    await waitFor(() => expect(screen.getByTestId(ids.submitButton)).toBeDisabled());
    answer();
    await waitFor(() => expect(screen.getByTestId(ids.submitButton)).toBeEnabled());
  });

  it('puts the server error under the password field', async () => {
    server.use(
      http.post('*/login', () =>
        HttpResponse.json({ message: 'Wrong email or password', statusCode: 401 }, { status: 401 })
      )
    );
    renderWithProviders(<Login />);

    await fill('ann@mail.test', 'wrong-password-123');

    expect(await screen.findByText('Wrong email or password')).toBeInTheDocument();
  });
});
