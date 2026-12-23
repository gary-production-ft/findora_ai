import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { LandingPage } from '@/features/public-site';

describe('Public site LandingPage', () => {
  it('renders hero copy and static radar fallback when reduced motion is preferred', async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    render(
      <AppProviders>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', { name: 'Lost something? Let intelligence find it.' }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Static accessible campus radar view')).toBeInTheDocument();
    });
  });
});
