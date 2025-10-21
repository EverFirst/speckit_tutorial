/**
 * Expense model class for Personal Expense Tracker
 * Represents a single spending transaction with business logic
 */

import { Expense, ExpenseCategory, ExpenseFormData } from '../../types/expense';
import { generateUUID } from '../../utils/uuid';
import { formatCurrency } from '../../utils/currency';
import { formatDate as formatDateUtil } from '../../utils/date';
import { validateExpenseFormData } from './ValidationSchemas';
import { ValidationError, ValidationErrorCodes } from '../../utils/errors';

/**
 * Expense model class with factory methods and validation
 */
export class ExpenseModel {
  /**
   * Creates a new Expense entity from validated form data
   *
   * @param formData - Validated form data
   * @returns New Expense entity with generated ID and timestamps
   * @throws ValidationError if form data is invalid
   */
  static createFromFormData(formData: ExpenseFormData): Expense {
    // Validate form data
    const validationResult = validateExpenseFormData(formData);
    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      throw new ValidationError(
        firstError.message,
        firstError.path.join('.') || 'unknown',
        ValidationErrorCodes.INVALID_FORMAT,
        formData,
        'createFromFormData'
      );
    }

    const validatedData = validationResult.data;
    const now = new Date().toISOString();

    return {
      id: generateUUID(),
      amount: validatedData.amount,
      date: validatedData.date,
      category: validatedData.category,
      description: validatedData.description || undefined,
      createdAt: now,
      updatedAt: now
    };
  }

  /**
   * Updates an existing expense with new form data
   *
   * @param existingExpense - Current expense entity
   * @param formData - New form data
   * @returns Updated expense entity
   * @throws ValidationError if form data is invalid
   */
  static updateFromFormData(existingExpense: Expense, formData: ExpenseFormData): Expense {
    // Validate form data
    const validationResult = validateExpenseFormData(formData);
    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      throw new ValidationError(
        firstError.message,
        firstError.path.join('.') || 'unknown',
        ValidationErrorCodes.INVALID_FORMAT,
        formData,
        'updateFromFormData'
      );
    }

    const validatedData = validationResult.data;

    return {
      ...existingExpense,
      amount: validatedData.amount,
      date: validatedData.date,
      category: validatedData.category,
      description: validatedData.description || undefined,
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Validates an expense entity structure
   *
   * @param expense - Expense entity to validate
   * @returns True if valid, throws ValidationError if invalid
   */
  static validate(expense: Expense): boolean {
    // Check required fields
    if (!expense.id) {
      throw new ValidationError(
        'Expense ID is required',
        'id',
        ValidationErrorCodes.REQUIRED,
        expense.id,
        'validate'
      );
    }

    if (typeof expense.amount !== 'number' || expense.amount <= 0) {
      throw new ValidationError(
        'Amount must be a positive number',
        'amount',
        ValidationErrorCodes.INVALID_AMOUNT,
        expense.amount,
        'validate'
      );
    }

    if (expense.amount > 99999.99) {
      throw new ValidationError(
        'Amount cannot exceed $99,999.99',
        'amount',
        ValidationErrorCodes.OUT_OF_RANGE,
        expense.amount,
        'validate'
      );
    }

    if (!expense.date) {
      throw new ValidationError(
        'Date is required',
        'date',
        ValidationErrorCodes.REQUIRED,
        expense.date,
        'validate'
      );
    }

    if (!Object.values(ExpenseCategory).includes(expense.category)) {
      throw new ValidationError(
        'Invalid expense category',
        'category',
        ValidationErrorCodes.INVALID_CATEGORY,
        expense.category,
        'validate'
      );
    }

    if (expense.description && expense.description.length > 200) {
      throw new ValidationError(
        'Description cannot exceed 200 characters',
        'description',
        ValidationErrorCodes.TOO_LONG,
        expense.description,
        'validate'
      );
    }

    if (!expense.createdAt || !expense.updatedAt) {
      throw new ValidationError(
        'Timestamps are required',
        'timestamps',
        ValidationErrorCodes.REQUIRED,
        { createdAt: expense.createdAt, updatedAt: expense.updatedAt },
        'validate'
      );
    }

    return true;
  }

  /**
   * Converts expense to form data for editing
   *
   * @param expense - Expense entity
   * @returns Form data representation
   */
  static toFormData(expense: Expense): ExpenseFormData {
    return {
      amount: expense.amount.toFixed(2),
      date: expense.date,
      category: expense.category,
      description: expense.description || ''
    };
  }

  /**
   * Formats expense amount for display
   *
   * @param expense - Expense entity
   * @returns Formatted amount string (e.g., "$123.45")
   */
  static formatAmount(expense: Expense): string {
    return formatCurrency(expense.amount);
  }

  /**
   * Formats expense date for display
   *
   * @param expense - Expense entity
   * @param locale - Locale for formatting (default: 'en-US')
   * @returns Formatted date string
   */
  static formatDate(expense: Expense, locale: string = 'en-US'): string {
    return formatDateUtil(expense.date, {
      locale,
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Gets the display name for an expense category
   *
   * @param category - Expense category
   * @returns Human-readable category name
   */
  static getCategoryDisplayName(category: ExpenseCategory): string {
    const categoryNames = {
      [ExpenseCategory.FOOD]: 'Food & Dining',
      [ExpenseCategory.TRANSPORTATION]: 'Transportation',
      [ExpenseCategory.ENTERTAINMENT]: 'Entertainment',
      [ExpenseCategory.UTILITIES]: 'Utilities',
      [ExpenseCategory.SHOPPING]: 'Shopping',
      [ExpenseCategory.HEALTHCARE]: 'Healthcare',
      [ExpenseCategory.OTHER]: 'Other'
    };

    return categoryNames[category] || category;
  }

  /**
   * Checks if an expense date is in the future
   *
   * @param expense - Expense entity
   * @returns True if expense date is in the future
   */
  static isFutureExpense(expense: Expense): boolean {
    const expenseDate = new Date(expense.date);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    return expenseDate > today;
  }

  /**
   * Checks if an expense is from the current month
   *
   * @param expense - Expense entity
   * @returns True if expense is from current month
   */
  static isCurrentMonth(expense: Expense): boolean {
    const expenseDate = new Date(expense.date);
    const now = new Date();

    return expenseDate.getFullYear() === now.getFullYear() &&
           expenseDate.getMonth() === now.getMonth();
  }

  /**
   * Compares two expenses for sorting by date (newest first)
   *
   * @param a - First expense
   * @param b - Second expense
   * @returns Comparison result
   */
  static compareByDateDesc(a: Expense, b: Expense): number {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  }

  /**
   * Compares two expenses for sorting by amount (highest first)
   *
   * @param a - First expense
   * @param b - Second expense
   * @returns Comparison result
   */
  static compareByAmountDesc(a: Expense, b: Expense): number {
    return b.amount - a.amount;
  }

  /**
   * Groups expenses by category
   *
   * @param expenses - Array of expenses
   * @returns Record of category to expenses array
   */
  static groupByCategory(expenses: Expense[]): Record<ExpenseCategory, Expense[]> {
    const groups = {} as Record<ExpenseCategory, Expense[]>;

    // Initialize all categories
    Object.values(ExpenseCategory).forEach(category => {
      groups[category] = [];
    });

    // Group expenses
    expenses.forEach(expense => {
      groups[expense.category].push(expense);
    });

    return groups;
  }

  /**
   * Calculates total amount for an array of expenses
   *
   * @param expenses - Array of expenses
   * @returns Total amount
   */
  static calculateTotal(expenses: Expense[]): number {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  }
}














