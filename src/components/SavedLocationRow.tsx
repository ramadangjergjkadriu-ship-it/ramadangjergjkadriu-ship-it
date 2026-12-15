import { useEffect } from 'react';
import { type SavedLocation } from '../App.types';

interface SavedLocationRowProps {
  location: SavedLocation;
  activeRequestId: string | undefined;
  onRefetch: (id: string) => void;
  removeLocation: (id: string) => void;
  error: string | undefined;
  loading: boolean;
  performRefetch: (
    location: SavedLocation,
    requestId: string,
    isCurrent: () => boolean,
  ) => Promise<void>;
}

export function SavedLocationRow({
  location,
  activeRequestId,
  onRefetch,
  performRefetch,
  removeLocation,
  error,
  loading,
}: SavedLocationRowProps) {
  useEffect(() => {
    if (!activeRequestId) return;

    let current = true;
    void performRefetch(location, activeRequestId, () => current);

    return () => {
      current = false;
    };
  }, [activeRequestId, location, performRefetch]);
  if (error || loading) {
    return (
      <tr className="saved-locations-row">
        <td className="saved-locations-cell">{location.name}</td>
        <td className="saved-locations-cell">{location.latitude}</td>
        <td className="saved-locations-cell">{location.longitude}</td>
        <td className="saved-locations-cell">{location.units}</td>
        <td className="saved-locations-cell">
          {loading ? <span>Loading...</span> : <span>Error: {error}</span>}
        </td>
      </tr>
    );
  }
  return (
    <tr className="saved-locations-row">
      <td className="saved-locations-cell">{location.name}</td>
      <td className="saved-locations-cell">{location.latitude}</td>
      <td className="saved-locations-cell">{location.longitude}</td>
      <td className="saved-locations-cell">{location.units}</td>
      <td className="saved-locations-cell">
        <button className="saved-locations-cell-button" onClick={() => onRefetch(location.id)}>
          Refetch
        </button>
        <button className="saved-locations-cell-button" onClick={() => removeLocation(location.id)}>
          Remove
        </button>
      </td>
    </tr>
  );
}
