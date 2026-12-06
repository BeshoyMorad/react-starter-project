import i18next, { type BackendModule } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { FALLBACK_LOCALE, SUPPORTED_LOCALE_CODES, type LocaleCode } from './config';
import { getStoredLocale, setupLocaleSync } from './utils';
import { loadLocaleFileMessages } from './messages';
import { setupYupLocale } from '@/lib/yup';
import { setFormatDefaults } from '@/utils/format';
import { setToastLabels, type ToastLabels, type ToastVariant } from '@/utils/toast';

export * from './config';
export * from './formats';

/**
 * Loads a language's message files on demand: i18next asks for them before it switches, so a
 * language that was never shown costs nothing until the user picks it.
 */
const localeFilesBackend: BackendModule = {
  type: 'backend',
  init() {},
  read(language, _namespace, callback) {
    loadLocaleFileMessages(language as LocaleCode).then(
      (messages) => callback(null, messages),
      (err: Error) => callback(err, false)
    );
  },
};

export const i18n = i18next.createInstance();
i18n.use(localeFilesBackend).use(initReactI18next);

/** Switches the app language. The messages load first, then every `useTranslation()` re-renders. */
export async function setLocale(locale: LocaleCode): Promise<void> {
  await i18n.changeLanguage(locale);
}

const t = (key: string, values?: Record<string, unknown>) =>
  String(i18n.t(key as never, (values ?? {}) as never));

const toastLabels = (): ToastLabels => {
  const label = (variant: ToastVariant) => ({
    title: t(`common.toast.${variant}Title`),
    body: t(`common.toast.${variant}Body`),
  });
  return {
    info: label('info'),
    success: label('success'),
    warn: label('warn'),
    error: label('error'),
  };
};

/**
 * The app's language setup, in one call before rendering:
 * - loads the messages of the stored language (or the browser's, or the default),
 * - keeps the page in sync when the language changes: `<html lang dir>`, dayjs, the saved choice,
 *   and the messages of the new language (loaded on demand),
 * - translates what the kit shows by itself: yup errors, formatter locale, default toast titles.
 *
 * Each of those reads the current language when it runs, so switching language needs no reload.
 */
export async function setupI18n(): Promise<void> {
  // Registered before the first `await`: the router starts loading the first page as soon as it
  // is created, and a schema built when that page loads keeps the yup messages set at that moment.
  // These read the language when a message is shown, so they do not need the messages loaded yet.
  setupYupLocale(t);
  setFormatDefaults({ locale: () => i18n.language });
  setToastLabels(toastLabels);

  if (!i18n.isInitialized) {
    await i18n.init({
      lng: getStoredLocale(),
      fallbackLng: FALLBACK_LOCALE,
      supportedLngs: SUPPORTED_LOCALE_CODES,
      // The locale files use `{name}` placeholders.
      interpolation: { escapeValue: false, prefix: '{', suffix: '}' },
      react: { useSuspense: false },
    });
    setupLocaleSync(i18n);
  }
}

export default i18n;
