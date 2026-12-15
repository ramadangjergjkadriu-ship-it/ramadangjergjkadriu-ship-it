import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundaryDemo from './ErrorBoundary';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundaryDemo', () => {
  it('shows a logged fallback for a child render error and recovers on retry', async () => {
    const user = userEvent.setup();
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<ErrorBoundaryDemo />);

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(errorLog).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
