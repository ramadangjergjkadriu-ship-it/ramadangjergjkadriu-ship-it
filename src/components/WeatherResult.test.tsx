import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import WeatherResult, { type WeatherResultProps } from './WeatherResult';

const saveToSavedLocations = vi.fn<WeatherResultProps['saveToSavedLocations']>();

describe('WeatherResult', () => {
  it('renders the loading state', () => {
    render(
      <WeatherResult
        loading={true}
        error={null}
        result={null}
        saveToSavedLocations={saveToSavedLocations}
      />,
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders the error message', () => {
    render(
      <WeatherResult
        loading={false}
        error="Test error"
        result={null}
        saveToSavedLocations={saveToSavedLocations}
      />,
    );

    expect(screen.getByText('Error: Test error')).toBeInTheDocument();
  });
});
