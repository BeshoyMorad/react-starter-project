import { useState, type ReactNode } from 'react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { Button, Field, LanguageSwitcher } from '@/components';
import { ExampleCard } from '@/components/card';
import { setLocale } from '@/locales';
import { FALLBACK_LOCALE, SUPPORTED_LOCALES, type LocaleCode } from '@/locales/config';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import { formatCurrency, formatDate, formatPercentage, formatRelativeTime } from '@/utils/format';
import {
  ADD_NAMESPACE_CODE,
  DATE_CODE,
  FORMATTING_CODE,
  INTERPOLATION_CODE,
  PLURALIZATION_CODE,
  QUERY_CACHE_STEPS,
  STRUCTURE,
  USAGE_CODE,
  YUP_STEPS,
} from './localization.doc';
import { LocaleQueryCacheDemo } from './LocaleQueryCacheDemo';
import { YupValidationDemo } from './YupValidationDemo';

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-3 text-sm">
    <span className="text-text-secondary">{label}</span>
    <span className="text-text-primary font-medium">{children}</span>
  </div>
);

/** Number, currency and date formatting: they follow the app language. */
function FormattingCards() {
  return (
    <>
      <ExampleCard
        title="Number & Currency Formatting"
        description="Format numbers, currencies, and percentages according to the active locale."
        howToUse="Use formatCurrency, formatNumber and formatPercentage from @/utils/format. They follow the app language."
        code={FORMATTING_CODE}
        header="TSX"
        preview={
          <div className="w-full space-y-2 rounded-md border p-3">
            <Row label="Currency">{formatCurrency(1250.75)}</Row>
            <Row label="Percent">{formatPercentage(0.85)}</Row>
          </div>
        }
      />

      <ExampleCard
        title="Date & Relative Time"
        description="Format dates using the application locale and display localized relative timestamps."
        howToUse="Use formatDate for localized dates and formatRelativeTime for relative timestamps."
        code={DATE_CODE}
        header="TSX"
        preview={
          <div className="w-full space-y-2 rounded-md border p-3">
            <Row label="Localized Date">{formatDate(new Date(), { pattern: 'LL' })}</Row>
            <Row label="Relative Time">
              {formatRelativeTime(dayjs().subtract(3, 'hour').toDate())}
            </Row>
          </div>
        }
      />
    </>
  );
}

