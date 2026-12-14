import { type HTMLInputElement, type HTMLSelectElement } from 'react';
export interface SearchPanelProps {
  city: string;
  units: Units;
  onCityChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUnitsChange: (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>,
  ) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

function SearchPanel({ city, units, onCityChange, onUnitsChange, onSubmit }: SearchPanelProps) {
  return (
    <section className="search-panel" aria-labelledby="search-heading">
      <h2 id="search-heading">Search for a city</h2>
      <form className="search-form" onSubmit={onSubmit}>
        <div className="field-group">
          <label htmlFor="city">City</label>
          <input
            id="city"
            name="city"
            type="search"
            value={city}
            onChange={onCityChange}
            placeholder="Enter a city"
            autoComplete="address-level2"
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="units">Units</label>
          <select id="units" name="units" value={units} onChange={onUnitsChange}>
            <option value="metric">Metric</option>
            <option value="imperial">Imperial</option>
          </select>
        </div>

        <button type="submit">Search</button>
      </form>
    </section>
  );
}

export default SearchPanel;
