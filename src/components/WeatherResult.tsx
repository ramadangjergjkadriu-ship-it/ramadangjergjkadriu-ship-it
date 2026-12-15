import { type SavedLocation, type AddLocationPayload } from '../App.types';

export interface WeatherResultProps {
  /* add temperature in fahrenheit */
  result: SavedLocation | null;
  saveToSavedLocations: (location: AddLocationPayload) => void | undefined;
}

function WeatherResult(props: WeatherResultProps) {
  const { result } = props;
  if (!result) {
    return null;
  }
  const name = result?.name;
  const latitude = result?.latitude;
  const longitude = result?.longitude;
  const units = result?.units;
  const weather = result?.weather;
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
      >
        Save to Saved Locations
      </button>
    </section>
  );
}
export default WeatherResult;
