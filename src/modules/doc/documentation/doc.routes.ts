import { contentPage, docSection } from '@/modules/doc/shared/docSection';

export const documentationRoutes = docSection({
  path: 'documentation',
  title: 'Documentation',
  icon: 'hugeicons--document-code',
  overview: () => import('./pages/index'),
  pages: [
    {
      path: 'api-structure',
      title: 'API Structure',
      load: contentPage(() => import('./content/apiStructure')),
    },
    { path: 'test-id', title: 'Test ID', load: contentPage(() => import('./content/testId')) },
    {
      path: 'env-configuration',
      title: 'Env Configuration',
      load: contentPage(() => import('./content/envConfig')),
    },
    {
      path: 'localization',
      title: 'Localization',
      load: () => import('./localization/LocalizationDoc'),
    },
    { path: 'charts', title: 'Charts', load: () => import('@/modules/doc/ChartsDoc') },
    {
      path: 'rules-and-skills',
      title: 'Rules and Skills',
      load: contentPage(() => import('./content/rulesAndSkills')),
    },
    { path: 'utils', title: 'Utils', load: contentPage(() => import('./content/utils')) },
    {
      path: 'api-contract',
      title: 'API Contract',
      load: contentPage(() => import('./content/apiContract')),
    },
    { path: 'services', title: 'Services', load: contentPage(() => import('./content/services')) },
    {
      path: 'form-workflow',
      title: 'Building Forms',
      load: contentPage(() => import('./content/formWorkflow')),
    },
    {
      path: 'file-uploads',
      title: 'File Uploads',
      load: contentPage(() => import('./content/fileUploads')),
    },
    {
      path: 'kit-wiring',
      title: 'Kit Wiring',
      load: contentPage(() => import('./content/kitWiring')),
    },
  ],
});
