import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { AiProcessingStep } from '@/features/matches';
import { demoDb } from '@/mocks/db';
import { server } from '@/mocks/server';
import { ReportWizardPage } from '../components/ReportWizardPage';
import { useReportDraftStore } from '../stores/draft-store';

describe('ReportWizardPage with AI processing step', () => {
  it('preserves the submitted report even when AI matching fails or is unavailable', async () => {
    const user = userEvent.setup();
    demoDb.currentUserId = 'usr-student-1';
    useReportDraftStore.getState().clearDraft('lost');

    server.use(
      http.post('/api/reports/:id/ai-jobs', () => {
        return HttpResponse.json(
          { code: 'AI_UNAVAILABLE', message: 'AI matching worker is offline.' },
          { status: 503 },
        );
      }),
    );

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/report/lost']}>
          <Routes>
            <Route
              path="/student/report/lost"
              element={
                <ReportWizardPage
                  type="lost"
                  extraPostSubmitSteps={[{ id: 'ai-processing', label: 'AI Matching' }]}
                  renderPostSubmitStep={(item) => (
                    <AiProcessingStep reportId={item.id} referenceCode={item.referenceCode} />
                  )}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Item title/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Item title/i), 'Red Hydroflask');
    await user.type(
      screen.getByLabelText(/Public description/i),
      'Matte red water bottle with campus sticker near bottom.',
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: /Submit report/i }));

    await waitFor(() => {
      expect(screen.getByText(/is safely saved\./i)).toBeInTheDocument();
    });

    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('AI matching worker is offline.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Retry AI matching/i })).toBeInTheDocument();
    expect(demoDb.items.some((i) => i.title === 'Red Hydroflask')).toBe(true);
  }, 15_000);

  it('transitions AI job through queued/processing to done', async () => {
    demoDb.currentUserId = 'usr-student-1';

    render(
      <AppProviders>
        <MemoryRouter>
          <AiProcessingStep reportId="item-lost-101" referenceCode="FND-L-101" />
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(
      () => {
        expect(screen.getByText('Done')).toBeInTheDocument();
      },
      { timeout: 4000 },
    );

    expect(screen.getByRole('link', { name: /View ranked matches/i })).toBeInTheDocument();
  });
});
