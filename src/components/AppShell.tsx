import SearchPanel from './SearchPanel';
import WeatherResult from './WeatherResult';
import SavedLocations from './SavedLocations';
import ErrorBoundaryDemo from './ErrorBoundary';
import { type SavedLocation, type AddLocationPayload } from '../App.types';

export default function AppShell(props: {
  city: string;
  units: 'metric' | 'imperial';
  setSearchRequest: (request: { id: string; city: string; units: 'metric' | 'imperial' }) => void;
  savedLocations: SavedLocation[];
  onCityChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  saveToSavedLocations: (location: AddLocationPayload) => void | undefined;
  refetchLocation: (locationId: string) => void;
  removeSavedLocation: (locationId: string) => void;
  onUnitsChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  weatherSearchLoading: boolean;
  weatherSearchError: string | null;
  weatherdata: SavedLocation | null;
  performRefetch: (
    location: SavedLocation,
    activeRequestId: string,
    isCurrent: () => boolean,
  ) => Promise<void>;
  activeRequestIds: Partial<Record<string, string>>;
}): React.ReactNode {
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
          loading={props.weatherSearchLoading}
          error={props.weatherSearchError}
        />
        <SavedLocations
          refetchLocation={props.refetchLocation}
          removeLocation={props.removeSavedLocation}
          savedLocations={props.savedLocations}
          performRefetch={props.performRefetch}
          activeRequestIds={props.activeRequestIds}
        />
        <ErrorBoundaryDemo />
      </main>
    </div>
  );
}
