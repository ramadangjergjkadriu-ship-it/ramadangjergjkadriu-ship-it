import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('App', () => {
  it('renders the search controls and updates the city and units', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: /find the forecast/iu })).toBeInTheDocument();

    const cityInput = screen.getByRole('searchbox', { name: /city/iu });
    await user.type(cityInput, 'London');
    expect(cityInput).toHaveValue('London');

    const unitsSelect = screen.getByRole('combobox', { name: /units/iu });
    await user.selectOptions(unitsSelect, 'imperial');
    expect(unitsSelect).toHaveValue('imperial');
  });
});
