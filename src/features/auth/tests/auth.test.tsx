import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { demoDb } from '@/mocks/db';
import { LoginPage, ProtectedRoute } from '@/features/auth';

describe('Auth feature', () => {
  it('fills demo credentials and logs in via MSW', async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/student" element={<div>Student Portal Home</div>} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole('button', { name: 'Fill demo credentials' }));
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(screen.getByText('Student Portal Home')).toBeInTheDocument();
    });
  });

  it('redirects unauthenticated users to /login?reason=expired when session is missing', async () => {
    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/student']}>
          <Routes>
            <Route
              path="/student"
              element={
                <ProtectedRoute>
                  <div>Secret Dashboard</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/session expired/i);
    });
  });

  it('shows permission denied when authenticated role is not allowed', async () => {
    demoDb.currentUserId = 'usr-student-1';

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <div>Admin Only</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Access restricted');
    });
  });
});
