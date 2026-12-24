import type { DocPageContent, DocSection } from '@/modules/doc/shared/types';

const OVERVIEW_ITEMS = [
  {
    name: 'useDataTable / useDataInfiniteScroll',
    description:
      'Server lists. See the useDataTable, useDataTable Deep Dive and useInfiniteScroll pages.',
  },
  {
    name: 'useTableState',
    description: 'Search, filters, sort and paging state under the two above.',
  },
  {
    name: 'useUploadImage / useFormMedia',
    description: 'Uploads and form media. See their pages.',
  },
  {
    name: 'useMultiStepForm',
    description:
      'Wizard forms with per-step validation and persistence. It lives with MultiStepForm: import it from @/components/form. See Forms > Multi-Step Form.',
  },
  { name: 'useDarkTheme', description: 'Theme choice with device fallback. See its page.' },
  { name: 'useDialog', description: 'Open / close boolean for dialogs.' },
  {
    name: 'useApiErrorState',
    description: 'One handler for a failed request: alert message, toast or form field errors.',
  },
  { name: 'useNetwork', description: 'Connection state with onOffline and onOnline callbacks.' },
  { name: 'useVirtualScroll', description: 'Render only the visible rows of a very long list.' },
  {
    name: 'useInfiniteScroll',
    description: 'Call a function when an element is scrolled to its end.',
  },
  {
    name: 'useControllableState',
    description: 'A value the parent may own or leave to the component.',
  },
  {
    name: 'useTableLabels',
    description: 'The starter’s translated table text, for the labels prop of Table.',
  },
] as const;

const DIALOG_CODE = `import { useDialog } from '@/hooks';

const { isOpen, setIsOpen, openDialog, closeDialog, toggleDialog } = useDialog();   // useDialog(true) = open at start

<Button testId="add" onClick={openDialog}>Add</Button>
<CreateDialog open={isOpen} onOpenChange={setIsOpen} />

// Mount the dialog only while open ({isOpen && <CreateDialog ... />}) when its form
// must start fresh every time it opens.`;

const REDIRECT_CODE = `// Not a hook: it runs in route loaders and mutations, outside components.
import { saveRedirectUrl, handleRedirect } from '@/router/redirect';

// before sending a guest to login (the auth guard does this)
saveRedirectUrl(location.pathname + location.search);

// after a successful login (useLoginMutation)
handleRedirect();                          // goes to the saved url, or to the dashboard
handleRedirect(paths.auth.login);          // another fallback path

// the url is kept in sessionStorage, so it survives a reload on the login page`;

const NETWORK_CODE = `import { useNetwork } from '@/hooks';
import { handleOffline, handleOnline } from '@/router/offline';

// once, in App: connection state plus your own reaction
const { isOnline } = useNetwork({
  onOffline: () => handleOffline(),   // the starter shows the no-internet page; use a toast or a banner instead if you prefer
  onOnline: handleOnline,             // the starter goes back to the page it was on
});

// on the no-internet page
import { tryAgain } from '@/router/offline';

// useNetwork itself only keeps isOnline and calls your callbacks, while the component is mounted.
// The no-internet page flow lives in src/router/offline.ts, which is yours to edit or delete.
// The router also checks navigator.onLine before every navigation (router/guards/offlineGuard.ts).`;

const API_ERROR_CODE = `import { useApiErrorState } from '@/hooks';

const form = useForm({ resolver: yupResolver(schema) });
const { errorMessage, handleApiError, clearError } = useApiErrorState({
  form,                            // react-hook-form (or setErrors for another library)
  fallbackField: 'email',          // a message with no field ("Wrong password") goes here
});

const onSubmit = form.handleSubmit((values) => mutate(values, { onError: handleApiError }));
// {errorMessage && <Alert>{errorMessage}</Alert>}

// 1. a cancelled request is ignored
// 2. backend field errors the form shows -> on those fields (and the first one is focused)
// 3. anything else is a message: display 'alert' (errorMessage), 'toast', or 'field' (fallbackField)
handleApiError(err, { display: 'toast' });          // per call
handleApiError(err, 'Could not save the user');     // a string is the fallback message

// Options: fields | schema (which fields the form shows), statusMessages ({ 403: '...' }),
// fallbackMessage, focus, onFieldErrors, onMessage, ignoreCancelled.
// Also returns fieldErrors, status, hasError. Pure version for other uses: resolveApiError(err).`;

