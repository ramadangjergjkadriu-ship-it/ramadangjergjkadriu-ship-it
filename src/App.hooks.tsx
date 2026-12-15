import { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { type Snapshot } from './App.types';
import * as React from 'react';

// Use useLayoutEffect on client, fallback to useEffect during SSR to avoid warnings
export const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function readSnapshot<T>(
  key: string,
  initialValue: T,
  validate: (data: unknown) => data is T,
): Snapshot<T> {
  try {
    if (typeof window === 'undefined') {
      return { value: initialValue, status: 'ready', error: null };
    }

    const rawValue = window.localStorage.getItem(key);
    if (rawValue === null) {
      return { value: initialValue, status: 'ready', error: null };
    }

    const parsed: unknown = JSON.parse(rawValue);
    if (!validate(parsed)) {
      throw new Error(`Invalid data in localStorage for key "${key}"`);
    }

    return { value: parsed, status: 'ready', error: null };
  } catch (cause) {
    const error = cause instanceof Error ? cause : new Error('Failed to read localStorage');

    return { value: initialValue, status: 'error', error };
  }
}
export function isUpdater<T>(
  value: T | ((previousValue: T) => T),
): value is (previousValue: T) => T {
  return typeof value === 'function';
}
export function setValueCallbackFunction<T>(
  value: T | ((previousValue: T) => T),
  key: string,
  commitSnapshot: (next: Snapshot<T>) => void,
  snapshotRef: { current: Snapshot<T> },
): void {
  try {
    const currentValue = snapshotRef.current.value;
    const nextValue = isUpdater(value) ? value(currentValue) : value;
    if (typeof window !== 'undefined') {
      const serialized = JSON.stringify(nextValue);
      if (serialized === undefined) {
        throw new Error('Value could not be serialized for localStorage');
      }
      window.localStorage.setItem(key, serialized);
    }

    commitSnapshot({ value: nextValue, status: 'ready', error: null });
  } catch (cause) {
    commitSnapshot({
      ...snapshotRef.current,
      status: 'error',
      error: cause instanceof Error ? cause : new Error('Failed to write to localStorage'),
    });
  }
}

export function parseAndValidateCallbackFunction<T>(
  rawValue: string | null,
  fallback: T,
  key: string,
  validateRef: React.RefObject<(data: unknown) => data is T>,
): T {
  if (rawValue === null) {
    return fallback;
  }
  const parsed: unknown = JSON.parse(rawValue);
  if (!validateRef.current(parsed)) {
    throw new Error(`Invalid data schema in localStorage for key "${key}"`);
  }
  return parsed;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validate: (data: unknown) => data is T,
) {
  const [snapshot, setSnapshot] = useState<Snapshot<T>>({
    value: initialValue,
    status: 'loading',
    error: null,
  });
  // Refs hold committed values only—never mutated during render
  const initialValueRef = useRef<T>(initialValue);
  const validateRef = useRef<(data: unknown) => data is T>(validate);
  const snapshotRef = useRef(snapshot);

  const commitSnapshot = useCallback((next: Snapshot<T>) => {
    snapshotRef.current = next;
    setSnapshot(next);
  }, []);
  useEffect(() => {
    commitSnapshot(readSnapshot(key, initialValueRef.current, validateRef.current));
  }, [key, commitSnapshot]);
  // Synchronize refs with committed React state and latest props after commit
  useIsomorphicLayoutEffect(() => {
    initialValueRef.current = initialValue;
    validateRef.current = validate;
  });
  const parseAndValidate = useCallback(
    (rawValue: string | null, fallback: T): T =>
      parseAndValidateCallbackFunction(rawValue, fallback, key, validateRef),
    [key],
  );
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage) return;
      if (event.key !== null && event.key !== key) return;
      try {
        const nextValue = parseAndValidate(event.newValue, initialValueRef.current);
        commitSnapshot({ value: nextValue, status: 'ready', error: null });
      } catch (error) {
        const storageError =
          error instanceof Error
            ? error
            : new Error('Failed to sync localStorage from another tab');

        commitSnapshot({
          ...snapshotRef.current,
          status: 'error',
          error: storageError,
        });
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, parseAndValidate, commitSnapshot]);
  const setValue = useCallback(
    (value: T | ((previousValue: T) => T)) =>
      setValueCallbackFunction(value, key, commitSnapshot, snapshotRef),
    [key, commitSnapshot],
  );
  const retry = useCallback(() => {
    const nextSnapshot = readSnapshot(key, initialValueRef.current, validateRef.current);
    commitSnapshot(nextSnapshot);
  }, [key, commitSnapshot]);
  return [snapshot.value, setValue, snapshot.error, retry, snapshot.status] as const;
}
