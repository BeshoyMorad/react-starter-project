import { contentPage, docSection } from '@/modules/doc/shared/docSection';

export const hooksRoutes = docSection({
  path: 'hooks',
  title: 'Hooks',
  icon: 'hugeicons--puzzle',
  overview: () => import('./pages/HooksOverview'),
  pages: [
    {
      path: 'use-data-table',
      title: 'useDataTable',
      load: () => import('./use-data-table/UseDataTableDoc'),
    },
    {
      path: 'use-dark-theme',
      title: 'useDarkTheme',
      load: () => import('./use-dark-theme/UseDarkThemeDoc'),
    },
    {
      path: 'use-infinite-scroll',
      title: 'useInfiniteScroll',
      load: () => import('./use-infinite-scroll/UseInfiniteScrollDoc'),
    },
    {
      path: 'use-upload-image',
      title: 'useUploadImage',
      load: () => import('./use-upload-image/UseUploadImageDoc'),
    },
    {
      path: 'use-data-table-guide',
      title: 'useDataTable Deep Dive',
      load: contentPage(() => import('./content/useDataTableGuide')),
    },
    {
      path: 'use-upload-image-guide',
      title: 'useUploadImage Deep Dive',
      load: contentPage(() => import('./content/useUploadImageGuide')),
    },
    {
      path: 'use-form-media',
      title: 'useFormMedia',
      load: contentPage(() => import('./content/useFormMedia')),
    },
    {
      path: 'use-table-state',
      title: 'useTableState',
      load: contentPage(() => import('./content/useTableState')),
    },
    {
      path: 'app-hooks',
      title: 'App Hooks',
      load: contentPage(() => import('./content/appHooks')),
    },
  ],
});
