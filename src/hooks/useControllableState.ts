import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A value the parent may own (`value` + `onChange`) or leave to the component (`defaultValue`).
 * Returns the current value and a setter that updates the right one and reports the change.
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void
): [T, (next: T) => void] {
  const [own, setOwn] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : own;

  // The latest callback, so the setter can stay the same function between renders.
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const set = useCallback(
    (next: T) => {
      if (!isControlled) setOwn(next);
      onChangeRef.current?.(next);
    },
    [isControlled]
  );

  return [current, set];
}
