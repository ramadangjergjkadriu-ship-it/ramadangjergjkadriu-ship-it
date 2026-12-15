import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AppShell from './AppShell';

describe('AppShell', () => {
  it('renders the dashboard heading', () => {
    render(
      <AppShell
        city=""
        units="metric"
        setSearchRequest={vi.fn()}
        savedLocations={[]}
        onCityChange={vi.fn()}
        saveToSavedLocations={vi.fn()}
        refetchLocation={vi.fn()}
        removeSavedLocation={vi.fn()}
        onUnitsChange={vi.fn()}
        weatherSearchLoading={false}
        weatherSearchError={null}
        weatherdata={null}
        performRefetch={vi.fn(async () => {})}
        activeRequestIds={{}}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Find the forecast' })).toBeInTheDocument();
  });
});
