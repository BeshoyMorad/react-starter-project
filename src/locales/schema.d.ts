import 'i18next';
import type { MessageSchema } from './messages';

declare module 'i18next' {
  interface CustomTypeOptions {
    // All locale files merge into one tree under the default namespace, so keys read the same as
    // in the JSON: `t('common.unexpectedError')`.
    defaultNS: 'translation';
    resources: { translation: MessageSchema };
    // Placeholders are `{name}`, not i18next's default `{{name}}` (see `setupI18n`).
    interpolationPrefix: '{';
    interpolationSuffix: '}';
  }
}
