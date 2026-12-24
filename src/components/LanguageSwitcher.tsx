import { useTranslation } from 'react-i18next';
import { cn } from '@/utils';
import { setLocale } from '@/locales';
import { FALLBACK_LOCALE, SUPPORTED_LOCALES, type LocaleCode } from '@/locales/config';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const supportedLocales = Object.values(SUPPORTED_LOCALES);

/** The app language menu. Part of the app shell: it switches the whole app. */
export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current =
    SUPPORTED_LOCALES[i18n.language as LocaleCode] ?? SUPPORTED_LOCALES[FALLBACK_LOCALE];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button kind="outline" size="sm" testId="language-switcher-trigger">
          <span className="text-base leading-none">{current.flag}</span>
          <span>{current.nativeLabel}</span>
          <span className="text-text-disabled text-xs uppercase">({current.direction})</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-44 p-1">
        {supportedLocales.map((meta) => (
          <DropdownMenuItem
            key={meta.code}
            testId={`locale-option-${meta.code}`}
            className={cn(
              'hover:bg-surface-secondary flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm transition-colors',
              meta.code === current.code && 'bg-surface-secondary/60 font-semibold'
            )}
            onSelect={() => void setLocale(meta.code)}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-base leading-none">{meta.flag}</span>
              <div className="flex flex-col">
                <span className="text-text-primary">{meta.nativeLabel}</span>
                <span className="text-text-disabled text-xs">{meta.label}</span>
              </div>
            </div>

            {meta.code === current.code && <span className="bg-primary-600 size-2 rounded-full" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
