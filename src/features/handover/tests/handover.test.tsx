import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { demoDb } from '@/mocks/db';
import { fetchRecoveryHistory } from '@/features/claims';
import { HandoverPage } from '../components/HandoverPage';

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue('data:image/png;base64,DEMO_QR'),
  },
}));

vi.mock('html5-qrcode', () => ({
  Html5Qrcode: class {
    isScanning = false;
    start = vi.fn().mockRejectedValue(new Error('Camera permission denied'));
    stop = vi.fn().mockResolvedValue(undefined);
    clear = vi.fn();
  },
}));

describe('HandoverPage', () => {
  it('shows QR code and manual code for claimant', async () => {
    demoDb.currentUserId = 'usr-student-1';

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/handover/hnd-501']}>
          <Routes>
            <Route path="/student/handover/:handoverId" element={<HandoverPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('FND-QR-501-SIG9A2')).toBeInTheDocument();
    });
    expect(await screen.findByAltText('Handover QR hnd-501')).toBeInTheDocument();
  });

  it('handles camera denied, expired QR, wrong OTP, and updates recovery history only on server confirm', async () => {
    const user = userEvent.setup();
    demoDb.currentUserId = 'usr-student-2'; // Holder

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/handover/hnd-501']}>
          <Routes>
            <Route path="/student/handover/:handoverId" element={<HandoverPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Start camera scanner/i })).toBeInTheDocument();
    });

    // Camera denied -> graceful fallback message
    await user.click(screen.getByRole('button', { name: /Start camera scanner/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Camera access was denied/i);
    });

    // Manual fallback QR verify
    await user.type(
      screen.getByLabelText(/Manual verification code fallback/i),
      'FND-QR-501-SIG9A2',
    );
    await user.click(screen.getByRole('button', { name: /Verify QR code/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/6-digit handover OTP/i)).toBeInTheDocument();
    });

    // Before OTP confirmation, recovery history is still empty
    const beforeHistory = await fetchRecoveryHistory();
    expect(beforeHistory.recoveries).toHaveLength(0);

    // Wrong OTP decrements remaining attempts
    await user.type(screen.getByLabelText(/6-digit handover OTP/i), '111111');
    await user.click(screen.getByRole('button', { name: /Confirm handover/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /Incorrect OTP\. 2 attempt\(s\) remaining/i,
      );
    });

    // Correct OTP completes handover and updates recovery history
    const otpInput = screen.getByLabelText(/6-digit handover OTP/i);
    await user.clear(otpInput);
    await user.type(otpInput, '482913');
    await user.click(screen.getByRole('button', { name: /Confirm handover/i }));

    await waitFor(() => {
      expect(screen.getByText('Handover confirmed')).toBeInTheDocument();
    });

    demoDb.currentUserId = 'usr-student-1';
    const afterHistory = await fetchRecoveryHistory();
    expect(afterHistory.recoveries).toHaveLength(1);
    expect(afterHistory.recoveries[0]?.handoverId).toBe('hnd-501');
  }, 15_000);

  it('rejects expired QR token cleanly', async () => {
    const user = userEvent.setup();
    demoDb.currentUserId = 'usr-student-2';
    const hnd = demoDb.handovers.get('hnd-501');
    if (hnd) {
      hnd.qrExpiresAt = new Date(Date.now() - 60_000).toISOString();
    }

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/handover/hnd-501']}>
          <Routes>
            <Route path="/student/handover/:handoverId" element={<HandoverPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Manual verification code fallback/i)).toBeInTheDocument();
    });

    await user.type(
      screen.getByLabelText(/Manual verification code fallback/i),
      'FND-QR-501-SIG9A2',
    );
    await user.click(screen.getByRole('button', { name: /Verify QR code/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/QR token has expired/i);
    });
  });
});
