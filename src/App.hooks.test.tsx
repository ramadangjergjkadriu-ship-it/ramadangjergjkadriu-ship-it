import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type Snapshot } from './App.types';
import {
  isUpdater,
  parseAndValidateCallbackFunction,
  readSnapshot,
  setValueCallbackFunction,
  useLocalStorage,
} from './App.hooks';
describe('App.hooks', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('readSnapshot returns initial value when localStorage is empty', () => {
    const initialValue = { foo: 'bar' };
    const result = readSnapshot('testKey', initialValue, (data): data is typeof initialValue => {
      return typeof data === 'object' && data !== null && 'foo' in data;
    });
    expect(result.value).toEqual(initialValue);
    expect(result.status).toBe('ready');
    expect(result.error).toBeNull();
  });
  it('readSnapshot returns error when localStorage has invalid data', () => {
    window.localStorage.setItem('testKey', 'invalid json');
    const initialValue = { foo: 'bar' };
    const result = readSnapshot('testKey', initialValue, (data): data is typeof initialValue => {
      return typeof data === 'object' && data !== null && 'foo' in data;
    });
    expect(result.value).toEqual(initialValue);
    expect(result.status).toBe('error');
    expect(result.error).toBeInstanceOf(Error);
  });
  it('isUpdater returns true for a function that updates a value', () => {
    const updater = (prev: string) => prev + ' updated';
    expect(isUpdater(updater)).toBe(true);
  });
  it('isUpdater returns false for a non-function value', () => {
    const nonUpdater = 'not a function';
    expect(isUpdater(nonUpdater)).toBe(false);
  });
  it('setValueCallbackFunction updates the snapshot value correctly', () => {
    const snapshotRef: { current: Snapshot<number> } = {
      current: { value: 0, status: 'ready', error: null },
    };
    const commitSnapshot = vi.fn<(next: Snapshot<number>) => void>();
    setValueCallbackFunction(5, 'testKey', commitSnapshot, snapshotRef);
    expect(commitSnapshot).toHaveBeenCalledWith({ value: 5, status: 'ready', error: null });
  });
  it('parseAndValidateCallbackFunction throws for invalid JSON', () => {
    const fallback = { foo: 'bar' };
    const validateRef = {
      current: (data: unknown): data is typeof fallback =>
        typeof data === 'object' && data !== null && 'foo' in data,
    };

    expect(() =>
      parseAndValidateCallbackFunction('invalid json', fallback, 'testKey', validateRef),
    ).toThrow();
  });
  it('parseAndValidateCallbackFunction throws for an invalid data structure', () => {
    const fallback = { foo: 'bar' };
    const validJson = JSON.stringify({ notFoo: 'baz' });
    const validateRef = {
      current: (data: unknown): data is typeof fallback =>
        typeof data === 'object' && data !== null && 'foo' in data,
    };

    expect(() =>
      parseAndValidateCallbackFunction(validJson, fallback, 'testKey', validateRef),
    ).toThrow('Invalid data schema');
  });
  it('useLocalStorage initializes with the correct value and status', () => {
    const initialValue = { foo: 'bar' };
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [value, , , , status] = result.current;
    expect(value).toEqual(initialValue);
    expect(status).toBe('ready');
  });
  it('useLocalStorage updates the value correctly', () => {
    const initialValue = { foo: 'bar' };
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [, setValue] = result.current;
    act(() => {
      setValue({ foo: 'baz' });
    });
    const [value] = result.current;
    expect(value).toEqual({ foo: 'baz' });
  });
  it('useLocalStorage handles errors correctly', () => {
    const initialValue = { foo: 'bar' };
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [, setValue] = result.current;
    act(() => {
      setValue(() => {
        throw new Error('Updater failed');
      });
    });
    const [, , error] = result.current;
    expect(error).toBeInstanceOf(Error);
  });
  it('useLocalStorage retries correctly after an error', () => {
    const initialValue = { foo: 'bar' };
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [, setValue, , retry] = result.current;
    act(() => {
      setValue(() => {
        throw new Error('Updater failed');
      });
    });
    act(() => {
      retry();
    });
    const [value, , error, , status] = result.current;
    expect(value).toEqual(initialValue);
    expect(status).toBe('ready');
    expect(error).toBeNull();
  });
  it('useLocalStorage reloads the value when its key changes', () => {
    const initialValue = { foo: 'fallback' };
    window.localStorage.setItem('first-key', JSON.stringify({ foo: 'first' }));
    window.localStorage.setItem('second-key', JSON.stringify({ foo: 'second' }));
    const validate = (data: unknown): data is typeof initialValue =>
      typeof data === 'object' && data !== null && 'foo' in data;

    const { result, rerender } = renderHook(
      ({ storageKey }: { storageKey: string }) =>
        useLocalStorage(storageKey, initialValue, validate),
      { initialProps: { storageKey: 'first-key' } },
    );

    expect(result.current[0]).toEqual({ foo: 'first' });
    rerender({ storageKey: 'second-key' });
    expect(result.current[0]).toEqual({ foo: 'second' });
  });

  it('useLocalStorage removes the previous storage listener on key changes and unmount', () => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const initialValue = { foo: 'bar' };
    const validate = (data: unknown): data is typeof initialValue =>
      typeof data === 'object' && data !== null && 'foo' in data;

    const { rerender, unmount } = renderHook(
      ({ storageKey }: { storageKey: string }) =>
        useLocalStorage(storageKey, initialValue, validate),
      { initialProps: { storageKey: 'first-key' } },
    );
    const firstListener = addListener.mock.calls.find(
      ([eventName]) => eventName === 'storage',
    )?.[1];

    rerender({ storageKey: 'second-key' });
    expect(removeListener).toHaveBeenCalledWith('storage', firstListener);

    const secondListener = addListener.mock.calls
      .filter(([eventName]) => eventName === 'storage')
      .at(-1)?.[1];
    unmount();
    expect(removeListener).toHaveBeenCalledWith('storage', secondListener);
  });

  it('useLocalStorage returns the correct tuple structure', () => {
    const initialValue = { foo: 'bar' };
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    expect(Array.isArray(result.current)).toBe(true);
    expect(result.current.length).toBe(5);
  });
  it('useLocalStorage handles valid JSON correctly', () => {
    const initialValue = { foo: 'bar' };
    window.localStorage.setItem('testKey', JSON.stringify({ foo: 'baz' }));
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [value] = result.current;
    expect(value).toEqual({ foo: 'baz' });
  });
  it('useLocalStorage synchronizes a matching cross-tab storage event', () => {
    const initialValue = { foo: 'initial' };
    const validate = (data: unknown): data is typeof initialValue =>
      typeof data === 'object' && data !== null && 'foo' in data;
    const { result } = renderHook(() => useLocalStorage('testKey', initialValue, validate));

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'testKey',
          newValue: JSON.stringify({ foo: 'updated in another tab' }),
          storageArea: window.localStorage,
        }),
      );
    });

    expect(result.current[0]).toEqual({ foo: 'updated in another tab' });
    expect(result.current[2]).toBeNull();
    expect(result.current[4]).toBe('ready');
  });

  it('useLocalStorage ignores unrelated storage keys and storage areas', () => {
    const initialValue = { foo: 'initial' };
    const validate = (data: unknown): data is typeof initialValue =>
      typeof data === 'object' && data !== null && 'foo' in data;
    const { result } = renderHook(() => useLocalStorage('testKey', initialValue, validate));

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'otherKey',
          newValue: JSON.stringify({ foo: 'unrelated key' }),
          storageArea: window.localStorage,
        }),
      );
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'testKey',
          newValue: JSON.stringify({ foo: 'session value' }),
          storageArea: window.sessionStorage,
        }),
      );
    });

    expect(result.current[0]).toEqual(initialValue);
  });

  it('useLocalStorage restores its fallback when its key is removed in another tab', () => {
    const initialValue = { foo: 'fallback' };
    window.localStorage.setItem('testKey', JSON.stringify({ foo: 'stored' }));
    const validate = (data: unknown): data is typeof initialValue =>
      typeof data === 'object' && data !== null && 'foo' in data;
    const { result } = renderHook(() => useLocalStorage('testKey', initialValue, validate));

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'testKey',
          newValue: null,
          storageArea: window.localStorage,
        }),
      );
    });

    expect(result.current[0]).toEqual(initialValue);
    expect(result.current[2]).toBeNull();
  });

  it('useLocalStorage reports invalid cross-tab data without replacing the current value', () => {
    const initialValue = { foo: 'initial' };
    const validate = (data: unknown): data is typeof initialValue =>
      typeof data === 'object' && data !== null && 'foo' in data;
    const { result } = renderHook(() => useLocalStorage('testKey', initialValue, validate));

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'testKey',
          newValue: JSON.stringify({ notFoo: 'invalid' }),
          storageArea: window.localStorage,
        }),
      );
    });

    expect(result.current[0]).toEqual(initialValue);
    expect(result.current[2]).toBeInstanceOf(Error);
    expect(result.current[4]).toBe('error');
  });

  it('useLocalStorage handles invalid JSON correctly', () => {
    const initialValue = { foo: 'bar' };
    window.localStorage.setItem('testKey', 'invalid json');
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [value, , error] = result.current;
    expect(value).toEqual(initialValue);
    expect(error).toBeInstanceOf(Error);
  });
  it('useLocalStorage handles invalid data structure correctly', () => {
    const initialValue = { foo: 'bar' };
    window.localStorage.setItem('testKey', JSON.stringify({ notFoo: 'baz' }));
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [value, , error] = result.current;
    expect(value).toEqual(initialValue);
    expect(error).toBeInstanceOf(Error);
  });
  it('useLocalStorage handles retry after invalid data structure correctly', () => {
    const initialValue = { foo: 'bar' };
    window.localStorage.setItem('testKey', JSON.stringify({ notFoo: 'baz' }));
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [, setValue, , retry] = result.current;
    act(() => {
      setValue(() => {
        throw new Error('Updater failed');
      });
    });
    window.localStorage.setItem('testKey', JSON.stringify({ foo: 'baz' }));
    act(() => {
      retry();
    });
    const [value, , error] = result.current;
    expect(value).toEqual({ foo: 'baz' });
    expect(error).toBeNull();
  });
  it('useLocalStorage handles retry after valid data structure correctly', () => {
    const initialValue = { foo: 'bar' };
    window.localStorage.setItem('testKey', JSON.stringify({ foo: 'baz' }));
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [, setValue, , retry] = result.current;
    act(() => {
      setValue(() => {
        throw new Error('Updater failed');
      });
    });
    act(() => {
      retry();
    });
    const [value, , error] = result.current;
    expect(value).toEqual({ foo: 'baz' });
    expect(error).toBeNull();
  });
  it('useLocalStorage handles retry after valid JSON correctly', () => {
    const initialValue = { foo: 'bar' };
    window.localStorage.setItem('testKey', JSON.stringify({ foo: 'baz' }));
    const { result } = renderHook(() =>
      useLocalStorage('testKey', initialValue, (data): data is typeof initialValue => {
        return typeof data === 'object' && data !== null && 'foo' in data;
      }),
    );
    const [, setValue, , retry] = result.current;
    act(() => {
      setValue(() => {
        throw new Error('Updater failed');
      });
    });
    act(() => {
      retry();
    });
    const [value, , error] = result.current;
    expect(value).toEqual({ foo: 'baz' });
    expect(error).toBeNull();
  });
});
