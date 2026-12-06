import type { DocPageContent } from '@/modules/doc/shared/types';

export const DOC_CONTENT: DocPageContent = {
  title: 'Kit Wiring',
  description:
    'Toasts, formatters and validation messages work with no setup, in English. One call, setupI18n(), makes them follow the app language. What differs per backend (the table fetcher, the uploader, the API interceptors) is set in main.tsx.',
  sections: [
    {
      title: 'Startup registrations',
      description:
        'main.tsx awaits setupI18n() (messages, <html lang dir>, dayjs, yup errors, formatter locale, toast titles) and attaches the API interceptors before React renders. Leaving setupI18n out does not break anything: the app just stays in English.',
      howToUse:
        'To use another toast library, change show() in src/utils/toast.ts. To change how errors, tokens and offline are handled, edit src/lib/api/interceptors.ts or attach your own with api.interceptors.request.use and api.interceptors.response.use.',
      codeArr: [
        {
          header: 'src/main.tsx',
          code: `configureTable({ fetcher: fetchTableData });
configureUpload({ uploader: starterUploader });
await setupI18n();       // src/locales/index.ts: the language, and what the kit shows in it
setupApiInterceptors(api);`,
        },
        {
          header: 'your own interceptors',
          code: `// Your own behavior, instead of src/lib/api/interceptors.ts
api.interceptors.request.use((config) => {
  config.headers.set('X-Tenant', tenantId());
  return config;
});
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) goToLogin();
  return Promise.reject(error);
});`,
        },
      ],
    },
    {
      title: 'Environment and query client',
      description:
        'defineEnv(schema, source) validates any source object, and createQueryClient({ keyScope }) builds a client that mixes a scope (the locale, a tenant) into every query key. The app instances live in src/config.',
      howToUse:
        'Create your own schema and call defineEnv with import.meta.env. Pass keyScope only when a value that changes the response is not part of the query key.',
      code: `// src/config/env.ts
export const config = defineEnv(envSchema, import.meta.env);

// src/config/queryClient.ts
export const queryClient = createQueryClient({
  keyScope: () => i18n.language,
});`,
      header: 'config',
    },
    {
      title: 'Component text',
      description:
        'Components never import an i18n library. Text comes through props with English defaults: single strings are plain props, and larger components take a labels object that is merged over the defaults in a labels.ts file beside the component.',
      howToUse:
        'Pass translated text where you use the component. For tables, useTableLabels() returns the starter translations to pass as labels. Messages with values use {name} placeholders, for example "You can only upload up to {max} files."',
      code: `const tableLabels = useTableLabels();
const { t } = useTranslation();

<Table labels={tableLabels} columns={columns} data={rows} />
<Field.FileUpload
  name="attachments"
  testId="attachments"
  labels={{ remove: t('upload.remove'), maxFiles: t('upload.maxFiles') }}
/>`,
      header: 'TSX',
    },
  ],
};
