/**
 * LocalStorage utility functions for Personal Expense Tracker
 * Provides type-safe localStorage operations with error handling
 */

import { ExpenseStorageData } from '../types/expense';
import { StorageError, DataCorruptionError, StorageErrorCodes } from './errors';
import { validateStorageData } from '../server/models/ValidationSchemas';

export const EXPENSES_UPDATED_EVENT = 'expenses:updated' as const;

let storageCache: ExpenseStorageData | null = null;
let storageCacheRaw: string | null = null;

function cloneStorageData(data: ExpenseStorageData): ExpenseStorageData {
  return {
    ...data,
    expenses: data.expenses.map((expense) => ({ ...expense }))
  };
}

/**
 * Configuration for localStorage operations
 */
const STORAGE_CONFIG = {
  /** Primary storage key for expense data */
  EXPENSE_DATA_KEY: 'expense-tracker-data',
  /** Storage version for migration support */
  CURRENT_VERSION: '1.0.0',
  /** Maximum storage size estimation (5MB) */
  MAX_STORAGE_SIZE: 5 * 1024 * 1024,
  /** Backup key prefix */
  BACKUP_KEY_PREFIX: 'expense-tracker-backup-'
} as const;

/**
 * Checks if localStorage is available and accessible
 */
export function isStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }

    // Test write/read/delete
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, 'test');
    const result = localStorage.getItem(testKey);
    localStorage.removeItem(testKey);

    return result === 'test';
  } catch {
    return false;
  }
}

/**
 * Gets the estimated size of localStorage usage in bytes
 */
export function getStorageSize(): number {
  if (!isStorageAvailable()) return 0;

  let totalSize = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      const value = localStorage.getItem(key) || '';
      totalSize += key.length + value.length;
    }
  }

  // Estimate overhead (UTF-16 encoding)
  return totalSize * 2;
}

/**
 * Gets storage usage information
 */
export function getStorageInfo() {
  const isAvailable = isStorageAvailable();
  const usedSize = getStorageSize();
  const availableSize = STORAGE_CONFIG.MAX_STORAGE_SIZE - usedSize;

  return {
    isAvailable,
    usedSize,
    availableSize,
    maxSize: STORAGE_CONFIG.MAX_STORAGE_SIZE,
    usagePercentage: (usedSize / STORAGE_CONFIG.MAX_STORAGE_SIZE) * 100
  };
}

/**
 * Initializes localStorage with default expense data structure
 */
export function initializeStorage(): ExpenseStorageData {
  if (!isStorageAvailable()) {
    throw new StorageError(
      'LocalStorage is not available',
      StorageErrorCodes.ACCESS_DENIED,
      undefined,
      'initializeStorage'
    );
  }

  const defaultData: ExpenseStorageData = {
    version: STORAGE_CONFIG.CURRENT_VERSION,
    expenses: [],
    lastUpdated: new Date().toISOString()
  };

  try {
    setStorageData(defaultData);
    return cloneStorageData(storageCache ?? defaultData);
  } catch (error) {
    throw new StorageError(
      'Failed to initialize storage',
      StorageErrorCodes.ACCESS_DENIED,
      STORAGE_CONFIG.EXPENSE_DATA_KEY,
      'initializeStorage'
    );
  }
}

/**
 * Safely retrieves and validates expense data from localStorage
 */
