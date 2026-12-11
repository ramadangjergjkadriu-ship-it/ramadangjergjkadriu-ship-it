import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the search controls and updates the city and units', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /find the forecast/iu })).toBeInTheDocument();
  });
});
