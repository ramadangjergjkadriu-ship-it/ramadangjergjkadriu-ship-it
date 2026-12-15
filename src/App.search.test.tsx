import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const geocodingResponse = {
  results: [{ latitude: 40.7128, longitude: -74.006, name: 'New York' }],
};

function successfulFetch(input: RequestInfo | URL): Promise<Response> {
  const url = String(input);
  if (url.includes('geocoding-api')) {
    return Promise.resolve(new Response(JSON.stringify(geocodingResponse), { status: 200 }));
  }

  return Promise.resolve(
    new Response(JSON.stringify({ current_weather: { temperature: 18, weathercode: 2 } }), {
      status: 200,
    }),
  );
}

describe('App search flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows loading and then the fetched city weather', async () => {
    const user = userEvent.setup();
    let resolveGeocoding: ((response: Response) => void) | undefined;
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      if (String(input).includes('geocoding-api')) {
        return new Promise<Response>((resolve) => {
          resolveGeocoding = resolve;
        });
      }

      return successfulFetch(input);
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: 'City' }), 'New York');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    await act(async () => {
      resolveGeocoding?.(new Response(JSON.stringify(geocodingResponse), { status: 200 }));
    });
    expect(await screen.findByText('Weather is 18°C')).toBeInTheDocument();
    expect(screen.getByText(/New York - 40\.7128, -74\.006 - metric/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows a readable error when geocoding fails', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({}), { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Unknown city');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Error: Geocoding failed')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
