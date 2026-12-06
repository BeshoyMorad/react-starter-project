import { describe, it, expect, afterAll } from 'vitest';
import * as yup from 'yup';
import { resetFormatDefaults } from '@/utils/format';
import { setLocale, setupI18n } from './index';

afterAll(resetFormatDefaults);

// The router loads the first page while `setupI18n()` is still loading messages, and yup reads
// its default messages when a schema is built. A page's module-level schema must still get the
// kit's messages.
describe('setupI18n order', () => {
  it('gives kit messages to a schema built while setup is still loading', async () => {
    const pending = setupI18n();
    const schema = yup.string().required().label('Name');

    await pending;
    await setLocale('en');
    const message = await schema
      .validate(undefined)
      .catch((err: yup.ValidationError) => err.message);

    expect(message).toBe('Name is required');
  });
});
