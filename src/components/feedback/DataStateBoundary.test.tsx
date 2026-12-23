import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { DataStateBoundary } from '@/components/feedback';

describe('DataStateBoundary', () => {
  it('renders loading state when isLoading is true', () => {
    const { container } = render(
      <DataStateBoundary isLoading>
        <div>Loaded content</div>
      </DataStateBoundary>,
    );

    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.queryByText('Loaded content')).not.toBeInTheDocument();
  });

  it('renders empty state when isEmpty is true', () => {
    render(
      <DataStateBoundary isLoading={false} isEmpty>
        <div>Loaded content</div>
      </DataStateBoundary>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Nothing here yet');
  });

  it('renders error state and triggers retry callback', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <DataStateBoundary isLoading={false} error={new Error('Boom')} onRetry={onRetry}>
        <div>Loaded content</div>
      </DataStateBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders offline state for OFFLINE ApiError', () => {
    render(
      <DataStateBoundary
        isLoading={false}
        error={new ApiError({ status: 0, code: 'OFFLINE', message: 'Offline' })}
      >
        <div>Loaded content</div>
      </DataStateBoundary>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('You are offline');
  });

  it('renders permission denied state for 403 ApiError', () => {
    render(
      <DataStateBoundary
        isLoading={false}
        error={new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Forbidden' })}
      >
        <div>Loaded content</div>
      </DataStateBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Access restricted');
  });

  it('renders children when data is ready', () => {
    render(
      <DataStateBoundary isLoading={false}>
        <div>Loaded content</div>
      </DataStateBoundary>,
    );

    expect(screen.getByText('Loaded content')).toBeInTheDocument();
  });
});
