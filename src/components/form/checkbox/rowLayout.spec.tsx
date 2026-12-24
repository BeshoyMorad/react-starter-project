import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BaseCheckbox } from './BaseCheckbox';
import { BaseSwitch } from '../switch/BaseSwitch';

// `inline-flex` sat on the text baseline, so the box jumped when it toggled. The row stays `flex`.
describe.each([
  ['BaseCheckbox', BaseCheckbox],
  ['BaseSwitch', BaseSwitch],
])('%s row', (_name, Component) => {
  it('is a block-level flex row, never inline-flex', () => {
    const { container } = render(
      <Component testId="row" label="Label" value={false} onValueChange={vi.fn()} />
    );
    const row = container.firstElementChild!;
    expect(row.classList.contains('flex')).toBe(true);
    expect(row.classList.contains('inline-flex')).toBe(false);
  });
});
