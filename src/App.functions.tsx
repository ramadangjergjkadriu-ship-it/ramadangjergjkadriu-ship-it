import { type LocationsState, type Action } from './App.types';

const normalizeName = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036F]/gu, '');
export const initialLocationsState: LocationsState = {
  locations: [],
  activeRequestIds: {},
  nextRequestId: 0,
};

function addCase(state: LocationsState, action: Action) {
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
          ? { ...action.location, id: loc.id, status: 'success', error: undefined }
          : loc,
      ),
    };
  }
  return {
    ...state,
    locations: state.locations.map((loc) =>
      normalizeName(loc.name) === normalizeName(action.location.name) &&
      loc.units === action.location.units
        ? { ...action.location, id: loc.id, status: 'success', error: undefined }
        : loc,
    ),
  };
}
function refetchStartedCase(state: LocationsState, action: Action) {
  if (!state.locations.some((loc) => loc.id === action.id)) {
    return state;
  }
  const requestId = state.nextRequestId + 1;

  return {
    ...state,
    locations: state.locations.map((loc) =>
      loc.id === action.id ? { ...loc, status: 'loading', error: undefined } : loc,
    ),
    nextRequestId: requestId,
    activeRequestIds: {
      ...state.activeRequestIds,
      [action.id]: requestId,
    },
  };
}
function refetchSuccededCase(state: LocationsState, action: Action) {
  if (state.activeRequestIds[action.id] !== action.requestId) {
    return state;
  }

  const activeRequestIds = { ...state.activeRequestIds };

  delete activeRequestIds[action.id];
  return {
    ...state,
    locations: state.locations.map((loc) =>
      loc.id === action.id
        ? { ...loc, status: 'success', weather: action.weather, error: undefined }
        : loc,
    ),
    activeRequestIds,
  };
}
function refetchFailedCase(state: LocationsState, action: Action) {
  if (state.activeRequestIds[action.id] !== action.requestId) {
    return state;
  }
  const activeRequestIds = { ...state.activeRequestIds };

  delete activeRequestIds[action.id];

  return {
    ...state,
    locations: state.locations.map((loc) =>
      loc.id === action.id ? { ...loc, status: 'error', error: action.error } : loc,
    ),
    activeRequestIds,
  };
}
function removeCase(state: LocationsState, action: Action) {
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

const fetchErrorCase = (state: LocationsState, action: Action) => {
  if (action.type === 'FETCH_ERROR') {
    return {
      ...state,
      locations: state.locations.map((loc) => ({
        ...loc,
        status: 'error',
        error: action.payload.message,
      })),
    };
  }
};
function fetchSuccessCase(state: LocationsState, action: Action) {
  if (action.type === 'FETCH_SUCCESS') {
    const { latitude, longitude, data } = action.payload;
    return {
      ...state,
      locations: state.locations.map((loc) => {
        if (loc.latitude === latitude && loc.longitude === longitude) {
          return {
            ...loc,
            status: 'success',
            weather: data,
            error: undefined,
          };
        }
        return loc;
      }),
    };
  }
}
function savedLocationsReducer(state: LocationsState, action: Action) {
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
    case 'FETCH-ERROR':
      return fetchErrorCase(state, action);
    case 'FETCH_SUCCESS':
      return fetchSuccessCase(state, action);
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
          loc.id === action.id ? { ...loc, error: undefined } : loc,
        ),
      };
    }
    case 'setError': {
      return {
        ...state,
        locations: state.locations.map((loc) => ({ ...loc, error: action.error })),
      };
    }
    default:
      return state;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
function isSavedLocation(item: unknown): item is SavedLocation {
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

function isSavedLocationArray(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every((val) => isSavedLocation(val));
}
export { normalizeName, savedLocationsReducer, isSavedLocation, isSavedLocationArray };
