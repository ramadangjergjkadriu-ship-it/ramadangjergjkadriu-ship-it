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

export default WeatherResult;
