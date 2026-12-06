import '@testing-library/jest-dom/vitest';
import { beforeAll, afterEach, afterAll } from 'vitest';
import { setupServer } from 'msw/node';
import { cleanup, configure } from '@testing-library/react';
import { fetchTableData } from '@/lib/api/table';
import { configureTable } from '@/lib/table';
import { starterUploader } from '@/lib/api/upload';
import { configureUpload } from '@/lib/upload';

export const server = setupServer();

// Browser APIs jsdom lacks that Radix and cmdk call while positioning and scrolling lists.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollIntoView ??= function scrollIntoView() {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};
document.elementFromPoint ??= () => null;
// Unovis measures text on a canvas; jsdom only logs "not implemented".
HTMLCanvasElement.prototype.getContext = (() =>
  null) as typeof HTMLCanvasElement.prototype.getContext;
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;

// Elements are found by `data-test-id` (`TEST_IDS`): `screen.getByTestId(TEST_IDS.x.y)`.
configure({ testIdAttribute: 'data-test-id' });

// The same table backend as `main.tsx`: the `{ data, meta }` envelope over the Axios client.
configureTable({ fetcher: fetchTableData });
configureUpload({ uploader: starterUploader });

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'bypass' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

export * from './render';
