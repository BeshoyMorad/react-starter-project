import { fireEvent } from '@testing-library/react';

interface ScrollBox {
  scrollHeight: number;
  clientHeight: number;
  scrollTop?: number;
}

/** jsdom has no layout: gives an element scroll dimensions, then fires `scroll` on it. */
export function scrollElement(
  element: Element,
  { scrollHeight, clientHeight, scrollTop = 0 }: ScrollBox
) {
  Object.defineProperty(element, 'scrollHeight', { configurable: true, value: scrollHeight });
  Object.defineProperty(element, 'clientHeight', { configurable: true, value: clientHeight });
  Object.defineProperty(element, 'scrollTop', {
    configurable: true,
    writable: true,
    value: scrollTop,
  });
  fireEvent.scroll(element);
}
