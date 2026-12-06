import { useEffect, useRef, useState } from 'react';

export interface UserItem {
  id: number;
  name: string;
  email: string;
}

export const DEMO_TOTAL = 100;
const BATCH = 10;
const DELAY_MS = 500;

const makeUsers = (from: number): UserItem[] =>
  Array.from({ length: Math.min(BATCH, DEMO_TOTAL - from) }, (_, i) => {
    const id = from + i + 1;
    return { id, name: `User ${id}`, email: `user.${id}@company.com` };
  });

/** A fake paged list for the examples: ten users per "request", up to a hundred. */
export function useDemoUsers() {
  const [items, setItems] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const busy = useRef(false);

  const load = (from: number) => {
    if (busy.current || from >= DEMO_TOTAL) return;
    busy.current = true;
    setLoading(true);
    setTimeout(() => {
      const next = makeUsers(from);
      setItems((current) => [...current.slice(0, from), ...next]);
      setHasMore(from + next.length < DEMO_TOTAL);
      setLoading(false);
      busy.current = false;
    }, DELAY_MS);
  };

  useEffect(() => {
    load(0);
  }, []);

  return {
    items,
    loading,
    hasMore,
    loadMore: () => load(items.length),
    reset: () => {
      if (busy.current) return;
      setItems([]);
      setHasMore(true);
      load(0);
    },
  };
}
