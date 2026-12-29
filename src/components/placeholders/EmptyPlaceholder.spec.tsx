import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyPlaceholder } from './EmptyPlaceholder';

describe('EmptyPlaceholder', () => {
  it('shows the default text', () => {
    render(<EmptyPlaceholder />);

    expect(screen.getByText('No Data Found')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows the given title and description', () => {
    render(<EmptyPlaceholder title="No users" description="Invite someone." />);

    expect(screen.getByText('No users')).toBeInTheDocument();
    expect(screen.getByText('Invite someone.')).toBeInTheDocument();
  });

  it('shows the image when one is given', () => {
    render(<EmptyPlaceholder image="/empty.svg" imageAlt="Nothing here" />);

    expect(screen.getByRole('img', { name: 'Nothing here' })).toHaveAttribute('src', '/empty.svg');
  });

  it('renders the action and replaces the text with children', () => {
    render(<EmptyPlaceholder action="Add one">Custom body</EmptyPlaceholder>);

    expect(screen.getByText(/Add one/)).toBeInTheDocument();
    expect(screen.getByText(/Custom body/)).toBeInTheDocument();
    expect(screen.queryByText('No Data Found')).not.toBeInTheDocument();
  });
});
