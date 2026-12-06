import type { DocItem } from './types';

/** Named entries (folders, options, returned values) as a grid of small cards. */
export function ItemGrid({ items }: { items: readonly DocItem[] }) {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.name}
          className="border-border-base hover:bg-primary-500/10 hover:border-border-primary rounded-xl border p-4 transition-all"
        >
          <p className="text-text-primary font-mono text-sm font-semibold">{item.name}</p>
          <p className="text-text-secondary mt-2 text-xs leading-6">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
