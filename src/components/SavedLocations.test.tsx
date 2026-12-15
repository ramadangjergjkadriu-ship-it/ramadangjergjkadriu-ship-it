import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../App.types';
import SavedLocations from './SavedLocations';

const removeLocation = vi.fn<(id: string) => void>();
const refetchLocation = vi.fn<(id: string) => void>();
const performRefetch = vi.fn(async () => {});

const locations: SavedLocation[] = [
  {
    id: 'new-york-id',
    name: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    units: 'imperial',
    status: 'success',
    weather: { tempC: 23.9, code: 0, fetchedAt: 1 },
  },
  {
    id: 'london-id',
    name: 'London',
    latitude: 51.5074,
    longitude: -0.1278,
    units: 'metric',
    status: 'success',
    weather: { tempC: 20, code: 1, fetchedAt: 2 },
  },
];

function renderSavedLocations(savedLocations: SavedLocation[]) {
  render(
    <SavedLocations
      savedLocations={savedLocations}
      activeRequestIds={{}}
      removeLocation={removeLocation}
      refetchLocation={refetchLocation}
      performRefetch={performRefetch}
    />,
  );
}

describe('SavedLocations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows an empty state when there are no saved locations', () => {
    renderSavedLocations([]);

    expect(screen.getByText(/no saved locations/i)).toBeInTheDocument();
  });

  it('renders the saved locations', () => {
    renderSavedLocations(locations);

    expect(screen.getByText('New York')).toBeInTheDocument();
    expect(screen.getByText('London')).toBeInTheDocument();
  });

  it('calls removeLocation with the selected location ID', () => {
    renderSavedLocations(locations);

    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);

    expect(removeLocation).toHaveBeenCalledWith('new-york-id');
  });
});
