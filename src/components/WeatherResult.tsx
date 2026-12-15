import { type SavedLocation, type AddLocationPayload } from '../App.types';

export interface WeatherResultProps {
  result: SavedLocation | null;
  saveToSavedLocations: (location: AddLocationPayload) => void | undefined;
  loading: boolean;
  error: string | null;
}

function WeatherResult(props: WeatherResultProps) {
  const { result, loading, error } = props;
  if (loading) {
    return (
      <section className="results-panel" aria-labelledby="current-weather">
        <h2 id="current-weather">Current weather</h2>
        <h1>Loading...</h1>
      </section>
    );
  }
  if (error && error.length > 0) {
    return (
      <section className="results-panel" aria-labelledby="current-weather">
        <h2 id="current-weather">Current weather</h2>
        <h1>Error: {error}</h1>
      </section>
    );
  }

  if (!result) {
    return null;
  }
  const name = result ? result.name : '';
  const latitude = result ? result.latitude : 0;
  const longitude = result ? result.longitude : 0;
  const units = result ? result.units : '';
  const weather = result ? result.weather : null;
  if (!name || !latitude || !longitude || !units || !weather) {
    return null;
  }
  return (
    <section className="results-panel" aria-labelledby="current-weather">
      <h2 id="current-weather">Current weather</h2>
      <article className="weather-card">
        <figure>
          <div className="weather-placeholder" aria-hidden="true">
            <span>
              Weather is{' '}
              {units === 'metric' && weather.tempC !== undefined
                ? `${weather.tempC}°C`
                : `${weather.temperature}fahrenheit`}
            </span>
          </div>
          <figcaption>
            {name} - {latitude}, {longitude} - {units}
          </figcaption>
        </figure>
      </article>
      <button
        onClick={() =>
          props.saveToSavedLocations({
            id: crypto.randomUUID(),
            name,
            latitude,
            longitude,
            units,
            weather,
          })
        }
        className="save-button"
      >
        Save to Saved Locations
      </button>
    </section>
  );
}
export default WeatherResult;
