import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { ComponentsPreviewPage } from '@/features/dev-preview';

describe('ComponentsPreviewPage', () => {
  it('loads MSW health data and switches locale to Hindi', async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <ComponentsPreviewPage />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('OK')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }));
    expect(screen.getByRole('heading', { name: /फिंडोरा डिज़ाइन सिस्टम/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { name: /Findora Design System/ })).toBeInTheDocument();
  });
});
