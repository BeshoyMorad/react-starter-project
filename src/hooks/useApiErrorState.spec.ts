import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AxiosError, type AxiosResponse } from 'axios';
import { useApiErrorState } from './useApiErrorState';

const toast = vi.hoisted(() => vi.fn());
vi.mock('@/utils/toast', () => ({ error: toast }));

const failure = (data: unknown, status = 422) =>
  new AxiosError('failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    data,
    status,
    statusText: '',
    headers: {},
    config: {},
  } as AxiosResponse);

afterEach(() => {
  toast.mockClear();
  document.body.innerHTML = '';
});

const setup = (options = {}) => renderHook(() => useApiErrorState(options));
const handle = (
  result: ReturnType<typeof setup>['result'],
  ...args: Parameters<ReturnType<typeof useApiErrorState>['handleApiError']>
) => act(() => result.current.handleApiError(...args));

describe('useApiErrorState', () => {
  it('shows a message in the alert by default and clears it', () => {
    const { result } = setup();
    handle(result, failure({ message: 'Server says no' }, 500));
    expect(result.current.errorMessage).toBe('Server says no');
    expect(result.current.status).toBe(500);
    expect(result.current.hasError).toBe(true);
    act(() => result.current.clearError());
    expect(result.current.errorMessage).toBeNull();
    expect(result.current.hasError).toBe(false);
  });

  it('uses the fallback message, a per-call string, and status messages', () => {
    const { result } = setup({
      fallbackMessage: 'Default',
      statusMessages: { 403: 'Not allowed' },
    });
    handle(result, failure(undefined, 500));
    expect(result.current.errorMessage).toBe('Default');
    handle(result, failure(undefined, 500), 'Per call');
    expect(result.current.errorMessage).toBe('Per call');
    handle(result, failure({}, 403));
    expect(result.current.errorMessage).toBe('Not allowed');
    handle(result, failure({ message: 'Own text' }, 403));
    expect(result.current.errorMessage).toBe('Own text');
  });

  it('toasts instead of the alert when display is toast, per hook or per call', () => {
    const { result } = setup({ display: 'toast' });
    handle(result, failure({ message: 'Boom' }, 500));
    expect(toast).toHaveBeenCalledWith('Boom');
    expect(result.current.errorMessage).toBeNull();
    handle(result, failure({ message: 'Alert' }, 500), { display: 'alert' });
    expect(result.current.errorMessage).toBe('Alert');
  });

  it('puts backend field errors on the fields the form shows, with react-hook-form', () => {
    const form = { setError: vi.fn(), clearErrors: vi.fn() };
    const onFieldErrors = vi.fn();
    const { result } = setup({ form, fields: ['email'], onFieldErrors });
    handle(result, failure({ errors: { email: ['Taken'], hidden: 'x' } }));
    expect(form.setError).toHaveBeenCalledTimes(1);
    expect(form.setError).toHaveBeenCalledWith('email', { type: 'server', message: 'Taken' });
    expect(onFieldErrors).toHaveBeenCalledWith({ email: 'Taken' });
    expect(result.current.fieldErrors).toEqual({ email: 'Taken' });
    expect(result.current.errorMessage).toBeNull();
    act(() => result.current.clearError());
    expect(form.clearErrors).toHaveBeenCalledWith(['email']);
  });

  it('works with a plain setErrors, applying every field error when no list is given', () => {
    const setErrors = vi.fn();
    const { result } = setup({ setErrors });
    handle(result, failure({ errors: { a: 'A', b: 'B' } }));
    expect(setErrors).toHaveBeenCalledWith({ a: 'A', b: 'B' });
    act(() => result.current.clearError());
    expect(setErrors).toHaveBeenLastCalledWith({ a: undefined, b: undefined });
  });

  it('reads the field list from a schema', () => {
    const setErrors = vi.fn();
    const { result } = setup({ setErrors, schema: { fields: { a: 1 } } });
    handle(result, failure({ errors: { a: 'A', b: 'B' } }));
    expect(setErrors).toHaveBeenCalledWith({ a: 'A' });
  });

  it('falls back to a field for a message with no field, unless display says otherwise', () => {
    const setErrors = vi.fn();
    const { result } = setup({ setErrors, fallbackField: 'password' });
    handle(result, failure({ message: 'Invalid credentials' }, 401));
    expect(setErrors).toHaveBeenCalledWith({ password: 'Invalid credentials' });
    expect(result.current.errorMessage).toBeNull();
    handle(result, failure({ message: 'Down' }, 500), { display: 'toast' });
    expect(toast).toHaveBeenCalledWith('Down');
  });

  it('keeps one handleApiError identity and reads the latest options', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(({ onMessage }) => useApiErrorState({ onMessage }), {
      initialProps: { onMessage: first },
    });
    const handler = result.current.handleApiError;
    rerender({ onMessage: second });
    expect(result.current.handleApiError).toBe(handler);
    act(() => handler(failure({ message: 'Hi' }, 500)));
    expect(second).toHaveBeenCalled();
    expect(first).not.toHaveBeenCalled();
  });

  it('ignores cancelled requests unless told not to', () => {
    const cancelled = Object.assign(new Error('cancelled'), {
      name: 'CanceledError',
      code: 'ERR_CANCELED',
    });
    const { result } = setup();
    handle(result, cancelled);
    expect(result.current.hasError).toBe(false);
    const loud = setup({ ignoreCancelled: false });
    handle(loud.result, cancelled);
    expect(loud.result.current.errorMessage).toBe('cancelled');
  });

  it('focuses the first invalid field after setting field errors', async () => {
    document.body.innerHTML = '<input aria-invalid="true" />';
    const input = document.querySelector('input')!;
    input.scrollIntoView = vi.fn();
    const { result } = setup({ setErrors: vi.fn() });
    handle(result, failure({ errors: { email: 'Taken' } }));
    await waitFor(() => expect(document.activeElement).toBe(input));
  });
});
