import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FeatureTour } from '@/components/landing/FeatureTour';

describe('FeatureTour', () => {
  it('renders the how-it-works steps', () => {
    render(<FeatureTour />);
    expect(screen.getByRole('heading', { name: /how it works/i })).toBeInTheDocument();
    expect(screen.getByText(/browse/i)).toBeInTheDocument();
    expect(screen.getByText(/pick a 2-hour slot/i)).toBeInTheDocument();
    expect(screen.getByText(/pay securely/i)).toBeInTheDocument();
  });

  it('renders the feature highlights section', () => {
    render(<FeatureTour />);
    expect(screen.getByTestId('feature-tour')).toBeInTheDocument();
    expect(screen.getByText(/trusted professionals/i)).toBeInTheDocument();
    expect(screen.getByText(/transparent pricing/i)).toBeInTheDocument();
  });
});
