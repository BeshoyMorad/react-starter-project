import { lazy, Suspense, type ComponentProps, type ComponentType } from 'react';

/**
 * A field whose code loads on first use (editor, uploads), with its skeleton shown meanwhile.
 * The page bundle stays small for forms that never show these fields.
 */
// The component type is only known from the import, so `any` props are needed to accept it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyField<T extends ComponentType<any>>(
  load: () => Promise<T>,
  Skeleton: ComponentType
) {
  const Field = lazy(async () => ({ default: await load() }));
  return function LazyField(props: ComponentProps<T>) {
    return (
      <Suspense fallback={<Skeleton />}>
        <Field {...props} />
      </Suspense>
    );
  };
}
