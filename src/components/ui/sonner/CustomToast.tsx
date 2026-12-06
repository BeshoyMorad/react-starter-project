import { useEffect, useRef, useSyncExternalStore } from 'react';
import { TEST_IDS } from '@/constants/testIds';
import './toast.css';

// When one toast is hovered, it pauses EVERY toast
let isGloballyPaused = false;
const listeners = new Set<() => void>();
const setPaused = (value: boolean) => {
  isGloballyPaused = value;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export interface CustomToastProps {
  title: string;
  body: string;
  duration?: number;
  onClick?: () => void;
}

export function CustomToast({ title, body, duration, onClick }: CustomToastProps) {
  const toastRef = useRef<HTMLDivElement>(null);
  const paused = useSyncExternalStore(subscribe, () => isGloballyPaused);

  useEffect(() => {
    const parentToast = toastRef.current?.closest('[data-sonner-toast]');
    if (!parentToast) return;

    const handleMouseEnter = () => setPaused(true);
    const handleMouseLeave = () => setPaused(false);
    parentToast.addEventListener('mouseenter', handleMouseEnter);
    parentToast.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      parentToast.removeEventListener('mouseenter', handleMouseEnter);
      parentToast.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    // The whole card is the click target when there is an action; sonner's toast is focusable.
    <div ref={toastRef} className="flex flex-col gap-1" onClick={onClick}>
      <p className="text-base font-semibold" data-test-id={TEST_IDS.toast.status}>
        {title}
      </p>
      <p className="text-sm font-normal" data-test-id={TEST_IDS.toast.message}>
        {body}
      </p>

      <div className="absolute start-0 end-0 bottom-0 h-1 overflow-hidden rounded-b-lg bg-white/10">
        <div
          className="toast-progress-bar h-full origin-left bg-current opacity-40"
          style={{
            animationDuration: `${duration ?? 5000}ms`,
            animationPlayState: paused ? 'paused' : 'running',
          }}
        />
      </div>
    </div>
  );
}
