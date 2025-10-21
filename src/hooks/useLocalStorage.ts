/**
 * Generic useLocalStorage hook for Personal Expense Tracker
 * Provides React hook interface for localStorage operations with type safety
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { StorageError, StorageErrorCodes } from '../utils/errors';

/**
 * Configuration options for useLocalStorage hook
 */
interface UseLocalStorageOptions<T> {
  /** Serializer function for storing data */
  serializer?: {
    stringify: (value: T) => string;
    parse: (value: string) => T;
  };
  /** Whether to sync state across multiple tabs/windows */
  syncAcrossTabs?: boolean;
  /** Error handler for storage operations */
  onError?: (error: StorageError) => void;
  /** Success handler for storage operations */
  onSuccess?: (key: string, value: T) => void;
}

/**
 * Result interface for useLocalStorage hook
 */
export interface UseLocalStorageResult<T> {
  /** Current stored value */
  value: T;
  /** Set new value */
  setValue: (value: T | ((prev: T) => T)) => void;
  /** Whether value is loading */
  isLoading: boolean;
  /** Any error that occurred */
  error: StorageError | null;
  /** Remove value from storage */
  remove: () => void;
  /** Refresh value from storage */
  refresh: () => void;
  /** Check if storage is available */
  isStorageAvailable: boolean;
}

/**
 * Default JSON serializer
 */
const defaultSerializer = {
  stringify: JSON.stringify,
  parse: JSON.parse
};

/**
 * Checks if we're in a client-side environment
 */
