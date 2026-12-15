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
