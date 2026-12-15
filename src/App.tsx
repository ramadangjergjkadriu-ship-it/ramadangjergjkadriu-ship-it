import { useState, useEffect, useReducer } from 'react';
import {
  savedLocationsReducer,
  initialLocationsState,
  isSavedLocationArray,
} from './App.functions';
import { type SavedLocation } from './App.types';
import { useLocalStorage } from './App.hooks';
import { type AddLocationPayload } from './App.types';
import { useCallback } from 'react';
import { type Units } from './App.types';
import LocalStorageErrorPage from './components/LocalStorageErrorPage';
import AppShell from './components/AppShell';
const geocode = async (query: string) => {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}`,
  );
  if (!res.ok) {
    throw new Error('Geocoding failed');
  }
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error('No matches found');
  }
  return {
    latitude: data.results[0].latitude,
    longitude: data.results[0].longitude,
    name: data.results[0].name,
  };
};

const cache = async (latitude: number, longitude: number, units: Units) => {
  const cacheKey = `weather-${latitude}-${longitude}-${units}`;
  const cachedData = sessionStorage.getItem(cacheKey);
  if (cachedData) {
    const parsedData = JSON.parse(cachedData);
    const isStale = Date.now() - parsedData.fetchedAt > 600000; // 10 minutes
    if (!isStale) {
      return parsedData;
    }
  }
  return null;
};

const _search = async (
  city: string,
  units: Units,
  isCurrent: () => boolean,
): Promise<{
  name: string;
  latitude: number;
  longitude: number;
  data: NonNullable<SavedLocation['weather']>;
} | null> => {
  const query = `${city}`;
  const temperatureUnit = units === 'metric' ? 'celsius' : 'fahrenheit';
  try {
    if (isCurrent()) {
      const { name, latitude, longitude } = await geocode(query);
      if (!isCurrent()) return null;

      const cachedData = await cache(latitude, longitude, units);
      if (!isCurrent()) return null;

      if (cachedData) {
        return { name, latitude, longitude, data: cachedData };
      }
      const forecastData = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=${temperatureUnit}`,
      );
      if (!isCurrent()) return null;
      if (!forecastData.ok) {
        throw new Error('Forecast fetch failed');
      }

      const resForecast = await forecastData.json();
      if (!isCurrent()) return null;
      if (!resForecast.current_weather) {
        throw new Error('No current weather data found');
      }
      if (typeof resForecast.current_weather.temperature !== 'number') {
        throw new Error('No temperature data found');
      }
      if (typeof resForecast.current_weather.weathercode !== 'number') {
        throw new Error('No weather code data found');
      }

      const temperatureC =
        units === 'metric'
          ? resForecast.current_weather.temperature
          : ((resForecast.current_weather.temperature - 32) * 5) / 9;
      const dataToCache = {
        temperature: resForecast.current_weather.temperature,
        fetchedAt: Date.now(),
        tempC: temperatureC,
        code: resForecast.current_weather.weathercode,
      };

      sessionStorage.setItem(
        `weather-${latitude}-${longitude}-${units}`,
        JSON.stringify(dataToCache),
      );
      return { name, latitude, longitude, data: dataToCache };
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message, { cause: error });
    } else {
      throw new Error('An unknown error occurred');
    }
  }
  return null;
};

