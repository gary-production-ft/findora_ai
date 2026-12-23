import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { demoDb } from '@/mocks/db';
import { MatchDetailPage } from '../components/MatchDetailPage';
import { MatchesListPage } from '../components/MatchesListPage';

describe('Matches views', () => {
  it('renders ranked match cards with server signals and non-probabilistic disclaimer', async () => {
    demoDb.currentUserId = 'usr-student-1';

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/matches']}>
          <Routes>
            <Route path="/student/matches" element={<MatchesListPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('Noise-Cancelling Headphones (Charcoal Case)')).toBeInTheDocument();
    });

    expect(screen.getByText(/Ranking score: 86\/100/i)).toBeInTheDocument();
    expect(screen.getByText(/never probability of ownership/i)).toBeInTheDocument();
    expect(screen.getByText('84%')).toBeInTheDocument();
    expect(screen.getByText('89%')).toBeInTheDocument();
    expect(screen.getByText('95%')).toBeInTheDocument();
  });

  it('renders side-by-side detail with server explanation while redacting finder private detail', async () => {
    demoDb.currentUserId = 'usr-student-1';

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/matches/match-301']}>
          <Routes>
            <Route path="/student/matches/:matchId" element={<MatchDetailPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('Match Comparison & Signals')).toBeInTheDocument();
    });

    expect(screen.getByText(/15 m zone distance/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Visual silhouette and charcoal carry-case shape align closely/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/green guitar pick inside zipper pocket/i)).not.toBeInTheDocument();
  });
});
