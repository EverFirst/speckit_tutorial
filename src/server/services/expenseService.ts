/**
 * Expense service for Personal Expense Tracker
 * Business logic for expense CRUD operations
 */

import { Expense, ExpenseFormData, ExpenseCategory } from '../../types/expense';
import { ExpenseModel } from '../models/Expense';
import { getStorageData, setStorageData } from '../../utils/storage';
import { NotFoundError, ValidationError, StorageError } from '../../utils/errors';

/**
 * Service class for expense operations
 */
export class ExpenseService {
  /**
   * Creates a new expense from form data
   *
   * @param formData - Validated form data
   * @returns Promise resolving to the created expense
   * @throws ValidationError if form data is invalid
   * @throws StorageError if storage operation fails
   */
  static async createExpense(formData: ExpenseFormData): Promise<Expense> {
    try {
      // Create expense entity from form data (includes validation)
      const newExpense = ExpenseModel.createFromFormData(formData);

      // Get current storage data
      const storageData = getStorageData();

      // Add new expense to the list
      const updatedExpenses = [...storageData.expenses, newExpense];

      // Save updated data
      setStorageData({
        ...storageData,
        expenses: updatedExpenses
      });

      return newExpense;
    } catch (error) {
      if (error instanceof ValidationError || error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to create expense',
        'CREATION_FAILED',
        undefined,
        'createExpense'
      );
    }
  }

