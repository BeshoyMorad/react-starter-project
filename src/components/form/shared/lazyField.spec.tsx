import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { lazyField } from './lazyField';

describe('lazyField', () => {
  it('shows the skeleton until the field code has loaded, then the field with its props', async () => {
    let finish!: () => void;
    const loaded = new Promise<void>((resolve) => (finish = resolve));
    const Field = lazyField(
      async () => {
        await loaded;
        return ({ label }: { label: string }) => <p>{label}</p>;
      },
      () => <span>loading</span>
    );

    render(<Field label="Ready" />);
    expect(screen.getByText('loading')).toBeInTheDocument();

    finish();

    expect(await screen.findByText('Ready')).toBeInTheDocument();
    expect(screen.queryByText('loading')).not.toBeInTheDocument();
  });
});
