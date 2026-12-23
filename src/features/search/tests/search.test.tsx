import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { server } from '@/mocks/server';
import { SmartSearchPage } from '../components/SmartSearchPage';

function LocationProbe() {
  const loc = useLocation();
  return <div data-testid="url-search">{loc.search}</div>;
}

describe('SmartSearchPage', () => {
  it('restores filters from URL and updates URL when clicking suggestions', async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/search?type=found']}>
          <Routes>
            <Route
              path="/student/search"
              element={
                <>
                  <LocationProbe />
                  <SmartSearchPage />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('TI-84 Graphing Calculator')).toBeInTheDocument();
    });
    expect(screen.queryByText('Brass Keyring with Bike Lock Key')).not.toBeInTheDocument();

    const suggestionBtn = await screen.findByRole('button', {
      name: 'wireless headphones library',
    });
    await user.click(suggestionBtn);

    await waitFor(() => {
      expect(screen.getByTestId('url-search').textContent).toContain(
        'q=wireless+headphones+library',
      );
    });
  });

  it('aborts stale search requests when query changes rapidly', async () => {
    const user = userEvent.setup();
    const abortedQueries: string[] = [];
    let alphaStarted = false;

    server.use(
      http.get('/api/search', async ({ request }) => {
        const q = new URL(request.url).searchParams.get('q') ?? '';
        if (q === 'alpha') {
          alphaStarted = true;
          await new Promise<void>((resolve) => {
            const onAbort = () => {
              abortedQueries.push(q);
              resolve();
            };
            if (request.signal.aborted) {
              onAbort();
              return;
            }
            request.signal.addEventListener('abort', onAbort, { once: true });
            setTimeout(resolve, 2000);
          });
        }
        return HttpResponse.json({
          items: [],
          total: 0,
          page: 1,
          pageSize: 12,
        });
      }),
    );

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student/search?q=alpha']}>
          <Routes>
            <Route path="/student/search" element={<SmartSearchPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(alphaStarted).toBe(true);
    });

    const input = screen.getByLabelText(/Describe what you are looking for/i);
    await user.clear(input);
    await user.type(input, 'beta');

    await waitFor(() => {
      expect(abortedQueries).toContain('alpha');
    });
  });
});
