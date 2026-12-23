import * as React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { DEMO_CAMPUSES } from '@/mocks/db';
import { LocationPicker } from '../components/LocationPicker';

function ControlledLocationHarness({
  uploadPhoto = vi.fn().mockResolvedValue({ url: 'https://demo.local/loc.png' }),
}: {
  uploadPhoto?: (file: File) => Promise<{ url: string }>;
}) {
  const [hierarchy, setHierarchy] = React.useState({
    campusId: 'campus-north',
    buildingId: 'bldg-cs',
    floorId: 'fl-cs-1',
    roomId: 'rm-cs-101',
  });
  const [pin, setPin] = React.useState<
    | {
        lat: number;
        lng: number;
        accuracyMeters?: number;
        source: 'gps' | 'manual_pin' | 'text_entry';
      }
    | undefined
  >(undefined);
  const [photoUrl, setPhotoUrl] = React.useState<string | undefined>(undefined);

  return (
    <div>
      <div data-testid="hierarchy-state">{JSON.stringify(hierarchy)}</div>
      <div data-testid="pin-state">{JSON.stringify(pin ?? null)}</div>
      <LocationPicker
        campuses={DEMO_CAMPUSES}
        campusId={hierarchy.campusId}
        buildingId={hierarchy.buildingId}
        floorId={hierarchy.floorId}
        roomId={hierarchy.roomId}
        outdoorPin={pin}
        locationPhotoUrl={photoUrl}
        isFoundReport
        onHierarchyChange={setHierarchy}
        onOutdoorPinChange={setPin}
        onLocationPhotoChange={setPhotoUrl}
        uploadPhoto={uploadPhoto}
      />
    </div>
  );
}

describe('LocationPicker', () => {
  it('clears child building, floor, and room when parent campus changes', async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <ControlledLocationHarness />
      </AppProviders>,
    );

    const campusSelect = screen.getByRole('combobox', { name: /Campus/i });
    await user.click(campusSelect);
    await user.click(screen.getByRole('option', { name: 'Central Library Complex' }));

    expect(screen.getByTestId('hierarchy-state').textContent).toBe(
      JSON.stringify({
        campusId: 'campus-central',
        buildingId: '',
        floorId: '',
        roomId: '',
      }),
    );
  });

  it('handles denied GPS gracefully without background tracking and allows keyboard/text entry', async () => {
    const user = userEvent.setup();
    const watchSpy = vi.fn();
    const getCurrentSpy = vi.fn((_success: PositionCallback, error?: PositionErrorCallback) => {
      error?.({
        code: 1,
        PERMISSION_DENIED: 1,
        POSITION_UNAVAILABLE: 2,
        TIMEOUT: 3,
        message: 'User denied geolocation',
      });
    });

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: getCurrentSpy,
        watchPosition: watchSpy,
      },
    });

    render(
      <AppProviders>
        <ControlledLocationHarness />
      </AppProviders>,
    );

    await user.click(screen.getByRole('button', { name: /Use current location/i }));

    expect(getCurrentSpy).toHaveBeenCalledTimes(1);
    expect(watchSpy).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/Location permission was denied/i);

    // Keyboard nudge alternative still works
    await user.click(screen.getByRole('button', { name: /Nudge pin north/i }));
    expect(screen.getByTestId('pin-state').textContent).toContain('"source":"text_entry"');
  });

  it('shows Maps unavailable fallback when API key is missing and supports photo upload retry', async () => {
    const user = userEvent.setup();
    const uploadMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network hiccup'))
      .mockResolvedValueOnce({ url: 'https://demo.local/loc.png' });

    const { container } = render(
      <AppProviders>
        <ControlledLocationHarness uploadPhoto={uploadMock} />
      </AppProviders>,
    );

    expect(screen.getByText(/Interactive Google Maps is disabled/i)).toBeInTheDocument();

    const fileInput = container.querySelector('#location-photo-upload') as HTMLInputElement;
    const validFile = new File(['photo-bytes'], 'bench.png', { type: 'image/png' });
    await user.upload(fileInput, validFile);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Retry upload/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Retry upload/i }));

    await waitFor(() => {
      expect(screen.getByText('Uploaded')).toBeInTheDocument();
    });
  });
});
