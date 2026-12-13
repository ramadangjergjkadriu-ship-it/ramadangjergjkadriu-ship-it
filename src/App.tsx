import { useState, useEffect, useReducer } from 'react';
import {
  savedLocationsReducer,
  initialLocationsState,
  isSavedLocationArray,
} from './App.functions';
import { useLocalStorage } from './App.hooks';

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
  if (data.length === 0) {
    throw new Error('No matches found');
  }
  return { latitude: data[0].latitude, longitude: data[0].longitude };
};
const cache = async (latitude: number, longitude: number) => {
  const cacheKey = `weather-${latitude}-${longitude}`;
  const cachedData = localStorage.getItem(cacheKey);
  if (cachedData) {
    const parsedData = JSON.parse(cachedData);
    const isStale = Date.now() - parsedData.fetchedAt > 600000; // 10 minutes
    if (!isStale) {
      return parsedData;
    }
  }
  return null;
};

const _search = async (city: string, units: Units, isCurrent: () => boolean) => {
  const query = `${city}`;
  // translate to await async
  if (isCurrent()) {
    const { latitude, longitude } = await geocode(query);
    const cachedData = await cache(latitude, longitude);
    if (cachedData) {
      console.log('Using cached data:', cachedData);
    } else {
      const forecastData = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=${units}`,
      );
      const resForecast = await forecastData.json();

      if (!resForecast) {
        dispatch({ type: 'FETCH_ERROR', payload: new Error('Forecast fetch failed') });
        throw new Error('Forecast fetch failed');
      }
      if (!resForecast.current_weather) {
        dispatch({ type: 'FETCH_ERROR', payload: new Error('No current weather data found') });
        throw new Error('No current weather data found');
      }
      if (!resForecast.current_weather.temp) {
        dispatch({ type: 'FETCH_ERROR', payload: new Error('No temperature data found') });
        throw new Error('No temperature data found');
      }
      if (!resForecast.current_weather.weathercode) {
        dispatch({ type: 'FETCH_ERROR', payload: new Error('No weather code data found') });
        throw new Error('No weather code data found');
      }

      if (!resForecast.ok && !resForecast.current_weather && resForecast.current_weather !== 0) {
        dispatch({ type: 'FETCH_ERROR', payload: new Error('Forecast fetch failed') });
        throw new Error('Forecast fetch failed');
      }

      const forecast = await resForecast.json();
      const dataToCache = { ...forecast.current_weather, fetchedAt: Date.now() };
      localStorage.setItem(`weather-${latitude}-${longitude}`, JSON.stringify(dataToCache));
      // •	Both paths need to return/apply a search result: cache hits currently only log. Check isCurrent() after each await before updating UI or cache.
      dispatch({ type: 'FETCH_SUCCESS', payload: { latitude, longitude, data: dataToCache } });
    }
  }
};

export function App() {
  const [city, setCity] = useState<string>('');
  const [units, setUnits] = useState<Units>('metric');
  const [locationsState, dispatch] = useReducer(savedLocationsReducer, initialLocationsState);
  const [snapshotValue, _, lsStorageError, retry, __] = useLocalStorage<SavedLocation[]>(
    'savedLocations',
    [],
    isSavedLocationArray,
  );
  const storedLocations = snapshotValue;
  let hydrationComplete = false;
  if (status === 'ready' && locationsState.firstHydration) {
    hydrationComplete = true;
  } else {
    hydrationComplete = false;
  }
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

  if (lsStorageError) {
    return <LocalStorageErrorPage retry={retry} lsStorageError={lsStorageError} />;
  }

  return <AppShell city={city} units={units} onCityChange={setCity} onUnitsChange={setUnits} />;
}
