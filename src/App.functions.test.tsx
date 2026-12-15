import { describe, expect, it } from 'vitest';
import {
  type Action,
  type AddLocationPayload,
  type LocationsState,
  type SavedLocation,
} from './App.types';
import {
  addCase,
  initialLocationsState,
  isRecord,
  isSavedLocation,
  normalizeName,
  refetchFailedCase,
  refetchStartedCase,
  refetchSuccededCase,
  removeCase,
  savedLocationsReducer,
} from './App.functions';

describe('App.functions', () => {
  it('normalizeName should normalize names correctly', () => {
    const input = '  Jürgen  ';
    const expectedOutput = 'jurgen';
    expect(normalizeName(input)).toBe(expectedOutput);
  });
  it('normalizeName should handle empty strings', () => {
    const input = '   ';
    const expectedOutput = '';
    expect(normalizeName(input)).toBe(expectedOutput);
  });
  it('normalizeName should handle names with accents', () => {
    const input = 'Élise';
    const expectedOutput = 'elise';
    expect(normalizeName(input)).toBe(expectedOutput);
  });
  it('normalizeName should handle names with special characters', () => {
    const input = "O'Connor";
    const expectedOutput = "o'connor";
    expect(normalizeName(input)).toBe(expectedOutput);
  });
  it('normalizeName should handle names with diacritics', () => {
    const input = 'Łukasz';
    const expectedOutput = 'lukasz';
    expect(normalizeName(input)).toBe(expectedOutput);
  });
  it('initialLocationsState should have the correct initial structure', () => {
    const expectedState = {
      search: { requestId: null, status: 'idle', result: null, error: null },
      locations: [],
      activeRequestIds: {},
    };
    expect(initialLocationsState).toEqual(expectedState);
  });
  it('isRecord should return true for objects', () => {
    const input = { key: 'value' };
    expect(isRecord(input)).toBe(true);
  });
  it('addCase should add a new location correctly', () => {
    const initialState = initialLocationsState;
    const newLocation: AddLocationPayload = {
      id: '1',
      name: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
      units: 'metric',
      weather: { tempC: 20, code: 100, fetchedAt: 1 },
    };
    const action = {
      type: 'add',
      location: newLocation,
    } as const;
    const expectedState = {
      ...initialState,
      locations: [{ ...newLocation, status: 'success' as const }],
    };
    expect(addCase(initialState, action)).toEqual(expectedState);
  });
  it('addCase should not add duplicate locations', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
    };
    const duplicateLocation: AddLocationPayload = {
      id: '2',
      name: 'Los Angeles',
      latitude: 34.0522,
      longitude: -118.2437,
      units: 'metric',
      weather: { tempC: 20, code: 100, fetchedAt: 1 },
    };
    const action = {
      type: 'add',
      location: duplicateLocation,
    } as const;
    const expectedState = {
      ...initialState,
      locations: [...initialState.locations, { ...duplicateLocation, status: 'success' as const }],
    };
    expect(addCase(initialState, action)).toEqual(expectedState);
  });
  it('addCase should update existing location if duplicate is found', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
    };
    const updatedLocation: AddLocationPayload = {
      id: '1',
      name: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
      units: 'metric',
      weather: { tempC: 21, code: 100, fetchedAt: 2 },
    };
    const action = {
      type: 'add',
      location: updatedLocation,
    } as const;
    const expectedState = {
      ...initialState,
      locations: [{ ...updatedLocation, status: 'success' as const }],
    };
    expect(addCase(initialState, action)).toEqual(expectedState);
  });
  it('refetchStartedCase should update the status of the location to loading', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
    };
    const action = {
      type: 'refetch-started',
      id: '1',
      requestId: 'req-123',
    } as const;
    const expectedState = {
      ...initialState,
      locations: [
        {
          ...initialState.locations[0],
          status: 'loading',
        },
      ],
      activeRequestIds: { '1': 'req-123' },
    };

    expect(refetchStartedCase(initialState, action)).toEqual(expectedState);
  });
  it('refetchStartedCase should not update the state if the location ID does not exist', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
    };
    const action = {
      type: 'refetch-started',
      id: '2', // Non-existent ID
      requestId: 'req-123',
    } as const;
    expect(refetchStartedCase(initialState, action)).toEqual(initialState);
  });
  it('refetchStartedCase should update activeRequestIds correctly', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
      activeRequestIds: {},
    };
    const action = {
      type: 'refetch-started',
      id: '1',
      requestId: 'req-123',
    } as const;
    const expectedState = {
      ...initialState,
      locations: [{ ...initialState.locations[0], status: 'loading' as const }],
      activeRequestIds: {
        '1': 'req-123',
      },
    };
    expect(refetchStartedCase(initialState, action)).toEqual(expectedState);
  });
  it('refetchStartedCase should not modify activeRequestIds if the location ID does not exist', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
      activeRequestIds: {},
    };
    const action = {
      type: 'refetch-started',
      id: '2', // Non-existent ID
      requestId: 'req-123',
    } as const;
    expect(refetchStartedCase(initialState, action)).toEqual(initialState);
  });
  it('refetchSuccededCase should update the location status to success and set weather data', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'loading',
          error: undefined,
        },
      ],
      activeRequestIds: {
        '1': 'req-123',
      },
    };

    const action = {
      type: 'refetch-succeeded',
      id: '1',
      requestId: 'req-123',
      weather: { tempC: 20, code: 100, fetchedAt: 1 },
    } as const;

    const expectedState = {
      ...initialState,
      locations: [
        {
          ...initialState.locations[0],
          status: 'success',
          weather: { tempC: 20, code: 100, fetchedAt: 1 },
        },
      ],
      activeRequestIds: {},
    };

    expect(refetchSuccededCase(initialState, action)).toEqual(expectedState);
  });
  it('refetchFailedCase should update the location status to error and set the error message', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'loading',
          error: undefined,
        },
      ],
      activeRequestIds: {
        '1': 'req-123',
      },
    };
    const action = {
      type: 'refetch-failed',
      id: '1',
      requestId: 'req-123',
      error: 'Failed to fetch weather data',
    } as const;
    const expectedState = {
      ...initialState,
      locations: [
        {
          ...initialState.locations[0],
          status: 'error',
          error: 'Failed to fetch weather data',
        },
      ],
      activeRequestIds: {},
    };
    expect(refetchFailedCase(initialState, action)).toEqual(expectedState);
  });
  it('refetchFailedCase should not update the state if the requestId does not match', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'loading',
          error: undefined,
        },
      ],
      activeRequestIds: {
        '1': 'req-123',
      },
    };
    const action = {
      type: 'refetch-failed',
      id: '1',
      requestId: 'req-456', // Different requestId
      error: 'Failed to fetch weather data',
    } as const;
    expect(refetchFailedCase(initialState, action)).toEqual(initialState);
  });
  it('removeCase should remove the location and its active request ID', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
      activeRequestIds: {
        '1': 'req-123',
      },
    };
    const action = {
      type: 'remove',
      id: '1',
    } as const;
    const expectedState = {
      ...initialState,
      locations: [],
      activeRequestIds: {},
    };
    expect(removeCase(initialState, action)).toEqual(expectedState);
  });
  it('removeCase should not modify the state if the location ID does not exist', () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
      activeRequestIds: {
        '1': 'req-123',
      },
    };
    const action = {
      type: 'remove',
      id: '2', // Non-existent ID
    } as const;
    expect(removeCase(initialState, action)).toEqual(initialState);
  });
  it('isRecord should return false for non-object values', () => {
    const inputs = [null, undefined, 42, 'string', true, Symbol('sym')];
    inputs.forEach((input) => {
      expect(isRecord(input)).toBe(false);
    });
  });
  it('isRecord should return true for objects', () => {
    const inputs = [{}, { key: 'value' }, new Date(), Object.create(null)];
    inputs.forEach((input) => {
      expect(isRecord(input)).toBe(true);
    });
  });
  it('isSavedLocation should return true for valid SavedLocation objects', () => {
    const validLocation = {
      id: '1',
      name: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
      units: 'metric',
      weather: { tempC: 20, code: 100, fetchedAt: Date.now() },
      status: 'success',
    };
    expect(isSavedLocation(validLocation)).toBe(true);
  });
  it('isSavedLocation should return false for invalid objects', () => {
    const invalidLocations = [
      {},
      { id: '1', name: 'New York' },
      { id: '1', name: 'New York', latitude: 40.7128, longitude: -74.006, units: 'metric' },
      {
        id: '1',
        name: 'New York',
        latitude: 40.7128,
        longitude: -74.006,
        units: 'metric',
        weather: {},
      },
      {
        id: '1',
        name: 'New York',
        latitude: 40.7128,
        longitude: -74.006,
        units: 'metric',
        status: 'invalid',
      },
    ];
    invalidLocations.forEach((loc) => {
      expect(isSavedLocation(loc)).toBe(false);
    });
  });
  it('isSavedLocation should return false for non-object values', () => {
    const inputs = [null, undefined, 42, 'string', true, Symbol('sym')];
    inputs.forEach((input) => {
      expect(isSavedLocation(input)).toBe(false);
    });
  });
  it('savedLocationsReducer should set search state to loading', () => {
    const action = {
      type: 'SEARCH_UPDATE',
      payload: { requestId: 'search-1', status: 'loading' },
    } as const;

    expect(savedLocationsReducer(initialLocationsState, action)).toEqual({
      ...initialLocationsState,
      search: { requestId: 'search-1', status: 'loading', result: null, error: null },
    });
  });
  it('savedLocationsReducer should apply a matching successful search result', () => {
    const result: SavedLocation = {
      id: 'result-1',
      name: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
      units: 'metric',
      weather: { tempC: 20, code: 100, fetchedAt: 1 },
      status: 'success',
    };
    const state: LocationsState = {
      ...initialLocationsState,
      search: { requestId: 'search-1', status: 'loading', result: null, error: null },
    };
    const action = {
      type: 'SEARCH_UPDATE',
      payload: { requestId: 'search-1', status: 'success', result },
    } as const;

    expect(savedLocationsReducer(state, action)).toEqual({
      ...state,
      search: { requestId: 'search-1', status: 'success', result, error: null },
    });
  });
  it('savedLocationsReducer should apply a matching search error', () => {
    const state: LocationsState = {
      ...initialLocationsState,
      search: {
        requestId: 'search-1',
        status: 'loading',
        result: null,
        error: null,
      },
    };
    const action = {
      type: 'SEARCH_UPDATE',
      payload: { requestId: 'search-1', status: 'error', error: 'City not found' },
    } as const;

    expect(savedLocationsReducer(state, action)).toEqual({
      ...state,
      search: {
        requestId: 'search-1',
        status: 'error',
        result: null,
        error: 'City not found',
      },
    });
  });
  it('savedLocationsReducer should ignore stale search results and errors', () => {
    const state: LocationsState = {
      ...initialLocationsState,
      search: {
        requestId: 'current-search',
        status: 'loading',
        result: null,
        error: null,
      },
    };
    const staleSuccess = {
      type: 'SEARCH_UPDATE',
      payload: {
        requestId: 'old-search',
        status: 'success',
        result: {
          id: 'result-1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: { tempC: 20, code: 100, fetchedAt: 1 },
          status: 'success',
        },
      },
    } as const;
    const staleError = {
      type: 'SEARCH_UPDATE',
      payload: { requestId: 'old-search', status: 'error', error: 'Old error' },
    } as const;

    expect(savedLocationsReducer(state, staleSuccess)).toBe(state);
    expect(savedLocationsReducer(state, staleError)).toBe(state);
  });
  it('savedLocationsReducer should return the initial state for unknown actions', () => {
    const initialState = initialLocationsState;
    const unknownAction = { type: 'unknown' } as unknown as Action;
    expect(savedLocationsReducer(initialState, unknownAction)).toEqual(initialState);
  });
  it("savedLocationsReducer should handle the 'hydrate' action correctly", () => {
    const initialState = initialLocationsState;
    const locationsToHydrate: SavedLocation[] = [
      {
        id: '1',
        name: 'New York',
        latitude: 40.7128,
        longitude: -74.006,
        units: 'metric',
        weather: undefined,
        status: 'idle',
        error: undefined,
      },
    ];
    const action = {
      type: 'hydrate',
      locations: locationsToHydrate,
    } as const;

    const expectedState = {
      ...initialState,
      locations: locationsToHydrate,
      firstHydration: true,
    };

    expect(savedLocationsReducer(initialState, action)).toEqual(expectedState);
  });
  it("savedLocationsReducer should handle the 'hydrate-empty' action correctly", () => {
    const initialState = initialLocationsState;
    const action = {
      type: 'hydrate-empty',
    } as const;
    const expectedState = {
      ...initialState,
      firstHydration: true,
    };
    expect(savedLocationsReducer(initialState, action)).toEqual(expectedState);
  });
  it("savedLocationsReducer should handle the 'clearError' action correctly", () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'error',
          error: 'Some error',
        },
      ],
    };

    const action = {
      type: 'clearError',
      id: '1',
    } as const;

    const expectedState = {
      ...initialState,
      locations: [
        {
          ...initialState.locations[0],
          status: 'idle',
          error: undefined,
        },
      ],
    };

    expect(savedLocationsReducer(initialState, action)).toEqual(expectedState);
  });
  it("savedLocationsReducer should handle the 'setError' action correctly", () => {
    const initialState: LocationsState = {
      ...initialLocationsState,
      locations: [
        {
          id: '1',
          name: 'New York',
          latitude: 40.7128,
          longitude: -74.006,
          units: 'metric',
          weather: undefined,
          status: 'idle',
          error: undefined,
        },
      ],
    };
    const action = {
      type: 'setError',
      id: '1',
      error: 'New error message',
    } as const;
    const expectedState = {
      ...initialState,
      locations: [
        {
          ...initialState.locations[0],
          status: 'error',
          error: 'New error message',
        },
      ],
    };
    expect(savedLocationsReducer(initialState, action)).toEqual(expectedState);
  });
  it('savedLocationsReducer should not modify the state for unknown action types', () => {
    const initialState = initialLocationsState;
    const unknownAction = { type: 'unknown' } as unknown as Action;
    expect(savedLocationsReducer(initialState, unknownAction)).toEqual(initialState);
  });
});