  /**
   * Retrieves all expenses with optional sorting and filtering
   *
   * @param sortBy - Sort order
   * @param limit - Maximum number of records to return
   * @param offset - Number of records to skip
   * @returns Promise resolving to array of expenses
   */
  static async getExpenses(
    sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' = 'date-desc',
    limit?: number,
    offset: number = 0
  ): Promise<Expense[]> {
    try {
      const storageData = getStorageData();
      let expenses = [...storageData.expenses];

      // Sort expenses
      switch (sortBy) {
        case 'date-desc':
          expenses.sort(ExpenseModel.compareByDateDesc);
          break;
        case 'date-asc':
          expenses.sort((a, b) => -ExpenseModel.compareByDateDesc(a, b));
          break;
        case 'amount-desc':
          expenses.sort(ExpenseModel.compareByAmountDesc);
          break;
        case 'amount-asc':
          expenses.sort((a, b) => -ExpenseModel.compareByAmountDesc(a, b));
          break;
      }

      // Apply pagination
      if (limit !== undefined) {
        expenses = expenses.slice(offset, offset + limit);
      } else if (offset > 0) {
        expenses = expenses.slice(offset);
      }

      return expenses;
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to retrieve expenses',
        'RETRIEVAL_FAILED',
        undefined,
        'getExpenses'
      );
    }
  }

  /**
   * Retrieves a single expense by ID
   *
   * @param id - Unique expense identifier
   * @returns Promise resolving to expense record or null if not found
   */
  static async getExpenseById(id: string): Promise<Expense | null> {
    try {
      const storageData = getStorageData();
      const expense = storageData.expenses.find(exp => exp.id === id);
      return expense || null;
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to retrieve expense',
        'RETRIEVAL_FAILED',
        undefined,
        'getExpenseById'
      );
    }
  }

  /**
   * Updates an existing expense record
   *
   * @param id - Unique expense identifier
   * @param formData - Updated form data
   * @returns Promise resolving to updated expense record
   * @throws ValidationError if form data is invalid
   * @throws NotFoundError if expense ID doesn't exist
   * @throws StorageError if storage operation fails
   */
  static async updateExpense(id: string, formData: ExpenseFormData): Promise<Expense> {
    try {
      const storageData = getStorageData();
      const existingExpenseIndex = storageData.expenses.findIndex(exp => exp.id === id);

      if (existingExpenseIndex === -1) {
        throw new NotFoundError(
          `Expense with ID ${id} not found`,
          'expense',
          id,
          'updateExpense'
        );
      }

      const existingExpense = storageData.expenses[existingExpenseIndex];

      // Create updated expense from form data
      const updatedExpense = ExpenseModel.updateFromFormData(existingExpense, formData);

      // Update the expense in the array
      const updatedExpenses = [...storageData.expenses];
      updatedExpenses[existingExpenseIndex] = updatedExpense;

      // Save updated data
      setStorageData({
        ...storageData,
        expenses: updatedExpenses
      });

      return updatedExpense;
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError || error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to update expense',
        'UPDATE_FAILED',
        undefined,
        'updateExpense'
      );
    }
  }

  /**
   * Deletes an expense record
   *
   * @param id - Unique expense identifier
   * @returns Promise resolving to boolean indicating success
   * @throws NotFoundError if expense ID doesn't exist
   * @throws StorageError if storage operation fails
   */
  static async deleteExpense(id: string): Promise<boolean> {
    try {
      const storageData = getStorageData();
      const existingExpenseIndex = storageData.expenses.findIndex(exp => exp.id === id);

      if (existingExpenseIndex === -1) {
        throw new NotFoundError(
          `Expense with ID ${id} not found`,
          'expense',
          id,
          'deleteExpense'
        );
      }

      // Remove the expense from the array
      const updatedExpenses = storageData.expenses.filter(exp => exp.id !== id);

      // Save updated data
      setStorageData({
        ...storageData,
        expenses: updatedExpenses
      });

      return true;
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to delete expense',
        'DELETE_FAILED',
        undefined,
        'deleteExpense'
      );
    }
  }

  /**
   * Searches expenses by description or category
   *
   * @param query - Search query string
   * @param category - Optional category filter
   * @returns Promise resolving to matching expense records
   */
  static async searchExpenses(query: string, category?: ExpenseCategory): Promise<Expense[]> {
    try {
      const storageData = getStorageData();
      let expenses = storageData.expenses;

      // Filter by category if specified
      if (category) {
        expenses = expenses.filter(expense => expense.category === category);
      }

      // Filter by search query
      if (query.trim()) {
        const searchTerm = query.toLowerCase().trim();
        expenses = expenses.filter(expense => {
          const description = expense.description?.toLowerCase() || '';
          const categoryName = ExpenseModel.getCategoryDisplayName(expense.category).toLowerCase();
          const amount = expense.amount.toString();

          return description.includes(searchTerm) ||
                 categoryName.includes(searchTerm) ||
                 amount.includes(searchTerm);
        });
      }

      // Sort by relevance (newest first)
      expenses.sort(ExpenseModel.compareByDateDesc);

      return expenses;
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to search expenses',
        'SEARCH_FAILED',
        undefined,
        'searchExpenses'
      );
    }
  }

  /**
   * Gets expenses filtered by date range
   *
   * @param startDate - Start date (ISO string)
   * @param endDate - End date (ISO string)
   * @returns Promise resolving to expenses in date range
   */
  static async getExpensesByDateRange(startDate: string, endDate: string): Promise<Expense[]> {
    try {
      const storageData = getStorageData();
      const start = new Date(startDate);
      const end = new Date(endDate);

      const expenses = storageData.expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= start && expenseDate <= end;
      });

      expenses.sort(ExpenseModel.compareByDateDesc);
      return expenses;
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to retrieve expenses by date range',
        'DATE_RANGE_FAILED',
        undefined,
        'getExpensesByDateRange'
      );
    }
  }

  /**
   * Gets expenses for the current month
   *
   * @returns Promise resolving to current month's expenses
   */
  static async getCurrentMonthExpenses(): Promise<Expense[]> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return this.getExpensesByDateRange(
      startOfMonth.toISOString().split('T')[0],
      endOfMonth.toISOString().split('T')[0]
    );
  }

  /**
   * Gets expenses grouped by category
   *
   * @returns Promise resolving to expenses grouped by category
   */
  static async getExpensesByCategory(): Promise<Record<ExpenseCategory, Expense[]>> {
    try {
      const expenses = await this.getExpenses();
      return ExpenseModel.groupByCategory(expenses);
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to group expenses by category',
        'GROUPING_FAILED',
        undefined,
        'getExpensesByCategory'
      );
    }
  }

  /**
   * Calculates total spending for a given period
   *
   * @param startDate - Start date (ISO string)
   * @param endDate - End date (ISO string)
   * @returns Promise resolving to total amount
   */
  static async getTotalSpending(startDate?: string, endDate?: string): Promise<number> {
    try {
      let expenses: Expense[];

      if (startDate && endDate) {
        expenses = await this.getExpensesByDateRange(startDate, endDate);
      } else {
        expenses = await this.getExpenses();
      }

      return ExpenseModel.calculateTotal(expenses);
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate total spending',
        'CALCULATION_FAILED',
        undefined,
        'getTotalSpending'
      );
    }
  }

  /**
   * Gets spending breakdown by category for a given period
   *
   * @param startDate - Start date (ISO string)
   * @param endDate - End date (ISO string)
   * @returns Promise resolving to category breakdown
   */
  static async getCategoryBreakdown(
    startDate?: string,
    endDate?: string
  ): Promise<Record<ExpenseCategory, number>> {
    try {
      let expenses: Expense[];

      if (startDate && endDate) {
        expenses = await this.getExpensesByDateRange(startDate, endDate);
      } else {
        expenses = await this.getExpenses();
      }

      const groupedExpenses = ExpenseModel.groupByCategory(expenses);
      const breakdown = {} as Record<ExpenseCategory, number>;

      Object.entries(groupedExpenses).forEach(([category, categoryExpenses]) => {
        breakdown[category as ExpenseCategory] = ExpenseModel.calculateTotal(categoryExpenses);
      });

      return breakdown;
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate category breakdown',
        'BREAKDOWN_FAILED',
        undefined,
        'getCategoryBreakdown'
      );
    }
  }
}