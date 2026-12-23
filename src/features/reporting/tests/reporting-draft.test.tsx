import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { demoDb } from '@/mocks/db';
import { ReportWizardPage } from '../components/ReportWizardPage';
import { useReportDraftStore } from '../stores/draft-store';

describe('ReportWizardPage draft restoration', () => {
  it('restores saved title, description, and location fields across remounts', async () => {
    const user = userEvent.setup();
    demoDb.currentUserId = 'usr-student-1';
    useReportDraftStore.getState().clearDraft('lost');

    const { unmount } = render(
      <AppProviders>
        <MemoryRouter>
          <ReportWizardPage type="lost" />
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Item title/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Item title/i), 'Draft Preserved Umbrella');
    await user.type(
      screen.getByLabelText(/Public description/i),
      'Navy folding umbrella left near central circulation desk.',
    );

    unmount();

    render(
      <AppProviders>
        <MemoryRouter>
          <ReportWizardPage type="lost" />
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Item title/i)).toHaveValue('Draft Preserved Umbrella');
    });
    expect(screen.getByLabelText(/Public description/i)).toHaveValue(
      'Navy folding umbrella left near central circulation desk.',
    );
  }, 15_000);
});
