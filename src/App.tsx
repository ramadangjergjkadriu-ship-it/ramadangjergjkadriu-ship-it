import { useState, useEffect, useReducer } from 'react';
import {
  savedLocationsReducer,
  initialLocationsState,
  isSavedLocationArray,
} from './App.functions';
import { type Units, type SavedLocation } from './App.types';
import { useLocalStorage } from './App.hooks';
import LocalStorageErrorPage from './components/LocalStorageErrorPage';
import AppShell from './components/AppShell';

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const [storedLocations, setStoredLocations, lsStorageError, retry, status] = useLocalStorage<
    SavedLocation[]
  >('weather-dashboard:saved-locations', [], isSavedLocationArray);
  const [locationsState, dispatch] = useReducer(savedLocationsReducer, initialLocationsState);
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
  }, [locationsState, hydrationComplete, setStoredLocations]);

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
