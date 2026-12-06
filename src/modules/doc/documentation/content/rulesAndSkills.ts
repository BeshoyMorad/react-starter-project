import type { DocPageContent, DocSection } from '@/modules/doc/shared/types';

export const RULES_SKILLS_DOC = {
  title: 'Rules and Skills (.claude)',
  description:
    'The .claude folder holds the written standards of this project in a form that both people and AI assistants follow. Rules say what is allowed, skills say how to do a task step by step, hooks enforce the mechanical parts. Use them together with the auth module, a small working example of the same shape.',
} as const;

const STRUCTURE_CODE = `.claude/
  rules/     14 app standards and 12 kit standards (rules/kit), loaded automatically by file path (paths: globs)
  skills/    step by step recipes: new-feature, add-endpoint, add-translation, verify, fe-review
  agents/    fe-reviewer (read-only review), test-writer (writes *.spec.ts)
  hooks/     scripts that run after an edit or before a shell command
  settings.json  permissions and hook wiring

AGENTS.md    shared summary for Codex, Gemini CLI and Cursor (CLAUDE.md imports it)`;

const RULES_ITEMS = [
  {
    name: 'data-fetching.md',
    description:
      'api client, apiRoute, queryKeys, services return typed payloads, useDataTable / useDataInfiniteScroll, errors via apiError. Matches: services, hooks, .tsx.',
  },
  {
    name: 'forms-and-validation.md',
    description:
      'react-hook-form + yup, schemas in schemas/*.schema.ts, shared rules from @/lib/yup, Field.* components, applyApiErrorToForm, uploads with useFormMedia.',
  },
  {
    name: 'module-structure.md',
    description:
      'Layout of src/modules/<feature>. Shared code moves to src/ only when a second module needs it.',
  },
  {
    name: 'routing.md',
    description:
      'Paths from paths.ts, <feature>.routes.tsx, lazy pages, handle.title, guard loaders.',
  },
  {
    name: 'react-ui.md',
    description:
      'Function components and hooks, reuse src/components, PageWrapper, RTL logical classes, TEST_IDS, formatters.',
  },
  {
    name: 'typescript.md',
    description:
      'No any, interface over type, import type, files under 300 lines, functions under 50.',
  },
  {
    name: 'i18n.md and styling.md',
    description:
      'JSON locales in en and ar, no hardcoded strings. Tokens from token.css, cn(), CVA.',
  },
  {
    name: 'state-management.md, permissions.md, testing.md',
    description:
      'Zustand for client state only, can("resource.action"), Vitest with Testing Library and MSW.',
  },
] as const;

const SKILLS_ITEMS = [
  {
    name: '/new-feature',
    description:
      'Scaffold a module: routes, paths, page, service, hook, schema, locales, test ids.',
  },
  {
    name: '/add-endpoint',
    description: 'Route in endpoints.ts, key in queryKeys, types, service, hook, test.',
  },
  {
    name: '/add-translation',
    description: 'Add a key to both en and ar JSON files and keep key order identical.',
  },
  {
    name: '/verify',
    description:
      'Lint changed files, type-check and run only the relevant spec before you say done.',
  },
  {
    name: '/fe-review',
    description: 'Review your branch diff against all the rules and list findings as a table.',
  },
] as const;

const WORKFLOW_CODE = `New feature "assets" - how the rules, skills and the auth module work together

1. Read the auth module     src/modules/auth (service, schema, mutation hook, page)
                            = the target shape
2. /new-feature             creates the folders and registers paths and routes
3. API contract             check src/types/api.ts matches the backend (API Contract page)
4. /add-endpoint            route + QUERY_KEY + types + service (Services page)
5. Table page               useDataTable + Table + columns (useDataTable pages)
6. Form                     schema + mutation + useXForm + template (Building Forms page)
7. Upload                   useFormMedia + Field.ImageUpload (Uploads page)
8. /add-translation         every label in en and ar
9. test ids + permissions   TEST_IDS keys, can('assets.create'), route guard
10. /verify, then /fe-review before the PR`;

const HELPER_MAP_CODE = `src/modules/auth                        what to copy from it
  types.ts                              request / response interfaces
  services/index.ts                     authServices object (apiRoute + api)
  schemas/login.schema.ts               yup schema + InferType
  hooks/useLoginMutation.ts             useMutation + store + redirect + applyApiErrorToForm
  pages/Login.tsx                       Form + Field.* + Button with loading state
  auth.routes.tsx                       route objects with a guard loader and handle.title
  auth.keys.ts                          createQueryKeys for the module

A bigger feature adds, in the same shape:
  columns/index.tsx                     ColumnDef[] with EntityAvatar / StatusBadge cells
  components/*Form.tsx                  forms made of Field.*
  components/FiltersDialog.tsx          FormDialog + filters passed to setFilters
  pages/Index.tsx                       PageWrapper + useDataTable + Table + dialogs`;

export const RULES_SKILLS_SECTIONS: readonly DocSection[] = [
  {
    title: 'What is inside .claude',
    description:
      'Rules and skills are plain Markdown: read them like documentation even if you do not use an AI assistant.',
    code: STRUCTURE_CODE,
    header: 'structure',
  },
  {
    title: 'Rules',
    description:
      'Short and strict. Each rule starts with a paths: list, so it is loaded when you edit a matching file.',
    items: RULES_ITEMS,
  },
  {
    title: 'Skills',
    description:
      'Type the name in Claude Code to run the recipe. Other tools can read .claude/skills/<name>/SKILL.md and follow it.',
    items: SKILLS_ITEMS,
  },
  {
    title: 'Using them with the auth module',
    description:
      'The auth module is the worked example of the rules at small scale. Build a bigger feature in this order.',
    code: WORKFLOW_CODE,
    header: 'workflow',
  },
  {
    title: 'Where each piece lives in the auth module',
    description: 'Open the matching file next to the standard you are following.',
    code: HELPER_MAP_CODE,
    header: 'src/modules/auth',
  },
];

export const DOC_CONTENT: DocPageContent = { ...RULES_SKILLS_DOC, sections: RULES_SKILLS_SECTIONS };
