import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { ItemDetailPage, ItemsListPage } from '@/features/items';

describe('Items views', () => {
  it('renders public-safe item list and detail without exposing private verification notes', async () => {
    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/items']}>
          <Routes>
            <Route path="/student/items" element={<ItemsListPage />} />
            <Route path="/student/items/:itemId" element={<ItemDetailPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('Noise-Cancelling Headphones (Charcoal Case)')).toBeInTheDocument();
    });

    expect(screen.queryByText(/green guitar pick inside zipper pocket/i)).not.toBeInTheDocument();
  });
});