export function getStorageData(): ExpenseStorageData {
  if (!isStorageAvailable()) {
    throw new StorageError(
      'LocalStorage is not available',
      StorageErrorCodes.ACCESS_DENIED,
      undefined,
      'getStorageData'
    );
  }

  try {
    const rawData = localStorage.getItem(STORAGE_CONFIG.EXPENSE_DATA_KEY);

    if (!rawData) {
      return initializeStorage();
    }

    if (storageCache && storageCacheRaw === rawData) {
      return cloneStorageData(storageCache);
    }

    let parsedData: unknown;
    try {
      parsedData = JSON.parse(rawData);
    } catch (parseError) {
      throw new DataCorruptionError(
        'Failed to parse storage data',
        'Valid JSON object',
        rawData,
        'getStorageData'
      );
    }

    const validationResult = validateStorageData(parsedData);
    if (!validationResult.success) {
      console.warn('Invalid storage data detected. Resetting to defaults.', validationResult.error);
      return initializeStorage();
    }

    const sanitizedData = validationResult.data;
    const sanitizedString = JSON.stringify(sanitizedData);

    if (sanitizedString !== rawData) {
      setStorageData(sanitizedData);
      return cloneStorageData(sanitizedData);
    }

    storageCache = cloneStorageData(sanitizedData);
    storageCacheRaw = rawData;

    return cloneStorageData(sanitizedData);
  } catch (error) {
    if (error instanceof StorageError || error instanceof DataCorruptionError) {
      throw error;
    }

    throw new StorageError(
      'Failed to retrieve storage data',
      StorageErrorCodes.ACCESS_DENIED,
      STORAGE_CONFIG.EXPENSE_DATA_KEY,
      'getStorageData'
    );
  }
}

/**
 * Safely stores expense data to localStorage with validation
 */
export function setStorageData(data: ExpenseStorageData): void {
  if (!isStorageAvailable()) {
    throw new StorageError(
      'LocalStorage is not available',
      StorageErrorCodes.ACCESS_DENIED,
      undefined,
      'setStorageData'
    );
  }

  // Validate data before storing
  const validationResult = validateStorageData(data);
  if (!validationResult.success) {
    throw new DataCorruptionError(
      'Invalid data structure for storage',
      'ExpenseStorageData',
      data,
      'setStorageData'
    );
  }

  // Update lastUpdated timestamp
  const dataToStore: ExpenseStorageData = {
    ...data,
    lastUpdated: new Date().toISOString()
  };

  try {
    const serializedData = JSON.stringify(dataToStore);

    // Check if serialized data would exceed storage limits
    const estimatedSize = serializedData.length * 2; // UTF-16 estimation
    const storageInfo = getStorageInfo();

    if (estimatedSize > storageInfo.availableSize) {
      throw new StorageError(
        'Storage quota would be exceeded',
        StorageErrorCodes.QUOTA_EXCEEDED,
        STORAGE_CONFIG.EXPENSE_DATA_KEY,
        'setStorageData'
      );
    }

    localStorage.setItem(STORAGE_CONFIG.EXPENSE_DATA_KEY, serializedData);

    storageCache = cloneStorageData(dataToStore);
    storageCacheRaw = serializedData;

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EXPENSES_UPDATED_EVENT, {
        detail: { lastUpdated: dataToStore.lastUpdated }
      }));
    }
  } catch (error) {
    if (error instanceof StorageError) {
      throw error;
    }

    // Check for quota exceeded error
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new StorageError(
        'Storage quota exceeded',
        StorageErrorCodes.QUOTA_EXCEEDED,
        STORAGE_CONFIG.EXPENSE_DATA_KEY,
        'setStorageData'
      );
    }

    throw new StorageError(
      'Failed to store data',
      StorageErrorCodes.SERIALIZATION_FAILED,
      STORAGE_CONFIG.EXPENSE_DATA_KEY,
      'setStorageData'
    );
  }
}

/**
 * Creates a backup of current expense data
 */
export function createBackup(): string {
  try {
    const currentData = getStorageData();
    const backupKey = `${STORAGE_CONFIG.BACKUP_KEY_PREFIX}${Date.now()}`;
    const backupData = JSON.stringify(currentData);

    localStorage.setItem(backupKey, backupData);
    return backupKey;
  } catch (error) {
    throw new StorageError(
      'Failed to create backup',
      StorageErrorCodes.SERIALIZATION_FAILED,
      undefined,
      'createBackup'
    );
  }
}

/**
 * Restores data from a backup
 */
