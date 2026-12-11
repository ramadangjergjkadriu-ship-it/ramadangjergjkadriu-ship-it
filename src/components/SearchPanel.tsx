import { type SearchPanelProps } from './SearchPanel.types';

import { type FormEvent } from 'react';

function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}
function SearchPanel({ city, units, onCityChange, onUnitsChange }: SearchPanelProps) {
  return (
    <section className="search-panel" aria-labelledby="search-heading">
      <h2 id="search-heading">Search for a city</h2>
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="field-group">
          <label htmlFor="city">City</label>
          <input
            id="city"
            name="city"
            type="search"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            placeholder="Enter a city"
            autoComplete="address-level2"
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="units">Units</label>
          <select
            id="units"
            name="units"
            value={units}
            onChange={(event) => {
              const nextUnits = event.target.value;
              if (nextUnits === 'metric' || nextUnits === 'imperial') {
                onUnitsChange(nextUnits);
              }
            }}
          >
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
