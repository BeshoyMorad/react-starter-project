import type { CountryCode } from 'libphonenumber-js';
import { allCountries, type CountryOption } from '@/utils/countries';

const byLongestDialCode = [...allCountries].sort((a, b) => b.dialCode.length - a.dialCode.length);

/** Splits a full number into its country and the local part (longest dial code wins). */
export function splitPhone(full: string): { country: CountryOption; local: string } | undefined {
  const country = byLongestDialCode.find((c) => full.startsWith(c.dialCode));
  return country ? { country, local: full.slice(country.dialCode.length) } : undefined;
}

export function findCountry(code: CountryCode): CountryOption {
  return (
    allCountries.find((c) => c.code === code) ??
    allCountries[0] ?? { name: 'United States', code: 'US', dialCode: '+1', flag: '🇺🇸' }
  );
}

/** The full number for a country and what the user typed; `''` when there are no digits. */
export function joinPhone(country: CountryOption, local: string): string {
  const digits = local.replace(/\D/g, '');
  return digits ? `${country.dialCode}${digits}` : '';
}
