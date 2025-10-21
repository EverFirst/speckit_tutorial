/**
 * Custom error classes for Personal Expense Tracker
 * Provides specific error types for different failure scenarios
 */

/**
 * Base error class for expense tracker operations
 */
export abstract class ExpenseTrackerError extends Error {
  public readonly timestamp: string;
  public readonly operation?: string;

  constructor(message: string, operation?: string) {
    super(message);
    this.name = this.constructor.name;
    this.timestamp = new Date().toISOString();
    this.operation = operation;

    // Maintains proper stack trace for where error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /**
   * Returns a JSON representation of the error
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      timestamp: this.timestamp,
      operation: this.operation,
      stack: this.stack
    };
  }
}

/**
 * Error thrown when validation fails
 */
export class ValidationError extends ExpenseTrackerError {
  public readonly field: string;
  public readonly code: string;
  public readonly value?: unknown;

  constructor(
    message: string,
    field: string,
    code: string,
    value?: unknown,
    operation?: string
  ) {
    super(message, operation);
    this.field = field;
    this.code = code;
    this.value = value;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      field: this.field,
      code: this.code,
      value: this.value
    };
  }
}

/**
 * Error thrown when localStorage operations fail
 */
export class StorageError extends ExpenseTrackerError {
  public readonly code: string;
  public readonly storageKey?: string;
  public readonly quotaExceeded?: boolean;

  constructor(
    message: string,
    code: string,
    storageKey?: string,
    operation?: string
  ) {
    super(message, operation);
    this.code = code;
    this.storageKey = storageKey;
    this.quotaExceeded = code === 'QUOTA_EXCEEDED';
  }

  toJSON() {
    return {
      ...super.toJSON(),
      code: this.code,
      storageKey: this.storageKey,
      quotaExceeded: this.quotaExceeded
    };
  }
}

/**
 * Error thrown when requested resource is not found
 */
export class NotFoundError extends ExpenseTrackerError {
  public readonly resourceType: string;
  public readonly resourceId?: string;

  constructor(
    message: string,
    resourceType: string,
    resourceId?: string,
    operation?: string
  ) {
    super(message, operation);
    this.resourceType = resourceType;
    this.resourceId = resourceId;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      resourceType: this.resourceType,
      resourceId: this.resourceId
    };
  }
}

/**
 * Error thrown when an operation is attempted in an invalid state
 */
export class InvalidStateError extends ExpenseTrackerError {
  public readonly currentState: string;
  public readonly expectedState: string;

  constructor(
    message: string,
    currentState: string,
    expectedState: string,
    operation?: string
  ) {
    super(message, operation);
    this.currentState = currentState;
    this.expectedState = expectedState;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      currentState: this.currentState,
      expectedState: this.expectedState
    };
  }
}

/**
 * Error thrown when data corruption is detected
 */
export class DataCorruptionError extends ExpenseTrackerError {
  public readonly corruptedData?: unknown;
  public readonly expectedFormat: string;

  constructor(
    message: string,
    expectedFormat: string,
    corruptedData?: unknown,
    operation?: string
  ) {
    super(message, operation);
    this.expectedFormat = expectedFormat;
    this.corruptedData = corruptedData;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      expectedFormat: this.expectedFormat,
      corruptedData: this.corruptedData
    };
  }
}

/**
 * Utility functions for error handling
 */

/**
 * Checks if an error is an instance of ExpenseTrackerError
 */
export function isExpenseTrackerError(error: unknown): error is ExpenseTrackerError {
  return error instanceof ExpenseTrackerError;
}

/**
 * Checks if an error is a validation error
 */
export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

/**
 * Checks if an error is a storage error
 */
export function isStorageError(error: unknown): error is StorageError {
  return error instanceof StorageError;
}

/**
 * Checks if an error is a not found error
 */
export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

/**
 * Checks if a storage error is due to quota being exceeded
 */
export function isQuotaExceededError(error: unknown): boolean {
  return isStorageError(error) && error.quotaExceeded === true;
}

/**
 * Creates a user-friendly error message for display
 */
export function getUserFriendlyErrorMessage(error: unknown): string {
  if (isValidationError(error)) {
    return error.message;
  }

  if (isStorageError(error)) {
    if (error.quotaExceeded) {
      return 'Storage space is full. Please clear some data and try again.';
    }
    return 'Unable to save data. Please try again.';
  }

  if (isNotFoundError(error)) {
    return `${error.resourceType} not found.`;
  }

  if (isExpenseTrackerError(error)) {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
}

/**
 * Error codes for common validation scenarios
 */
export const ValidationErrorCodes = {
  REQUIRED: 'REQUIRED',
  INVALID_FORMAT: 'INVALID_FORMAT',
  OUT_OF_RANGE: 'OUT_OF_RANGE',
  TOO_LONG: 'TOO_LONG',
  TOO_SHORT: 'TOO_SHORT',
  INVALID_DATE: 'INVALID_DATE',
  INVALID_AMOUNT: 'INVALID_AMOUNT',
  INVALID_CATEGORY: 'INVALID_CATEGORY'
} as const;

/**
 * Error codes for storage operations
 */
export const StorageErrorCodes = {
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  ACCESS_DENIED: 'ACCESS_DENIED',
  CORRUPTION_DETECTED: 'CORRUPTION_DETECTED',
  SERIALIZATION_FAILED: 'SERIALIZATION_FAILED',
  DESERIALIZATION_FAILED: 'DESERIALIZATION_FAILED',
  KEY_NOT_FOUND: 'KEY_NOT_FOUND'
} as const;