import { describe, it, expect, vi } from 'vitest';
import { setFormErrors } from './formErrors';

describe('setFormErrors', () => {
  it('sets each field error, taking the first of several messages', () => {
    const setError = vi.fn();

    setFormErrors(setError)({ email: 'Taken', password: ['Too short', 'Too common'] });

    expect(setError).toHaveBeenCalledWith('email', { type: 'server', message: 'Taken' });
    expect(setError).toHaveBeenCalledWith('password', { type: 'server', message: 'Too short' });
  });
});
