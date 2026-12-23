import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { demoDb } from '@/mocks/db';
import { fetchItemById } from '../api/items-api';
import { ItemDetailPage } from '../components/ItemDetailPage';

describe('Item location privacy', () => {
  it('omits precise coordinates and floor/room from MSW payload for unauthorized viewers', async () => {
    demoDb.currentUserId = 'usr-student-1';

    const response = await fetchItemById('item-found-201');
    expect(response.item.canViewPreciseLocation).toBe(false);
    expect(response.item.outdoorPin).toBeUndefined();
    expect(response.item.roomName).toBeUndefined();
    expect(response.item.floorName).toBeUndefined();
    expect(response.item.locationPhotoUrl).toBeUndefined();

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/items/item-found-201']}>
          <Routes>
            <Route path="/student/items/:itemId" element={<ItemDetailPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Precise coordinates and floor\/room details are hidden/i),
      ).toBeInTheDocument();
    });
    expect(screen.queryByText(/18\.52055/)).not.toBeInTheDocument();
  });

  it('returns precise coordinates and location photo for authorized moderators', async () => {
    demoDb.currentUserId = 'usr-mod-1';

    const response = await fetchItemById('item-found-201');
    expect(response.item.canViewPreciseLocation).toBe(true);
    expect(response.item.outdoorPin?.lat).toBe(18.52055);
    expect(response.item.roomName).toBe('Periodicals Wing');

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/items/item-found-201']}>
          <Routes>
            <Route path="/student/items/:itemId" element={<ItemDetailPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Outdoor pin: 18\.52055, 73\.85685/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Floor 2 · Periodicals Wing/)).toBeInTheDocument();
  });
});