export function App() {
  const [searchRequest, setSearchRequest] = useState<{
    id: string;
    city: string;
    units: Units;
  } | null>(null);
  const [city, setCity_] = useState<string>('');
  const [units, setUnits_] = useState<Units>('metric');
  const onCityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCity_(e.target.value);
  };
  const onUnitsChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setUnits_(e.target.value as 'metric' | 'imperial');
  };

  const [locationsState, dispatch] = useReducer(savedLocationsReducer, initialLocationsState);
  const [snapshotValue, setStoredLocations, lsStorageError, retry, status] = useLocalStorage<
    SavedLocation[]
  >('savedLocations', [], isSavedLocationArray);
  const storedLocations = snapshotValue;
  let hydrationComplete = false;
  if (status === 'ready' && locationsState.firstHydration) {
    hydrationComplete = true;
  } else {
    hydrationComplete = false;
  }
  const refetchLocation = useCallback(
    (locationId: string) => {
      const location = locationsState.locations.find((loc) => loc.id === locationId);

      if (!location) {
        console.error(`Location with id ${locationId} not found`);
        return;
      }

      const requestId = crypto.randomUUID();
      dispatch({ type: 'refetch-started', id: locationId, requestId });
    },
    [locationsState.locations, dispatch],
  );
  const performRefetch = useCallback(
    async (location: SavedLocation, activeRequestId: string, isCurrent: () => boolean) => {
      try {
        const result = await _search(location.name, location.units, isCurrent);
        if (!result || !isCurrent()) return;

        dispatch({
          type: 'refetch-succeeded',
          id: location.id,
          requestId: activeRequestId,
          weather: result.data,
        });
      } catch (error) {
        if (!isCurrent()) return;
        dispatch({
          type: 'refetch-failed',
          id: location.id,
          requestId: activeRequestId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    },
    [],
  );
  const saveToSavedLocations = (location: AddLocationPayload): void | undefined => {
    if (!location.weather) {
      console.error('Cannot save location without weather data');
      return;
    }

    dispatch({
      type: 'add',
      location: {
        ...location,
      },
    });
  };

  useEffect(() => {
    if (hydrationComplete) {
      setStoredLocations(locationsState.locations);
    }
  }, [locationsState, hydrationComplete]);

  useEffect(() => {
    if (lsStorageError || status === 'error') {
      return;
    }
    if (locationsState.firstHydration) return;
    if (status === 'loading') return;

    if (storedLocations) {
      const parsedLocations = storedLocations;
      const isValid = isSavedLocationArray(parsedLocations);
      if (isValid && storedLocations.length > 0) {
        dispatch({ type: 'hydrate', locations: parsedLocations });
      } else if (isValid && storedLocations.length === 0) {
        dispatch({ type: 'hydrate-empty' });
      }
    }
  }, [storedLocations, status, lsStorageError, locationsState.firstHydration]);
  useEffect(() => {
    if (!searchRequest) return;
    const performSearch = async () => {
      try {
        const result = await _search(searchRequest.city, searchRequest.units, () => isCurrent);
        if (!result) return null;
        if (!isCurrent) return null;

        dispatch({
          type: 'SEARCH_UPDATE',
          payload: {
            requestId,
            status: 'success',
            result: {
              id: crypto.randomUUID(),
              name: result.name,
              latitude: result.latitude,
              longitude: result.longitude,
              units: searchRequest.units,
              weather: result.data,
              status: 'success',
            },
          },
        });
      } catch (error) {
        console.log(isCurrent);

        if (!isCurrent) return null;

        dispatch({
          type: 'SEARCH_UPDATE',
          payload: {
            requestId,
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        });
      }
    };

    let isCurrent = true;
    const requestId = searchRequest.id;

    dispatch({
      type: 'SEARCH_UPDATE',
      payload: { requestId, status: 'loading' },
    });

    void performSearch();

    return () => {
      isCurrent = false;
    };
  }, [searchRequest, dispatch]);

  if (lsStorageError) {
    return <LocalStorageErrorPage retry={retry} lsStorageError={lsStorageError} />;
  }

  const removeSavedLocation = (locationId: string) => {
    dispatch({ type: 'remove', id: locationId });
  };
  const weatherSearchLoading = locationsState.search.status === 'loading';
  const weatherSearchError =
    locationsState.search.status === 'error' ? locationsState.search.error : null;
  console.log(locationsState);
  return (
    <AppShell
      weatherSearchLoading={weatherSearchLoading}
      weatherSearchError={weatherSearchError}
      savedLocations={locationsState.locations}
      saveToSavedLocations={saveToSavedLocations}
      removeSavedLocation={removeSavedLocation}
      weatherdata={locationsState.search.result}
      city={city}
      units={units}
      onCityChange={onCityChange}
      onUnitsChange={onUnitsChange}
      setSearchRequest={setSearchRequest}
      refetchLocation={refetchLocation}
      performRefetch={performRefetch}
      activeRequestIds={locationsState.activeRequestIds}
    />
  );
}
