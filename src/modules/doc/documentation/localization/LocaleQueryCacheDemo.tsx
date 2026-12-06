import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components';
import type { LocaleCode } from '@/locales/config';

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="bg-surface-secondary border-border-secondary rounded-lg border p-3">
      <span className="text-text-disabled block text-xs">{label}</span>
      <span
        className={
          accent
            ? 'text-primary-600 text-base font-bold'
            : 'text-text-primary font-mono text-sm font-semibold uppercase'
        }
      >
        {value}
      </span>
    </div>
  );
}

/** Switch language back and forth: each language is fetched once, then served from the cache. */
export function LocaleQueryCacheDemo() {
  const { t, i18n } = useTranslation();
  const [fetchCount, setFetchCount] = useState(0);
  const locale = i18n.language as LocaleCode;

  const { data, isFetching } = useQuery({
    queryKey: ['docs', 'locale-query-cache', locale],
    queryFn: async () => {
      setFetchCount((count) => count + 1);
      await new Promise((resolve) => setTimeout(resolve, 400));
      return { locale };
    },
    staleTime: Number.POSITIVE_INFINITY,
  });

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-text-secondary text-xs leading-5">{t('demo.queryCache.hint')}</p>
        <LanguageSwitcher />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label={t('demo.queryCache.requests')} value={String(fetchCount)} accent />
        <Stat
          label={t('demo.queryCache.status')}
          value={isFetching ? t('demo.queryCache.fetching') : t('demo.queryCache.cached')}
          accent
        />
        <Stat label={t('demo.queryCache.locale')} value={locale} />
        <Stat label={t('demo.queryCache.payload')} value={data?.locale ?? '—'} />
      </div>
    </div>
  );
}
