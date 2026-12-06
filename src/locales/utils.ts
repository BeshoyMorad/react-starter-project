import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { i18n as I18n } from 'i18next';
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALE_CODES,
  SUPPORTED_LOCALES,
  type LocaleCode,
} from './config';

// `fromNow()` and friends, used by relative dates in the app.
dayjs.extend(relativeTime);

/**
 * Returns the stored language preference, then the browser language, or the site default.
 */
export function getStoredLocale(): LocaleCode {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as LocaleCode | null;
    if (saved && SUPPORTED_LOCALE_CODES.includes(saved)) {
      return saved;
    }

    const browserLang = navigator.language.split('-')[0] as LocaleCode;
    if (SUPPORTED_LOCALE_CODES.includes(browserLang)) {
      return browserLang;
    }
  } catch {
    // Fallback if localStorage or navigator is inaccessible
  }
  return DEFAULT_LOCALE;
}

/**
 * Saves the selected locale code to localStorage.
 */
export function setStoredLocale(locale: LocaleCode): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Fallback if localStorage is inaccessible
  }
}

/**
 * Updates the document <html> tag with the corresponding lang and dir attributes.
 */
export function syncDocumentLocale(locale: LocaleCode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('lang', locale);
  document.documentElement.setAttribute('dir', SUPPORTED_LOCALES[locale].direction);
}

/**
 * Dynamically loads and activates the Dayjs locale.
 */
export async function syncDayjsLocale(locale: LocaleCode): Promise<void> {
  try {
    if (locale === 'ar') {
      await import('dayjs/locale/ar');
    } else if (locale === 'en') {
      await import('dayjs/locale/en');
    }
    dayjs.locale(SUPPORTED_LOCALES[locale].dayjsLocale);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn(`[i18n]: Failed to sync dayjs locale "${locale}":`, err);
  }
}

/**
 * Follows the i18n language and keeps the rest of the app in sync, now and on every change:
 * 1. Document <html> lang and dir attributes
 * 2. Day.js locale
 * 3. LocalStorage persistence
 *
 * i18next loads the messages of a new language before it switches, so they are not handled here.
 */
export function setupLocaleSync(i18nInstance: I18n): void {
  const sync = async (language: string) => {
    if (!SUPPORTED_LOCALE_CODES.includes(language as LocaleCode)) return;
    const locale = language as LocaleCode;
    syncDocumentLocale(locale);
    await syncDayjsLocale(locale);
    setStoredLocale(locale);
  };

  i18nInstance.on('languageChanged', (language) => void sync(language));
  void sync(i18nInstance.language);
}
