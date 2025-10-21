/**
 * useExpenses hook for Personal Expense Tracker
 * React hook for managing expense operations with state management
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { Expense, ExpenseFormData, ExpenseCategory, ExpenseSummary } from '../types/expense';
import { ExpenseService } from '../server/services/expenseService';
import { ExpenseModel } from '../server/models/Expense';
import { EXPENSES_UPDATED_EVENT } from '../utils/storage';

/**
 * Hook result interface
 */
export interface UseExpensesResult {
  /** Array of all expenses */
  expenses: Expense[];
  /** Expense summary data for dashboard */
  summary: ExpenseSummary;
  /** Whether data is loading */
  isLoading: boolean;
  /** Any error that occurred */
  error: Error | null;
  /** Create new expense */
  createExpense: (formData: ExpenseFormData) => Promise<Expense>;
  /** Update existing expense */
  updateExpense: (id: string, formData: ExpenseFormData) => Promise<Expense>;
  /** Delete expense */
  deleteExpense: (id: string) => Promise<void>;
  /** Delete expense with optimistic UI update */
  deleteExpenseOptimistic: (id: string) => Promise<void>;
  /** Get expense by ID */
  getExpenseById: (id: string) => Promise<Expense | null>;
  /** Search expenses */
  searchExpenses: (query: string, category?: ExpenseCategory) => Promise<Expense[]>;
  /** Refresh data from storage */
  refresh: () => Promise<void>;
  /** Clear all data */
  clearAllData: () => Promise<void>;
  /** Get expenses for current month */
  getCurrentMonthExpenses: () => Promise<Expense[]>;
  /** Get total spending */
  getTotalSpending: (startDate?: string, endDate?: string) => Promise<number>;
}

/**
 * Calculates expense summary from expense array
 */
function calculateSummary(expenses: Expense[]): ExpenseSummary {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // Filter current month expenses
  const currentMonthExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth &&
           expenseDate.getFullYear() === currentYear;
  });

  // Calculate category breakdown
  const categoryBreakdown = {} as Record<ExpenseCategory, number>;
  Object.values(ExpenseCategory).forEach(category => {
    categoryBreakdown[category] = 0;
  });

  expenses.forEach(expense => {
    categoryBreakdown[expense.category] += expense.amount;
  });

  // Get recent expenses (last 5)
  const sortedExpenses = [...expenses].sort(ExpenseModel.compareByDateDesc);
  const recentExpenses = sortedExpenses.slice(0, 5);

  return {
    totalAmount: ExpenseModel.calculateTotal(expenses),
    monthlyTotal: ExpenseModel.calculateTotal(currentMonthExpenses),
    categoryBreakdown,
    recentExpenses,
    expenseCount: expenses.length
  };
}

/**
 * Main useExpenses hook
 */
