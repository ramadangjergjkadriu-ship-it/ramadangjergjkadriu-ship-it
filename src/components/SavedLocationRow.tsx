import { useEffect } from 'react';
import { type SavedLocation } from '../App.types';

interface SavedLocationRowProps {
  location: SavedLocation;
  activeRequestId: string | undefined;
  onRefetch: (id: string) => void;
  removeLocation: (id: string) => void;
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
}: SavedLocationRowProps) {
  useEffect(() => {
    if (!activeRequestId) return;

    let current = true;
    void performRefetch(location, activeRequestId, () => current);

    return () => {
      current = false;
    };
  }, [activeRequestId, location, performRefetch]);

  return (
    <tr>
      <td>{location.name}</td>
      <td>{location.latitude}</td>
      <td>{location.longitude}</td>
      <td>{location.units}</td>
      <td>
        <button onClick={() => onRefetch(location.id)}>Refetch</button>
        <button onClick={() => removeLocation(location.id)}>Remove</button>
      </td>
    </tr>
  );
}
