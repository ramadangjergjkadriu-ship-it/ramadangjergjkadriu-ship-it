import { type SavedLocation } from '../App.types';
import { SavedLocationRow } from './SavedLocationRow';
interface SavedLocationsProps {
  savedLocations: SavedLocation[];
  activeRequestIds: Partial<Record<string, string>>;
  removeLocation: (locationId: string) => void;
  refetchLocation: (locationId: string) => void;
  performRefetch: (
    location: SavedLocation,
    requestId: string,
    isCurrent: () => boolean,
  ) => Promise<void>;
}
function SavedLocations(props: SavedLocationsProps) {
  const { savedLocations } = props;
  return (
    <section className="saved-locations" aria-labelledby="saved-locations-heading">
      <h2 id="saved-locations-heading">Saved locations</h2>
      {savedLocations.length === 0 ? (
        <p>No saved locations.</p>
      ) : (
        <ul>
          <table>
            <tbody>
              <tr>
                <td>Name</td>
                <td>Latitude</td>
                <td>Longitude</td>
                <td>Units</td>
                <td>actions</td>
              </tr>
              {savedLocations.map((location: SavedLocation) => (
                <SavedLocationRow
                  location={location}
                  key={location.id}
                  activeRequestId={props.activeRequestIds[location.id]}
                  onRefetch={props.refetchLocation}
                  performRefetch={props.performRefetch}
                  removeLocation={props.removeLocation}
                />
              ))}
            </tbody>
          </table>
        </ul>
      )}
    </section>
  );
}

export default SavedLocations;
