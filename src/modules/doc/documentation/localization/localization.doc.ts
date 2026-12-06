export const USAGE_CODE = {
  hook: `import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components';

const {
  t,      // Translate a message using its localization key
  i18n,   // The i18next instance: i18n.language is the active locale
} = useTranslation();

const label = t('common.save');`,
  badge: `const { i18n } = useTranslation();
const meta = SUPPORTED_LOCALES[i18n.language as LocaleCode];

<span>{meta.flag} {meta.nativeLabel} ({meta.code.toUpperCase()}) • {meta.direction}</span>
<LanguageSwitcher />`,
  button: `import { Button } from '@/components';
import { setLocale } from '@/locales';

// Loads the language's messages, then switches the app, <html lang dir> and dayjs
<Button testId="change-language-en" onClick={() => setLocale('en')}>English</Button>
<Button testId="change-language-ar" onClick={() => setLocale('ar')}>العربية</Button>`,
  steps: [
    {
      header: 'Step 1 - Hook',
      code: `import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
const label = t('common.save');`,
    },
    {
      header: 'Step 2 - JSX',
      code: `import { formatCurrency, formatDate } from '@/utils/format';

<h1>{t('common.save')}</h1>
<p>{formatCurrency(150)}</p>
<p>{formatDate(new Date())}</p>`,
    },
    {
      header: 'Step 3 - Locale Switching',
      code: `import { setLocale } from '@/locales';

await setLocale('ar');
// Updates the active locale
// and document direction.`,
    },
  ],
} as const;

export const INTERPOLATION_CODE = `const { t } = useTranslation();

const message = t('demo.interpolation.greeting', {
  name: 'Alex',
});

const stats = t('demo.interpolation.userStats', {
  count: 5,
  points: 240,
});`;

export const PLURALIZATION_CODE = `const { t } = useTranslation();
const count = 3;

// demo.json: "apples_zero", "apples_one", "apples_other"
const apples = t('demo.pluralization.apples', { count });
const members = t('demo.pluralization.members', { count });`;

export const FORMATTING_CODE = `import { formatCurrency, formatPercentage } from '@/utils/format';

const amount = formatCurrency(1250.75);
const percentage = formatPercentage(0.85);
// The locale follows the app language (setupI18n sets it once)`;

export const DATE_CODE = `import { formatDate, formatRelativeTime } from '@/utils/format';

const formattedDate = formatDate(new Date(), { pattern: 'LL' });
const relativeTime = formatRelativeTime(dayjs().subtract(3, 'hour').toDate());`;

export const STRUCTURE = `📁 src/locales/
├── 📁 en/
│     ├── 📄 common.json
│     ├── 📄 nav.json
│     ├── 📄 demo.json
│     ├── 📄 yup.json
│     └── 📄 …
├── 📁 ar/
│     ├── 📄 common.json
│     ├── 📄 yup.json
│     └── 📄 …
├── 📄 messages.ts
├── 📄 config.ts
├── 📄 formats.ts
├── 📄 utils.ts
├── 📄 index.ts
└── 📄 schema.d.ts`;

export const YUP_STEPS = [
  {
    header: 'Step 1 - Bootstrap',
    code: `// src/main.tsx: setupI18n() calls setupYupLocale(t) for you
await setupI18n();
// Maps Yup's built-in messages to i18next.
// Each message is resolved when validation
// runs, so a locale switch applies immediately.`,
  },
  {
    header: 'Step 2 - Messages',
    code: `// src/locales/en/yup.json  (and ar/yup.json)
{
  "mixed": {
    "required": "{path} is required"
  },
  "string": {
    "email": "{path} must be a valid email",
    "min": "{path} must be at least {min} characters"
  },
  "methods": {
    "required": "{field} is required",
    "password": "Password must be at least 8 characters..."
  }
}`,
  },
  {
    header: 'Step 3 - Schema',
    code: `import * as yup from 'yup';
import { rules } from '@/lib/yup';

// Rebuilt when the language changes, so the field labels follow it
const schema = useMemo(
  () =>
    yup.object({
      email: yup.string().label(t('demo.validation.email')).required().email(),
      username: yup.string().label(t('demo.validation.username')).required().min(3),
      password: rules.password({ label: t('demo.validation.password') }),
    }),
  [t]
);`,
  },
  {
    header: 'Step 4 - Form',
    code: `const form = useForm({ resolver: yupResolver(schema) });

<Form form={form} onSubmit={onSubmit}>
  <Field.Text name="email" testId="email" label={t('demo.validation.email')} />
  <Field.Text name="username" testId="username" label={t('demo.validation.username')} />
  <Field.Password name="password" testId="password" label={t('demo.validation.password')} />
  <Button testId="submit" type="submit">{t('common.submit')}</Button>
</Form>`,
  },
] as const;

export const QUERY_CACHE_STEPS = [
  {
    header: 'src/lib/queryClient.ts',
    code: `import { QueryClient, hashKey } from '@tanstack/react-query';

// Mixes keyScope() into every query key when it is hashed.
export function createQueryClient({ keyScope }: { keyScope?: () => string | undefined } = {}) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60, // 1 minute
        queryKeyHashFn: (queryKey) => hashKey(keyScope ? [keyScope(), ...queryKey] : queryKey),
      },
    },
  });
}`,
  },
  {
    header: 'src/config/queryClient.ts',
    code: `import i18n from '@/locales';
import { createQueryClient } from '@/lib/queryClient';

// The app's shared client: the locale is part of every key.
export const queryClient = createQueryClient({ keyScope: () => i18n.language });`,
  },
  {
    header: 'Usage',
    code: `import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';

// Locale is not part of queryKeys.
// queryKeyHashFn caches this response per locale.
return useQuery({
  queryKey: queryKeys.users.list.queryKey,
  queryFn: fetchUsers,
});
// EN → fetch once
// AR → fetch once
// EN again → cached, no backend request`,
  },
] as const;

export const ADD_NAMESPACE_CODE = `// src/locales/en/errors.json  (and ar/errors.json)
{
  "title": "Access Denied"
}

// src/locales/messages.ts — add the namespace to MessageSchema
import type errors from './en/errors.json';

export interface MessageSchema {
  // ...existing namespaces
  errors: typeof errors;
}

// In a component
const { t } = useTranslation();
t('errors.title');`;