export function restoreFromBackup(backupKey: string): void {
  if (!isStorageAvailable()) {
    throw new StorageError(
      'LocalStorage is not available',
      StorageErrorCodes.ACCESS_DENIED,
      undefined,
      'restoreFromBackup'
    );
  }

  try {
    const backupData = localStorage.getItem(backupKey);
    if (!backupData) {
      throw new StorageError(
        'Backup not found',
        StorageErrorCodes.KEY_NOT_FOUND,
        backupKey,
        'restoreFromBackup'
      );
    }

    const parsedData = JSON.parse(backupData);
    const validationResult = validateStorageData(parsedData);

    if (!validationResult.success) {
      throw new DataCorruptionError(
        'Invalid backup data',
        'ExpenseStorageData',
        parsedData,
        'restoreFromBackup'
      );
    }

    setStorageData(validationResult.data);
  } catch (error) {
    if (error instanceof StorageError || error instanceof DataCorruptionError) {
      throw error;
    }

    throw new StorageError(
      'Failed to restore from backup',
      StorageErrorCodes.DESERIALIZATION_FAILED,
      backupKey,
      'restoreFromBackup'
    );
  }
}

/**
 * Lists available backup keys
 */
export function listBackups(): string[] {
  if (!isStorageAvailable()) return [];

  const backups: string[] = [];
  for (let key in localStorage) {
    if (key.startsWith(STORAGE_CONFIG.BACKUP_KEY_PREFIX)) {
      backups.push(key);
    }
  }

  return backups.sort().reverse(); // Most recent first
}

/**
 * Clears all expense data (including backups)
 */
export function clearAllData(): void {
  if (!isStorageAvailable()) {
    throw new StorageError(
      'LocalStorage is not available',
      StorageErrorCodes.ACCESS_DENIED,
      undefined,
      'clearAllData'
    );
  }

  try {
    // Remove main data
    localStorage.removeItem(STORAGE_CONFIG.EXPENSE_DATA_KEY);

    // Remove all backups
    const backups = listBackups();
    backups.forEach(backupKey => {
      localStorage.removeItem(backupKey);
    });

    storageCache = null;
    storageCacheRaw = null;

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EXPENSES_UPDATED_EVENT, {
        detail: { lastUpdated: new Date().toISOString() }
      }));
    }
  } catch (error) {
    throw new StorageError(
      'Failed to clear data',
      StorageErrorCodes.ACCESS_DENIED,
      undefined,
      'clearAllData'
    );
  }
}

/**
 * Exports all expense data as JSON string
 */
export function exportData(): string {
  try {
    const data = getStorageData();
    return JSON.stringify(data, null, 2);
  } catch (error) {
    throw new StorageError(
      'Failed to export data',
      StorageErrorCodes.SERIALIZATION_FAILED,
      undefined,
      'exportData'
    );
  }
}

/**
 * Imports expense data from JSON string
 */
export function importData(jsonData: string, mergeMode: 'replace' | 'merge' = 'replace'): void {
  try {
    const importedData = JSON.parse(jsonData);
    const validationResult = validateStorageData(importedData);

    if (!validationResult.success) {
      throw new DataCorruptionError(
        'Invalid import data format',
        'ExpenseStorageData',
        importedData,
        'importData'
      );
    }

    if (mergeMode === 'replace') {
      setStorageData(validationResult.data);
    } else {
      // Merge mode: combine expenses from both datasets
      const currentData = getStorageData();
      const mergedData: ExpenseStorageData = {
        ...validationResult.data,
        expenses: [...currentData.expenses, ...validationResult.data.expenses],
        lastUpdated: new Date().toISOString()
      };
      setStorageData(mergedData);
    }
  } catch (error) {
    if (error instanceof StorageError || error instanceof DataCorruptionError) {
      throw error;
    }

    throw new StorageError(
      'Failed to import data',
      StorageErrorCodes.DESERIALIZATION_FAILED,

      undefined,
      'importData'
    );
  }
}













