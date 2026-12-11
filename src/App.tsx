import { useState, useEffect, type FormEvent, useReducer } from 'react';
import {
  savedLocationsReducer,
  initialLocationsState,
  isSavedLocationArray,
} from './App.functions';
import { type Units, type SearchPanelProps, type SavedLocation } from './App.types';
import { useLocalStorage } from './App.hooks';
import LocalStorageErrorPage from './components/LocalStorageErrorPage';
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

function WeatherResult() {
  return (
    <section className="results-panel" aria-labelledby="current-weather">
      <h2 id="current-weather">Current weather</h2>
      <article className="weather-card">
        <figure>
          <div className="weather-placeholder" aria-hidden="true">
            <span>Weather</span>
          </div>
          <figcaption>Search for a city to see the current weather.</figcaption>
        </figure>
      </article>
    </section>
  );
}

function SavedLocations() {
  return (
    <aside className="saved-panel" aria-labelledby="saved-locations">
      <h2 id="saved-locations">Saved locations</h2>
      <p>No saved locations yet.</p>
    </aside>
  );
}
/*
You renamed the hook’s error to lsStorageError, but the component still uses a separate storageError state. That leaves two competing error sources. Use the hook’s error for storage read/write failures; only keep separate validation-error state if the hook returns unvalidated data and the component validates it.
*/
export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const [storedLocations, setStoredLocations, lsStorageError, retry, status] = useLocalStorage<
    SavedLocation[]
  >('weather-dashboard:saved-locations', [], isSavedLocationArray);
  const [locationsState, dispatch] = useReducer(savedLocationsReducer, initialLocationsState);
  let hydrationComplete = false;
  if (status === 'ready' && locationsState.firstHydration) {
    hydrationComplete = true;
  } else {
    hydrationComplete = false;
  }
  useEffect(() => {
    if (hydrationComplete) {
      setStoredLocations(locationsState.locations);
    }
  }, [locationsState, hydrationComplete, setStoredLocations]);

  useEffect(() => {
    if (lsStorageError || status === 'error') {
      return;
    }
    if (locationsState.firstHydration) return;
    if (status === 'loading') return;

    if (storedLocations) {
      const parsedLocations = storedLocations;
      const isValid = isSavedLocationArray(parsedLocations);
      if (isValid && storedLocations.length > 0) {
        dispatch({ type: 'hydrate', locations: parsedLocations });
      } else if (isValid && storedLocations.length === 0) {
        dispatch({ type: 'hydrate-empty' });
      }
    }
  }, [storedLocations, status, lsStorageError, locationsState.firstHydration]);

  if (lsStorageError) {
    return <LocalStorageErrorPage retry={retry} lsStorageError={lsStorageError} />;
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Weather dashboard</p>
        <h1>Find the forecast</h1>
      </header>

      <main>
        <SearchPanel city={city} units={units} onCityChange={setCity} onUnitsChange={setUnits} />
        <WeatherResult />
        <SavedLocations />
      </main>
    </div>
  );
}