export function useExpenses(): UseExpensesResult {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary>({
    totalAmount: 0,
    monthlyTotal: 0,
    categoryBreakdown: {} as Record<ExpenseCategory, number>,
    recentExpenses: [],
    expenseCount: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Updates summary when expenses change
   */
  const updateSummary = useCallback((expenseList: Expense[]) => {
    const newSummary = calculateSummary(expenseList);
    setSummary(newSummary);
  }, []);

  /**
   * Loads all expenses from storage
   */
  const loadExpenses = useCallback(async () => {
    try {
      setError(null);
      const loadedExpenses = await ExpenseService.getExpenses();
      setExpenses(loadedExpenses);
      updateSummary(loadedExpenses);
    } catch (err) {
      console.error('Failed to load expenses:', err);
      setError(err as Error);
    }
  }, [updateSummary]);

  /**
   * Creates a new expense
   */
  const createExpense = useCallback(async (formData: ExpenseFormData): Promise<Expense> => {
    try {
      setError(null);
      const newExpense = await ExpenseService.createExpense(formData);

      // Update local state
      const updatedExpenses = [newExpense, ...expenses];
      setExpenses(updatedExpenses);
      updateSummary(updatedExpenses);

      return newExpense;
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, [expenses, updateSummary]);

  /**
   * Updates an existing expense
   */
  const updateExpense = useCallback(async (id: string, formData: ExpenseFormData): Promise<Expense> => {
    try {
      setError(null);
      const updatedExpense = await ExpenseService.updateExpense(id, formData);

      // Update local state
      const updatedExpenses = expenses.map(expense =>
        expense.id === id ? updatedExpense : expense
      );
      setExpenses(updatedExpenses);
      updateSummary(updatedExpenses);

      return updatedExpense;
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, [expenses, updateSummary]);

  /**
   * Deletes an expense
   */
  const deleteExpense = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null);
      await ExpenseService.deleteExpense(id);

      // Update local state
      const updatedExpenses = expenses.filter(expense => expense.id !== id);
      setExpenses(updatedExpenses);
      updateSummary(updatedExpenses);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, [expenses, updateSummary]);

  /**
   * Deletes an expense with optimistic UI update
   */
  const deleteExpenseOptimistic = useCallback(async (id: string): Promise<void> => {
    // Store original state for rollback
    const originalExpenses = [...expenses];
    const originalSummary = { ...summary };

    try {
      setError(null);

      // Optimistically update UI immediately
      const updatedExpenses = expenses.filter(expense => expense.id !== id);
      setExpenses(updatedExpenses);
      updateSummary(updatedExpenses);

      // Perform actual deletion
      await ExpenseService.deleteExpense(id);
    } catch (err) {
      // Rollback on error
      setExpenses(originalExpenses);
      setSummary(originalSummary);

      const error = err as Error;
      setError(error);
      throw error;
    }
  }, [expenses, summary, updateSummary]);

  /**
   * Gets expense by ID
   */
  const getExpenseById = useCallback(async (id: string): Promise<Expense | null> => {
    try {
      setError(null);
      return await ExpenseService.getExpenseById(id);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, []);

  /**
   * Searches expenses
   */
  const searchExpenses = useCallback(async (query: string, category?: ExpenseCategory): Promise<Expense[]> => {
    try {
      setError(null);
      return await ExpenseService.searchExpenses(query, category);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, []);

  /**
   * Refreshes data from storage
   */
  const refresh = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    await loadExpenses();
    setIsLoading(false);
  }, [loadExpenses]);
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleExternalUpdate = () => {
      void loadExpenses();
    };

    window.addEventListener(EXPENSES_UPDATED_EVENT, handleExternalUpdate);
    window.addEventListener('storage', handleExternalUpdate);

    return () => {
      window.removeEventListener(EXPENSES_UPDATED_EVENT, handleExternalUpdate);
      window.removeEventListener('storage', handleExternalUpdate);
    };
  }, [loadExpenses]);

  /**
   * Clears all expense data
   */
  const clearAllData = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      const { clearAllData } = await import('../utils/storage');
      clearAllData();

      // Reset local state
      setExpenses([]);
      updateSummary([]);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, [updateSummary]);

  /**
   * Gets current month expenses
   */
  const getCurrentMonthExpenses = useCallback(async (): Promise<Expense[]> => {
    try {
      setError(null);
      return await ExpenseService.getCurrentMonthExpenses();
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, []);

  /**
   * Gets total spending for date range
   */
  const getTotalSpending = useCallback(async (startDate?: string, endDate?: string): Promise<number> => {
    try {
      setError(null);
      return await ExpenseService.getTotalSpending(startDate, endDate);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, []);

  // Initial load
  useEffect(() => {
    let mounted = true;

    const initialLoad = async () => {
      try {
        await loadExpenses();
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initialLoad();

    return () => {
      mounted = false;
    };
  }, [loadExpenses]);

  return {
    expenses,
    summary,
    isLoading,
    error,
    createExpense,
    updateExpense,
    deleteExpense,
    deleteExpenseOptimistic,
    getExpenseById,
    searchExpenses,
    refresh,
    clearAllData,
    getCurrentMonthExpenses,
    getTotalSpending
  };
}

/**
 * Hook for managing a single expense (for edit forms)
 */
export function useExpense(id: string | null) {
  const [expense, setExpense] = useState<Expense | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const loadExpense = useCallback(async (expenseId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const loadedExpense = await ExpenseService.getExpenseById(expenseId);
      setExpense(loadedExpense);
    } catch (err) {
      const error = err as Error;
      setError(error);
      setExpense(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      loadExpense(id);
    } else {
      setExpense(null);
      setError(null);
      setIsLoading(false);
    }
  }, [id, loadExpense]);

  return {
    expense,
    isLoading,
    error,
    reload: () => id ? loadExpense(id) : Promise.resolve()
  };
}

/**
 * Hook for expense statistics and aggregations
 */
export function useExpenseStats() {
  const [stats, setStats] = useState({
    totalSpending: 0,
    monthlyAverage: 0,
    categoryBreakdown: {} as Record<ExpenseCategory, number>,
    topCategories: [] as { category: ExpenseCategory; amount: number; percentage: number }[],
    recentTrend: 'stable' as 'increasing' | 'decreasing' | 'stable'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const calculateStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [allExpenses, categoryBreakdown] = await Promise.all([
        ExpenseService.getExpenses(),
        ExpenseService.getCategoryBreakdown()
      ]);

      const totalSpending = ExpenseModel.calculateTotal(allExpenses);

      // Calculate monthly average (rough estimate)
      const monthsWithExpenses = new Set(
        allExpenses.map(exp => {
          const date = new Date(exp.date);
          return `${date.getFullYear()}-${date.getMonth()}`;
        })
      ).size;

      const monthlyAverage = monthsWithExpenses > 0 ? totalSpending / monthsWithExpenses : 0;

      // Top categories
      const topCategories = Object.entries(categoryBreakdown)
        .map(([category, amount]) => ({
          category: category as ExpenseCategory,
          amount,
          percentage: totalSpending > 0 ? (amount / totalSpending) * 100 : 0
        }))
        .sort((a, b) => b.amount - a.amount);

      // Recent trend (simplified)
      const recentExpenses = allExpenses.slice(0, 10);
      const olderExpenses = allExpenses.slice(10, 20);
      const recentTotal = ExpenseModel.calculateTotal(recentExpenses);
      const olderTotal = ExpenseModel.calculateTotal(olderExpenses);

      let recentTrend: 'increasing' | 'decreasing' | 'stable' = 'stable';
      if (recentTotal > olderTotal * 1.1) {
        recentTrend = 'increasing';
      } else if (recentTotal < olderTotal * 0.9) {
        recentTrend = 'decreasing';
      }

      setStats({
        totalSpending,
        monthlyAverage,
        categoryBreakdown,
        topCategories,
        recentTrend
      });
    } catch (err) {
      const error = err as Error;
      setError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    calculateStats();
  }, [calculateStats]);

  return {
    stats,
    isLoading,
    error,
    refresh: calculateStats
  };
}