function isClient(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Checks if localStorage is available
 */
function checkStorageAvailability(): boolean {
  if (!isClient()) return false;

  try {
    const testKey = '__localStorage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generic localStorage hook with React state management
 *
 * @param key - Storage key
 * @param initialValue - Initial value if no stored value exists
 * @param options - Configuration options
 * @returns Hook result with value, setter, and utilities
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: UseLocalStorageOptions<T> = {}
): UseLocalStorageResult<T> {
  const {
    serializer = defaultSerializer,
    syncAcrossTabs = true,
    onError,
    onSuccess
  } = options;

  // State management
  const [value, setInternalValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<StorageError | null>(null);
  const [isStorageAvailable, setIsStorageAvailable] = useState(false);

  /**
   * Safely reads value from localStorage
   */
  const readFromStorage = useCallback((): T => {
    if (!isClient() || !checkStorageAvailability()) {
      return initialValue;
    }

    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return initialValue;
      }

      return serializer.parse(item);
    } catch (parseError) {
      const storageError = new StorageError(
        `Failed to parse value for key "${key}"`,
        StorageErrorCodes.DESERIALIZATION_FAILED,
        key,
        'readFromStorage'
      );

      setError(storageError);
      onError?.(storageError);
      return initialValue;
    }
  }, [key, initialValue, serializer, onError]);

  /**
   * Safely writes value to localStorage
   */
  const writeToStorage = useCallback((valueToStore: T): void => {
    if (!isClient() || !checkStorageAvailability()) {
      const storageError = new StorageError(
        'LocalStorage is not available',
        StorageErrorCodes.ACCESS_DENIED,
        key,
        'writeToStorage'
      );
      setError(storageError);
      onError?.(storageError);
      return;
    }

    try {
      const serializedValue = serializer.stringify(valueToStore);
      localStorage.setItem(key, serializedValue);
      setError(null);
      onSuccess?.(key, valueToStore);
    } catch (serializationError) {
      let storageError: StorageError;

      // Check for quota exceeded error
      if (serializationError instanceof DOMException &&
          serializationError.name === 'QuotaExceededError') {
        storageError = new StorageError(
          'Storage quota exceeded',
          StorageErrorCodes.QUOTA_EXCEEDED,
          key,
          'writeToStorage'
        );
      } else {
        storageError = new StorageError(
          `Failed to serialize value for key "${key}"`,
          StorageErrorCodes.SERIALIZATION_FAILED,
          key,
          'writeToStorage'
        );
      }

      setError(storageError);
      onError?.(storageError);
    }
  }, [key, serializer, onError, onSuccess]);

  /**
   * Sets new value in both state and localStorage
   */
  const setValue = useCallback((newValue: T | ((prev: T) => T)): void => {
    const valueToStore = typeof newValue === 'function'
      ? (newValue as (prev: T) => T)(value)
      : newValue;

    setInternalValue(valueToStore);
    writeToStorage(valueToStore);
  }, [value, writeToStorage]);

  /**
   * Removes value from storage and resets to initial value
   */
  const remove = useCallback((): void => {
    if (!isClient() || !checkStorageAvailability()) {
      const storageError = new StorageError(
        'LocalStorage is not available',
        StorageErrorCodes.ACCESS_DENIED,
        key,
        'remove'
      );
      setError(storageError);
      onError?.(storageError);
      return;
    }

    try {
      localStorage.removeItem(key);
      setInternalValue(initialValue);
      setError(null);
    } catch (removeError) {
      const storageError = new StorageError(
        `Failed to remove key "${key}"`,
        StorageErrorCodes.ACCESS_DENIED,
        key,
        'remove'
      );
      setError(storageError);
      onError?.(storageError);
    }
  }, [key, initialValue, onError]);

  /**
   * Refreshes value from storage
   */
  const refresh = useCallback((): void => {
    setIsLoading(true);
    const storedValue = readFromStorage();
    setInternalValue(storedValue);
    setIsLoading(false);
  }, [readFromStorage]);

  /**
   * Handle storage events for cross-tab synchronization
   */
  const handleStorageChange = useCallback((e: StorageEvent) => {
    if (e.key === key && e.newValue !== null) {
      try {
        const newValue = serializer.parse(e.newValue);
        setInternalValue(newValue);
        setError(null);
      } catch (parseError) {
        const storageError = new StorageError(
          `Failed to parse storage event value for key "${key}"`,
          StorageErrorCodes.DESERIALIZATION_FAILED,
          key,
          'handleStorageChange'
        );
        setError(storageError);
        onError?.(storageError);
      }
    } else if (e.key === key && e.newValue === null) {
      // Key was removed in another tab
      setInternalValue(initialValue);
    }
  }, [key, initialValue, serializer, onError]);

  // Initialize value on mount
  useEffect(() => {
    const storageAvailable = checkStorageAvailability();
    setIsStorageAvailable(storageAvailable);

    if (storageAvailable) {
      const storedValue = readFromStorage();
      setInternalValue(storedValue);
    }

    setIsLoading(false);
  }, [readFromStorage]);

  // Set up storage event listener for cross-tab sync
  useEffect(() => {
    if (!isClient() || !syncAcrossTabs) return;

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [handleStorageChange, syncAcrossTabs]);

  return {
    value,
    setValue,
    isLoading,
    error,
    remove,
    refresh,
    isStorageAvailable
  };
}

/**
 * Specialized hook for boolean values
 */
export function useLocalStorageBoolean(
  key: string,
  initialValue: boolean = false,
  options?: Omit<UseLocalStorageOptions<boolean>, 'serializer'>
): UseLocalStorageResult<boolean> {
  return useLocalStorage(key, initialValue, options);
}

/**
 * Specialized hook for string values
 */
export function useLocalStorageString(
  key: string,
  initialValue: string = '',
  options?: Omit<UseLocalStorageOptions<string>, 'serializer'>
): UseLocalStorageResult<string> {
  return useLocalStorage(key, initialValue, options);
}

/**
 * Specialized hook for number values
 */
export function useLocalStorageNumber(
  key: string,
  initialValue: number = 0,
  options?: Omit<UseLocalStorageOptions<number>, 'serializer'>
): UseLocalStorageResult<number> {
  return useLocalStorage(key, initialValue, options);
}