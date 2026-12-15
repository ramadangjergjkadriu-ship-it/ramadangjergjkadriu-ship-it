import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SearchPanel, { type SearchPanelProps } from './SearchPanel';

const mockOnCityChange = vi.fn<SearchPanelProps['onCityChange']>();
const mockOnUnitsChange = vi.fn<SearchPanelProps['onUnitsChange']>();
const mockOnSubmit = vi.fn<SearchPanelProps['onSubmit']>((event) => event.preventDefault());

function renderSearchPanel() {
  render(
    <SearchPanel
      city="New York"
      units="imperial"
      onCityChange={mockOnCityChange}
      onUnitsChange={mockOnUnitsChange}
      onSubmit={mockOnSubmit}
    />,
  );
}

describe('SearchPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the city input, units selector, and Search button', () => {
    renderSearchPanel();

    expect(screen.getByLabelText('City')).toBeInTheDocument();
    expect(screen.getByLabelText('Units')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('calls onCityChange when the city input changes', () => {
    renderSearchPanel();

    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: 'Paris' },
    });

    expect(mockOnCityChange).toHaveBeenCalledTimes(1);
  });

  it('calls onUnitsChange when the selected units change', () => {
    renderSearchPanel();

    fireEvent.change(screen.getByLabelText('Units'), {
      target: { value: 'metric' },
    });

    expect(mockOnUnitsChange).toHaveBeenCalledTimes(1);
  });

  it('calls onSubmit when the Search button is clicked', () => {
    renderSearchPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });
});
