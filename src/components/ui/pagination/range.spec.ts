import { describe, it, expect } from 'vitest';
import { getPaginationItems } from './range';

// Same page ranges as reka-ui's pagination, which the Vue starter uses.
const show = (page: number, count: number, siblings: number, edges: boolean) =>
  getPaginationItems(page, count, siblings, edges)
    .map((item) => (item.type === 'page' ? item.value : '…'))
    .join(' ');

describe('getPaginationItems', () => {
  it.each([
    [1, 3, 1, true, '1 2 3'],
    [1, 10, 1, true, '1 2 3 4 5 … 10'],
    [5, 10, 1, true, '1 … 4 5 6 … 10'],
    [10, 10, 1, true, '1 … 6 7 8 9 10'],
    [4, 10, 1, true, '1 2 3 4 5 … 10'],
    [7, 10, 1, true, '1 … 6 7 8 9 10'],
    [1, 8, 2, true, '1 2 3 4 5 6 7 8'],
  ])('page %i of %i, %i siblings, with edges: %s', (page, count, siblings, edges, expected) => {
    expect(show(page, count, siblings, edges)).toBe(expected);
  });

  it.each([
    [1, 2, 1, '1 2'],
    [1, 10, 1, '1 2 3'],
    [5, 10, 1, '4 5 6'],
    [10, 10, 1, '8 9 10'],
    [5, 10, 2, '3 4 5 6 7'],
  ])('page %i of %i, %i siblings, no edges: %s', (page, count, siblings, expected) => {
    expect(show(page, count, siblings, false)).toBe(expected);
  });
});
