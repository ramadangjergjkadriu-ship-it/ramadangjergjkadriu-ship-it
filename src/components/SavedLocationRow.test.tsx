import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../App.types';
import { SavedLocationRow } from './SavedLocationRow';

const location: SavedLocation = {
  id: 'new-york-id',
  name: 'New York',
  latitude: 40.7128,
  longitude: -74.006,
  units: 'imperial',
  status: 'success',
  weather: { tempC: 23.9, code: 0, fetchedAt: 1 },
};

const onRefetch = vi.fn<(id: string) => void>();
const removeLocation = vi.fn<(id: string) => void>();
const performRefetch = vi.fn(
  async (_location: SavedLocation, _requestId: string, _isCurrent: () => boolean) => {},
);

function renderRow(
  overrides: {
    error?: string;
    loading?: boolean;
  } = {},
) {
  render(
    <table>
      <tbody>
        <SavedLocationRow
          location={location}
          activeRequestId={undefined}
          onRefetch={onRefetch}
          removeLocation={removeLocation}
          performRefetch={performRefetch}
          error={overrides.error}
          loading={overrides.loading ?? false}
        />
      </tbody>
    </table>,
  );
}

describe('SavedLocationRow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the location name', () => {
    renderRow();

    expect(screen.getByText('New York')).toBeInTheDocument();
  });

  it('renders the error message', () => {
    renderRow({ error: 'Test error' });

    expect(screen.getByText('Error: Test error')).toBeInTheDocument();
  });

  it('renders the loading state', () => {
    renderRow({ loading: true });

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