export default function LocalizationDoc() {
  const { t, i18n } = useTranslation();
  const [name, setName] = useState('Alex');
  const [count, setCount] = useState<number | undefined>(3);
  const meta = SUPPORTED_LOCALES[i18n.language as LocaleCode] ?? SUPPORTED_LOCALES[FALLBACK_LOCALE];
  const quantity = count ?? 0;

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader
        title="Localization"
        description="A centralized localization system for translations, locale switching, number and date formatting, pluralization, and dynamic RTL/LTR support."
      />

      <ExampleCard
        title="Current Locale"
        description="Use useTranslation() to read the active language. Switching language also updates the application direction."
        header="Hook"
        border={false}
        code={USAGE_CODE.hook}
        codeArr={[{ header: 'Badge', code: USAGE_CODE.badge }]}
        preview={
          <div className="flex flex-wrap items-center gap-3">
            <span
              data-test-id="localization-current"
              className="border-primary-500/30 bg-primary-500/10 text-primary-600 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
            >
              <span>{meta.flag}</span>
              <span>
                {meta.nativeLabel} ({meta.code.toUpperCase()})
              </span>
              <span className="text-text-disabled">•</span>
              <span className="font-mono tracking-wider uppercase">{meta.direction}</span>
            </span>
            <LanguageSwitcher />
          </div>
        }
      />

      <ExampleCard
        title="Change Language with Button"
        description="You can change the application language directly from any button with setLocale()."
        howToUse="Call setLocale with the target locale code when the button is clicked. The messages load first, then every component re-renders."
        code={USAGE_CODE.button}
        header="TSX"
        preview={
          <div className="flex gap-3">
            <Button testId="change-language-en" onClick={() => void setLocale('en')}>
              English
            </Button>
            <Button testId="change-language-ar" onClick={() => void setLocale('ar')}>
              العربية
            </Button>
          </div>
        }
      />

      <ExampleCard
        title="Interpolation"
        description="Pass dynamic values into translation messages using named interpolation parameters."
        howToUse="Use t() with a translation key and provide the dynamic values required by the message."
        code={INTERPOLATION_CODE}
        header="TSX"
        preview={
          <div className="w-full space-y-4">
            <Field.Text
              testId="localization-name"
              label="Input Name:"
              placeholder="Enter name..."
              value={name}
              onValueChange={(value) => setName(String(value ?? ''))}
            />
            <div className="space-y-2 rounded-md border p-3">
              <Row label="Rendered:">{t('demo.interpolation.greeting', { name })}</Row>
              <Row label="Stats:">
                {t('demo.interpolation.userStats', { count: 5, points: 240 })}
              </Row>
            </div>
          </div>
        }
      />

      <ExampleCard
        title="Pluralization"
        description="Use locale-aware plural rules to automatically render the correct message based on a quantity."
        howToUse="Pass the quantity as count. i18next picks apples_zero, apples_one or apples_other (Arabic has more forms) from the locale file."
        code={PLURALIZATION_CODE}
        header="TSX"
        preview={
          <div className="w-full space-y-4">
            <Field.Number
              testId="localization-count"
              label="Quantity:"
              min={0}
              value={count}
              onValueChange={setCount}
            />
            <div className="space-y-2 rounded-md border p-3">
              <Row label="Apples Plural Rule:">
                {t('demo.pluralization.apples', { count: quantity })}
              </Row>
              <Row label="Members Plural Rule:">
                {t('demo.pluralization.members', { count: quantity })}
              </Row>
            </div>
          </div>
        }
      />

      <FormattingCards />

      <ExampleCard
        title="Implementation Guide"
        description="Use useTranslation() as the main entry point for translations, and @/utils/format for formatting."
        codeArr={[...USAGE_CODE.steps]}
      />

      <ExampleCard
        title="Structure"
        description="All UI copy lives in src/locales/{locale}/{namespace}.json. The filename is the key prefix. TypeScript in this folder is wiring only (loader, config, formats, types)."
        howToUse="Add matching en and ar JSON files for every namespace, with no extra wrapper object. Register the namespace on MessageSchema in messages.ts. Do not colocate locale files next to components."
        structure={STRUCTURE}
        code={ADD_NAMESPACE_CODE}
        header="New namespace"
      />

      <ExampleCard
        title="Yup Validation"
        description="Yup error messages are translated through i18next. setupI18n() (through setupYupLocale) maps built-in Yup keys to src/locales/{locale}/yup.json. Custom helpers in lib/yup/methods.ts call t() when validation runs, so a locale switch updates errors immediately."
        howToUse="Do not hardcode error strings on .required(), .email(), or .min(). Omit them so Yup uses yup.json, and set .label() so {path} is a readable field name. Rebuild the schema with useMemo when labels should follow the active locale. Use rules.password() and the other rules from @/lib/yup: their messages already go through t()."
        border={false}
        codeArr={[...YUP_STEPS]}
        preview={<YupValidationDemo />}
      />

      <ExampleCard
        title="Query cache per locale"
        description="The shared QueryClient prefixes the active locale onto every query hash. Each language keeps its own cached API response. Switching away and back reuses that cache instead of sending another backend request, while the entry is still within staleTime (1 minute)."
        howToUse="Keep using queryKeys as usual. Do not add locale to individual keys. Locale scoping is handled globally by the key scope passed to createQueryClient in src/config/queryClient.ts, so repeated language switches do not refetch the same locale."
        border={false}
        codeArr={[...QUERY_CACHE_STEPS]}
        preview={<LocaleQueryCacheDemo />}
      />
    </div>
  );
}
