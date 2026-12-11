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
/*
1.	Hydration case: there’s an unmatched } after the empty-array branch. Also, your earlier choice was to skip dispatch for empty storage, so keep that decision in the hydration effect; the reducer’s hydrate case can simply replace locations with the payload.
*/

export function savedLocationsReducer(state: LocationsState, action: Action) {
  switch (action.type) {
    case 'add': {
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
        locations: [
          ...state.locations,
          {
            ...action.location,
            status: 'success',
            weather: action.location.weather,
            error: undefined,
          },
        ],
      };
    }
    case 'refetch-started': {
      // Ignore refetch start for unknown location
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
    case 'refetch-succeeded': {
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
    case 'refetch-failed': {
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
    case 'remove': {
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
  return Array.isArray(value) && value.every(isSavedLocation);
}
export { normalizeName, savedLocationsReducer, isSavedLocation, isSavedLocationArray };
