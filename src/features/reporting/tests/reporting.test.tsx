import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { demoDb } from '@/mocks/db';
import { ReportWizardPage } from '../components/ReportWizardPage';
import { useReportDraftStore } from '../stores/draft-store';

describe('ReportWizardPage', () => {
  it('requires a private identifying detail on found reports and submits safely', async () => {
    const user = userEvent.setup();
    demoDb.currentUserId = 'usr-student-1';
    useReportDraftStore.getState().clearDraft('found');

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/report/found']}>
          <Routes>
            <Route path="/student/report/found" element={<ReportWizardPage type="found" />} />
            <Route path="/student/reports" element={<div>Reports History Page</div>} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Item title/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Item title/i), 'Silver Fountain Pen');
    await user.type(
      screen.getByLabelText(/Public description/i),
      'Metallic silver fountain pen left near lecture hall podium.',
    );

    // Try advancing without privateDetail
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/private identifying detail/i);

    // Fill private detail and advance through steps
    await user.type(
      screen.getByLabelText(/Private identifying detail/i),
      'Blue ink cartridge inside barrel',
    );
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await waitFor(() => {
      expect(screen.getByText('Campus')).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Date & time observed/i)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await user.click(screen.getByRole('button', { name: 'Submit report' }));
    await waitFor(() => {
      expect(screen.getByText('Reports History Page')).toBeInTheDocument();
    });

    const created = demoDb.items.find((item) => item.title === 'Silver Fountain Pen');
    expect(created).toBeDefined();
    expect(created?.privateDetail).toBe('Blue ink cartridge inside barrel');
  }, 15_000);
});