const VIRTUAL_CODE = `const [container, setContainer] = useState<HTMLDivElement | null>(null);   // the element, held in state

const { visibleItems, totalHeight, offsetTop, startIndex } = useVirtualScroll({
  container,
  items: rows,
  itemHeight: 48,                  // px, fixed height rows
  overscan: 5,                     // extra rows above and below, default 5
  enabled: rows.length > 100,      // false renders all items
});

<div ref={setContainer} className="h-96 overflow-auto">
  <div style={{ height: totalHeight, position: 'relative' }}>
    <div style={{ transform: \`translateY(\${offsetTop}px)\` }}>
      {visibleItems.map((row) => <Row key={row.id} row={row} />)}
    </div>
  </div>
</div>
// Also returns scrollTop, containerHeight, endIndex, totalItems.
// Rows must have the same height. The InfiniteScroll component does all of this for you.
// For server lists prefer useDataInfiniteScroll.`;

const INFINITE_CODE = `// Same options and return shape as useDataTable, but pages are appended
const { data, isLoading, isFetchingNextPage, hasMore, fetchNextPage, search, setSearch, setFilters } =
  useDataInfiniteScroll<Asset, { networkId?: number }>({
    queryKey: queryKeys.assets.allAssets.queryKey,
    endpoint: apiRoute('assets.all'),
  });

<InfiniteScrollTable
  columns={columns}
  data={data}
  hasMore={hasMore}
  isFetchingNextPage={isFetchingNextPage}
  onLoadMore={() => fetchNextPage()}
/>
// Use it for selection lists, dropdown data and mobile feeds; use useDataTable for pages with page numbers.`;

const SCROLL_CODE = `// The element lives in state (ref={setContainer}), so the hook re-attaches when it appears.
const [container, setContainer] = useState<HTMLDivElement | null>(null);

useInfiniteScroll(container, () => loadMore(), {
  distance: 120,                 // px from the end that counts as "at the end"
  canLoadMore: hasMore && !loading,
});
// It also checks whenever loading becomes allowed again, so a page too short to scroll
// keeps loading until it fills the element. A hidden element (closed popover) is ignored.`;

const MULTI_CODE = `import { useMultiStepForm } from '@/components/form';

const { form, currentStep, isFirstStep, isLastStep, progress, next, back, goTo,
        submit, handleApiError, clearStorage } = useMultiStepForm(options);

await next();                                   // validates the current step only
await submit(async (values) => { await mutateAsync(values); });
handleApiError(err, 'email');                   // applyApiErrorToForm + jump to the step that has the error`;

const CONTROLLABLE_CODE = `// For building a component the parent may control (value + onChange) or leave alone (defaultValue)
const [value, setValue] = useControllableState(props.value, props.defaultValue ?? '', props.onValueChange);
// setValue updates the right owner and reports the change. undefined means "not controlled".`;

const SECTIONS: readonly DocSection[] = [
  {
    title: 'All hooks at a glance',
    description:
      'Everything in src/hooks. The barrel @/hooks exports all of them. Permission checks are a util: can() from @/utils/permissions. Search here before you write a new one.',
    items: OVERVIEW_ITEMS,
  },
  {
    title: 'useDialog',
    description: 'A boolean plus open, close and toggle.',
    code: DIALOG_CODE,
    header: 'useDialog',
  },
  {
    title: 'Return to the page after login',
    description: 'A router helper, not a hook.',
    code: REDIRECT_CODE,
    header: 'router/redirect.ts',
  },
  {
    title: 'useApiErrorState',
    description:
      'One place to handle a backend error: field errors on the form, a message in an alert, or a toast.',
    code: API_ERROR_CODE,
    header: 'useApiErrorState',
  },
  {
    title: 'useNetwork',
    description: 'Connection state, with the offline reaction left to you.',
    code: NETWORK_CODE,
    header: 'useNetwork',
  },
  {
    title: 'useVirtualScroll',
    description: 'Windowing for long lists.',
    code: VIRTUAL_CODE,
    header: 'useVirtualScroll',
  },
  {
    title: 'useInfiniteScroll',
    description: 'Load more when an element is scrolled to its end.',
    code: SCROLL_CODE,
    header: 'useInfiniteScroll',
  },
  {
    title: 'useDataInfiniteScroll',
    description: 'Infinite lists with the same API as useDataTable.',
    code: INFINITE_CODE,
    header: 'useDataInfiniteScroll',
  },
  {
    title: 'useMultiStepForm',
    description: 'Wizard forms. Full guide in Forms > Multi-Step Form.',
    code: MULTI_CODE,
    header: 'useMultiStepForm',
  },
  {
    title: 'useControllableState',
    description: 'The pattern every controlled-or-not component uses.',
    code: CONTROLLABLE_CODE,
    header: 'useControllableState',
  },
];

export const DOC_CONTENT: DocPageContent = {
  title: 'App Hooks',
  description:
    'The smaller hooks of the starter: what each one does, when to use it, and the shortest correct example.',
  sections: SECTIONS,
};
