import SearchPanel from './SearchPanel';
import WeatherResult from './WeatherResult';
import SavedLocations from './SavedLocations';

export default function AppShell(props) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Weather dashboard</p>
        <h1>Find the forecast</h1>
      </header>

      <main>
        <SearchPanel
          city={props.city}
          units={props.units}
          onCityChange={props.setCity}
          onUnitsChange={props.setUnits}
        />
        <WeatherResult />
        <SavedLocations />
      </main>
    </div>
  );
}
