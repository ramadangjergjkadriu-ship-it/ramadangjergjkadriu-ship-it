import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('updates the city and units when the form controls change', () => {
    render(<App />);

    const cityInput = screen.getByRole('searchbox', { name: 'City' });
    const unitsSelect = screen.getByRole('combobox', { name: 'Units' });

    fireEvent.change(cityInput, { target: { value: 'New York' } });
    fireEvent.change(unitsSelect, { target: { value: 'imperial' } });

    expect(cityInput).toHaveValue('New York');
    expect(unitsSelect).toHaveValue('imperial');
  });
});
