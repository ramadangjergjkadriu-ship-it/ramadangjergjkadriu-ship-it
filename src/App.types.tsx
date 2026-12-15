export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number; temperature?: number };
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
  requestId: string;
  weather: NonNullable<SavedLocation['weather']>;
};
export type RefetchFailure = {
  type: 'refetch-failed';
  id: string;
  requestId: string;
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
  | { type: 'SEARCH_UPDATE'; payload: SearchUpdate };

export interface LocationsState {
  search: SearchState;
  locations: SavedLocation[];
  activeRequestIds: Partial<Record<string, string>>;
  nextRequestId: string;
  firstHydration?: boolean;
}

export type Snapshot<T> = {
  value: T;
  status: StorageStatus;
  error: Error | null;
};

export type StorageStatus = 'loading' | 'ready' | 'error';

export type SearchState = {
  requestId: string | null;
  status: 'idle' | 'loading' | 'success' | 'error';
  result: SavedLocation | null;
  error: string | null;
};

export type SearchUpdate =
  | { requestId: string; status: 'loading' }
  | { requestId: string; status: 'success'; result: SavedLocation }
  | { requestId: string; status: 'error'; error: string };
