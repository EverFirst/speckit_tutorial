/**
 * Expense Operations Contract
 *
 * Defines the interface for all expense-related operations in the application.
 * These operations are implemented as client-side functions using localStorage,
 * not as REST API endpoints since no backend is required.
 */

import { Expense, ExpenseCategory, ExpenseFormData, ExpenseSummary } from '../data-model';

/**
 * Core expense CRUD operations
 */
export interface ExpenseOperations {
  /**
   * Create a new expense record
   * @param formData - Validated form data for the new expense
   * @returns Promise resolving to the created expense with generated ID and timestamps
   * @throws ValidationError if form data is invalid
   * @throws StorageError if localStorage quota exceeded
   */
  createExpense(formData: ExpenseFormData): Promise<Expense>;

  /**
   * Retrieve all expense records
   * @param sortBy - Sort order: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'
   * @param limit - Maximum number of records to return (for pagination)
   * @param offset - Number of records to skip (for pagination)
   * @returns Promise resolving to array of expenses in specified order
   */
  getExpenses(
    sortBy?: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc',
    limit?: number,
    offset?: number
  ): Promise<Expense[]>;

  /**
   * Retrieve a single expense by ID
   * @param id - Unique expense identifier
   * @returns Promise resolving to expense record or null if not found
   */
  getExpenseById(id: string): Promise<Expense | null>;

  /**
   * Update an existing expense record
   * @param id - Unique expense identifier
   * @param formData - Updated form data
   * @returns Promise resolving to updated expense record
   * @throws ValidationError if form data is invalid
   * @throws NotFoundError if expense ID doesn't exist
   */
  updateExpense(id: string, formData: ExpenseFormData): Promise<Expense>;

  /**
   * Delete an expense record
   * @param id - Unique expense identifier
   * @returns Promise resolving to boolean indicating success
   * @throws NotFoundError if expense ID doesn't exist
   */
  deleteExpense(id: string): Promise<boolean>;

  /**
   * Get aggregated expense summary for dashboard
   * @param monthFilter - Optional month to filter by (format: 'YYYY-MM')
   * @returns Promise resolving to calculated summary data
   */
  getExpenseSummary(monthFilter?: string): Promise<ExpenseSummary>;

  /**
   * Search expenses by description or category
   * @param query - Search query string
   * @param category - Optional category filter
   * @returns Promise resolving to matching expense records
   */
  searchExpenses(query: string, category?: ExpenseCategory): Promise<Expense[]>;
}

/**
 * Validation operations for expense data
 */
export interface ExpenseValidation {
  /**
   * Validate expense form data
   * @param formData - Form data to validate
   * @returns Validation result with errors if any
   */
  validateExpenseForm(formData: ExpenseFormData): ValidationResult;

  /**
   * Validate amount format and constraints
   * @param amount - Amount string from form input
   * @returns Validation result for amount field
   */
  validateAmount(amount: string): FieldValidationResult;

  /**
   * Validate date format and constraints
   * @param date - Date string from form input
   * @returns Validation result for date field
   */
  validateDate(date: string): FieldValidationResult;

  /**
   * Validate category selection
   * @param category - Category value from form input
   * @returns Validation result for category field
   */
  validateCategory(category: string): FieldValidationResult;
}

/**
 * LocalStorage management operations
 */
export interface StorageOperations {
  /**
   * Initialize localStorage with default structure
   * @returns Promise resolving when initialization complete
   */
  initializeStorage(): Promise<void>;

  /**
   * Export all expense data as JSON
   * @returns Promise resolving to JSON string of all data
   */
  exportData(): Promise<string>;

  /**
   * Import expense data from JSON
   * @param jsonData - JSON string containing expense data
   * @param mergeMode - 'replace' | 'merge' - whether to replace or merge with existing data
   * @returns Promise resolving to import result summary
   * @throws ValidationError if JSON data is invalid
   */
  importData(jsonData: string, mergeMode: 'replace' | 'merge'): Promise<ImportResult>;

  /**
   * Clear all expense data
   * @returns Promise resolving when data cleared
   */
  clearAllData(): Promise<void>;

  /**
   * Get storage usage statistics
   * @returns Promise resolving to storage usage information
   */
  getStorageInfo(): Promise<StorageInfo>;
}

/**
 * Supporting type definitions for contracts
 */

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
}

export interface FieldValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface ImportResult {
  importedCount: number;
  skippedCount: number;
  errorCount: number;
  errors: string[];
}

export interface StorageInfo {
  totalExpenses: number;
  estimatedSizeBytes: number;
  availableSpaceBytes: number;
  lastUpdated: string;
}

/**
 * Error types for operation failures
 */

export class ValidationError extends Error {
  constructor(
    message: string,
    public field: string,
    public code: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class StorageError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'StorageError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

/**
 * Event types for reactive updates
 */

export interface ExpenseEvents {
  /**
   * Fired when a new expense is created
   */
  expenseCreated: { expense: Expense };

  /**
   * Fired when an expense is updated
   */
  expenseUpdated: { expense: Expense; previousExpense: Expense };

  /**
   * Fired when an expense is deleted
   */
  expenseDeleted: { expenseId: string; deletedExpense: Expense };

  /**
   * Fired when storage data is imported
   */
  dataImported: { importResult: ImportResult };

  /**
   * Fired when all data is cleared
   */
  dataCleared: {};
}