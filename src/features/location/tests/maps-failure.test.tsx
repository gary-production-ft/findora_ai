import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { DEMO_CAMPUSES } from '@/mocks/db';

vi.mock('@googlemaps/js-api-loader', () => ({
  setOptions: vi.fn(),
  importLibrary: vi.fn().mockRejectedValue(new Error('Maps script blocked')),
}));

import { LocationPicker } from '../components/LocationPicker';

describe('LocationPicker when Google Maps fails to load', () => {
  it('shows fallback error notice and keeps keyboard coordinate inputs active', async () => {
    render(
      <AppProviders>
        <LocationPicker
          campuses={DEMO_CAMPUSES}
          campusId="campus-north"
          buildingId="bldg-cs"
          floorId="fl-cs-1"
          roomId="rm-cs-101"
          mapsApiKey="demo-test-key"
          onHierarchyChange={vi.fn()}
          onOutdoorPinChange={vi.fn()}
          onLocationPhotoChange={vi.fn()}
          uploadPhoto={vi.fn()}
        />
      </AppProviders>,
    );

    await waitFor(
      () => {
        expect(screen.getByText(/Google Maps failed to load/i)).toBeInTheDocument();
      },
      { timeout: 4000 },
    );

    expect(screen.getByLabelText(/Latitude/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Longitude/i)).toBeInTheDocument();
  });
});
