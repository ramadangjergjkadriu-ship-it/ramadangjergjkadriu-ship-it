import { type SavedLocation } from '../App.types';

function SavedLocations(props: {
  savedLocations: SavedLocation[];
  removeLocation: (locationId: string) => void;
  refetchLocation: (locationId: string) => void;
}) {
  const { savedLocations } = props;
  if (!savedLocations || savedLocations.length === 0) {
    return (
      <section className="saved-locations" aria-labelledby="saved-locations-heading">
        <h2 id="saved-locations-heading">Saved locations</h2>
        <p>No saved locations.</p>
      </section>
    );
  }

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
                <tr key={location.id}>
                  <td>{location.name}</td>
                  <td>{location.latitude}</td>
                  <td>{location.longitude}</td>
                  <td>{location.units}</td>
                  <td>
                    <button
                      className="refetch-savedlocations-button"
                      onClick={() => props.refetchLocation(location.id)}
                    >
                      Refetch
                    </button>
                    <button
                      className="remove-savedlocations-button"
                      onClick={() => {
                        props.removeLocation(location.id);
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ul>
      )}
    </section>
  );
}

export default SavedLocations;
