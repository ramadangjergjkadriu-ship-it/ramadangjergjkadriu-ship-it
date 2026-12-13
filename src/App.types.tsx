export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export type AddLocationPayload = Omit<SavedLocation, 'weather' | 'status' | 'error'> & {
  weather: NonNullable<SavedLocation['weather']>;
};

export type RefetchStarted = { type: 'refetch-started'; id: string };
export type RefetchSuccess = {
  type: 'refetch-succeeded';
  id: string;
  requestId: number;
  weather: NonNullable<SavedLocation['weather']>;
};
export type RefetchFailure = {
  type: 'refetch-failed';
  id: string;
  requestId: number;
  error: string;
};

export type Action =
  | { type: 'add'; location: AddLocationPayload }
  | { type: 'remove'; id: string }
  | RefetchStarted
  | RefetchSuccess
  | RefetchFailure
  | { type: 'hydrate'; locations: SavedLocation[] }
  | { type: 'hydrate-empty' }
  | { type: 'setError'; id: string; error: string }
  | { type: 'clearError'; id: string }
  | {
      type: 'FETCH_SUCCESS';
      payload: { latitude: number; longitude: number; data: NonNullable<SavedLocation['weather']> };
    }
  | { type: 'FETCH_ERROR'; payload: Error };
export interface LocationsState {
  locations: SavedLocation[];
  activeRequestIds: Partial<Record<string, number>>;
  nextRequestId: number;
  firstHydration?: boolean;
}

export type Snapshot<T> = {
  value: T;
  status: StorageStatus;
  error: Error | null;
};

export type StorageStatus = 'loading' | 'ready' | 'error';
