import SearchPanel from './SearchPanel';
import WeatherResult from './WeatherResult';
import SavedLocations from './SavedLocations';
import { useEffect } from 'react';
export default function AppShell(props: {
  city: string;
  units: 'metric' | 'imperial';
  setCity: (city: string) => void;
  setUnits: (units: 'metric' | 'imperial') => void;
  setSearchRequest: (request: { id: string; city: string; units: 'metric' | 'imperial' }) => void;
  savedLocations: SavedLocation[];
  saveToSavedLocations: (location: SavedLocation) => void;
  refetchLocation: (locationId: string) => void;
  removeSavedLocation: (locationId: string) => void;
  weatherdata: {
    name: string;
    latitude: number;
    longitude: number;
    units: 'metric' | 'imperial';
    weather: {
      tempC?: number;
      temperature?: number;
    };
  };
}) {
  const { setSearchRequest } = props;
  useEffect(() => {
    if (!props.city) return;
    if (!props.units) return;
    const requestId = crypto.randomUUID();
    setSearchRequest({
      id: requestId,
      city: props.city,
      units: props.units,
    });
  }, [props.city, props.units, setSearchRequest]);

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
          onCityChange={props.onCityChange}
          onUnitsChange={props.onUnitsChange}
          onSubmit={(e) => {
            e.preventDefault();
            const requestId = crypto.randomUUID();
            props.setSearchRequest({
              id: requestId,
              city: props.city,
              units: props.units,
            });
          }}
        />
        <WeatherResult
          saveToSavedLocations={props.saveToSavedLocations}
          result={props.weatherdata}
        />
        <SavedLocations
          refetchLocation={props.refetchLocation}
          removeLocation={props.removeSavedLocation}
          savedLocations={props.savedLocations}
        />
      </main>
    </div>
  );
}
