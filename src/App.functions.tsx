import { type LocationsState, type SavedLocation, type Action } from './App.types';

export const normalizeName = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036F]/gu, '');
export const initialLocationsState: LocationsState = {
  search: { requestId: null, status: 'idle', result: null, error: null },
  locations: [],
  activeRequestIds: {},
};

export function addCase(
  state: LocationsState,
  action: Extract<Action, { type: 'add'; location: Omit<SavedLocation, 'status'> }>,
): LocationsState {
  const isDuplicate = state.locations.some(
    (loc) =>
      normalizeName(loc.name) === normalizeName(action.location.name) &&
      loc.units === action.location.units,
  );
  if (isDuplicate) {
    return {
      ...state,
      locations: state.locations.map((loc) =>
        normalizeName(loc.name) === normalizeName(action.location.name) &&
        loc.units === action.location.units
          ? { ...action.location, id: loc.id, status: 'success' as const }
          : loc,
      ),
    };
  }

  return {
    ...state,
    locations: [...state.locations, { ...action.location, status: 'success' as const }],
  };
}
export function refetchStartedCase(
  state: LocationsState,
  action: Extract<Action, { type: 'refetch-started' }>,
) {
  if (!state.locations.some((loc) => loc.id === action.id)) {
    return state;
  }
  const requestId = action.requestId;

  return {
    ...state,
    locations: state.locations.map((loc) =>
      loc.id === action.id ? { ...loc, status: 'loading' as const, error: undefined } : loc,
    ),
    activeRequestIds: {
      ...state.activeRequestIds,
      [action.id]: requestId,
    },
  };
}
export function refetchSuccededCase(
  state: LocationsState,
  action: Extract<Action, { type: 'refetch-succeeded' }>,
) {
  if (state.activeRequestIds[action.id] !== action.requestId) {
    return state;
  }

  const activeRequestIds = { ...state.activeRequestIds };

  delete activeRequestIds[action.id];
  return {
    ...state,
    locations: state.locations.map((loc) =>
      loc.id === action.id
        ? { ...loc, status: 'success' as const, weather: action.weather, error: undefined }
        : loc,
    ),
    activeRequestIds,
  };
}

export function refetchFailedCase(
  state: LocationsState,
  action: Extract<Action, { type: 'refetch-failed' }>,
) {
  if (state.activeRequestIds[action.id] !== action.requestId) {
    return state;
  }
  const activeRequestIds = { ...state.activeRequestIds };

  delete activeRequestIds[action.id];
  console.log(state);
  return {
    ...state,
    locations: state.locations.map((loc) =>
      loc.id === action.id ? { ...loc, status: 'error' as const, error: action.error } : loc,
    ),
    activeRequestIds,
  };
}
export function removeCase(state: LocationsState, action: Extract<Action, { type: 'remove' }>) {
  const activeRequestIds = { ...state.activeRequestIds };
  delete activeRequestIds[action.id];
  return {
    ...state,
    locations: state.locations.filter((loc) => {
      if (loc.id === action.id) {
        return false;
      }
      return true;
    }),
    activeRequestIds,
  };
}
export function savedLocationsReducer(state: LocationsState, action: Action) {
  switch (action.type) {
    case 'add':
      return addCase(state, action);
    case 'refetch-started':
      return refetchStartedCase(state, action);
    case 'refetch-succeeded':
      return refetchSuccededCase(state, action);
    case 'refetch-failed':
      return refetchFailedCase(state, action);
    case 'remove':
      return removeCase(state, action);

    case 'SEARCH_UPDATE': {
      const update = action.payload;

      if (update.status === 'loading') {
        return {
          ...state,
          search: {
            requestId: update.requestId,
            status: 'loading' as const,
            result: null,
            error: null,
          },
        };
      }

      if (state.search.requestId !== update.requestId) {
        return state;
      }

      if (update.status === 'success') {
        return {
          ...state,
          search: {
            ...state.search,
            status: 'success' as const,
            result: update.result,
            error: null,
          },
        };
      }

      return {
        ...state,
        search: {
          ...state.search,
          status: 'error' as const,
          result: null,
          error: update.error,
        },
      };
    }
    case 'hydrate':
      return {
        ...state,
        locations: action.locations,
        firstHydration: true,
      };
    case 'hydrate-empty':
      return {
        ...state,
        firstHydration: true,
      };
    case 'clearError': {
      return {
        ...state,
        locations: state.locations.map((loc) =>
          loc.id === action.id ? { ...loc, status: 'idle' as const, error: undefined } : loc,
        ),
      };
    }
    case 'setError': {
      return {
        ...state,
        locations: state.locations.map((loc) =>
          loc.id === action.id ? { ...loc, status: 'error' as const, error: action.error } : loc,
        ),
      };
    }
    default:
      return state;
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
export function isSavedLocation(item: unknown): item is SavedLocation {
  if (!isRecord(item)) return false;

  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const loc = item as Record<string, unknown>;

  const hasValidWeather =
    loc.weather === undefined ||
    (typeof loc.weather === 'object' &&
      loc.weather !== null &&
      typeof (loc.weather as Record<string, unknown>).tempC === 'number' &&
      typeof (loc.weather as Record<string, unknown>).code === 'number' &&
      typeof (loc.weather as Record<string, unknown>).fetchedAt === 'number');

  return (
    typeof loc.id === 'string' &&
    typeof loc.name === 'string' &&
    typeof loc.latitude === 'number' &&
    typeof loc.longitude === 'number' &&
    (loc.units === 'metric' || loc.units === 'imperial') &&
    hasValidWeather &&
    (loc.status === 'idle' ||
      loc.status === 'loading' ||
      loc.status === 'success' ||
      loc.status === 'error') &&
    (loc.error === undefined || typeof loc.error === 'string')
  );
}

export function isSavedLocationArray(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every((val) => isSavedLocation(val));
}
