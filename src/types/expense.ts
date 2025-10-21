/**
 * TypeScript type definitions for the Personal Expense Tracker
 * Based on data-model.md specification
 */

/**
 * Predefined categories for expense classification
 */
export enum ExpenseCategory {
  FOOD = "FOOD",
  TRANSPORTATION = "TRANSPORTATION",
  ENTERTAINMENT = "ENTERTAINMENT",
  UTILITIES = "UTILITIES",
  SHOPPING = "SHOPPING",
  HEALTHCARE = "HEALTHCARE",
  OTHER = "OTHER"
}

/**
 * Core expense entity representing a single spending transaction
 */
export interface Expense {
  /** Unique identifier (UUID v4) */
  id: string;
  /** Monetary amount in USD, positive number with exactly 2 decimal places */
  amount: number;
  /** Date when expense occurred (ISO 8601 date format) */
  date: string;
  /** Required category from predefined list */
  category: ExpenseCategory;
  /** Optional user-provided description, max 200 characters */
  description?: string;
  /** Timestamp when expense was created (ISO 8601 datetime) */
  createdAt: string;
  /** Timestamp when expense was last modified (ISO 8601 datetime) */
  updatedAt: string;
}

/**
 * Input data structure for expense creation/editing forms
 */
export interface ExpenseFormData {
  /** User input for amount (validated before conversion) */
  amount: string;
  /** User input for date (validated before conversion) */
  date: string;
  /** Selected category or empty for validation */
  category: ExpenseCategory | "";
  /** User input for description */
  description: string;
}

/**
 * Aggregated view of expense data for dashboard display
 */
export interface ExpenseSummary {
  /** Sum of all expense amounts */
  totalAmount: number;
  /** Sum of expenses for current month */
  monthlyTotal: number;
  /** Total spent per category */
  categoryBreakdown: Record<ExpenseCategory, number>;
  /** Last 5 expenses by creation date */
  recentExpenses: Expense[];
  /** Total number of recorded expenses */
  expenseCount: number;
}

/**
 * LocalStorage data structure
 */
export interface ExpenseStorageData {
  /** Schema version for future migrations */
  version: string;
  /** Array of all expense records */
  expenses: Expense[];
  /** Last updated timestamp (ISO 8601 datetime) */
  lastUpdated: string;
}