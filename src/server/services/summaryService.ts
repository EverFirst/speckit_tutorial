/**
 * Summary service for Personal Expense Tracker
 * Business logic for dashboard summary calculations
 */

import { ExpenseSummary, ExpenseCategory } from '../../types/expense';
import { ExpenseService } from './expenseService';
import { StorageError } from '../../utils/errors';

/**
 * Service class for expense summary operations
 */
export class SummaryService {
  /**
   * Gets comprehensive expense summary for dashboard
   *
   * @param monthFilter - Optional month to filter by (format: 'YYYY-MM')
   * @returns Promise resolving to calculated summary data
   * @throws StorageError if calculation fails
   */
  static async getExpenseSummary(monthFilter?: string): Promise<ExpenseSummary> {
    try {
      // Get all expenses for total calculations
      const allExpenses = await ExpenseService.getExpenses();

      // Calculate total amount across all expenses
      const totalAmount = await ExpenseService.getTotalSpending();

      // Calculate monthly total
      const monthlyTotal = await this.calculateMonthlyTotal(monthFilter);

      // Calculate category breakdown
      const categoryBreakdown = await this.calculateCategoryBreakdown(monthFilter);

      // Get recent expenses (5 most recent)
      const recentExpenses = await ExpenseService.getExpenses('date-desc', 5);

      return {
        totalAmount,
        monthlyTotal,
        categoryBreakdown,
        recentExpenses,
        expenseCount: allExpenses.length
      };
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate expense summary',
        'SUMMARY_CALCULATION_FAILED',
        undefined,
        'getExpenseSummary'
      );
    }
  }

  /**
   * Calculates monthly total for current or specified month
   *
   * @param monthFilter - Optional month filter (format: 'YYYY-MM')
   * @returns Promise resolving to monthly total amount
   */
  static async calculateMonthlyTotal(monthFilter?: string): Promise<number> {
    try {
      let startDate: string;
      let endDate: string;

      if (monthFilter) {
        // Parse provided month filter
        const [year, month] = monthFilter.split('-');
        const startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endOfMonth = new Date(parseInt(year), parseInt(month), 0);

        startDate = startOfMonth.toISOString().split('T')[0];
        endDate = endOfMonth.toISOString().split('T')[0];
      } else {
        // Use current month
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        startDate = startOfMonth.toISOString().split('T')[0];
        endDate = endOfMonth.toISOString().split('T')[0];
      }

      return await ExpenseService.getTotalSpending(startDate, endDate);
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate monthly total',
        'MONTHLY_TOTAL_FAILED',
        undefined,
        'calculateMonthlyTotal'
      );
    }
  }

  /**
   * Calculates category breakdown for current or specified month
   *
   * @param monthFilter - Optional month filter (format: 'YYYY-MM')
   * @returns Promise resolving to category breakdown
   */
  static async calculateCategoryBreakdown(monthFilter?: string): Promise<Record<ExpenseCategory, number>> {
    try {
      let startDate: string | undefined;
      let endDate: string | undefined;

      if (monthFilter) {
        // Parse provided month filter
        const [year, month] = monthFilter.split('-');
        const startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endOfMonth = new Date(parseInt(year), parseInt(month), 0);

        startDate = startOfMonth.toISOString().split('T')[0];
        endDate = endOfMonth.toISOString().split('T')[0];
      }

      return await ExpenseService.getCategoryBreakdown(startDate, endDate);
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate category breakdown',
        'CATEGORY_BREAKDOWN_FAILED',
        undefined,
        'calculateCategoryBreakdown'
      );
    }
  }

  /**
   * Gets summary for a specific category
   *
   * @param category - Category to get summary for
   * @param monthFilter - Optional month filter (format: 'YYYY-MM')
   * @returns Promise resolving to category-specific summary
   */
  static async getCategorySummary(
    category: ExpenseCategory,
    monthFilter?: string
  ): Promise<{
    totalAmount: number;
    expenseCount: number;
    averageAmount: number;
    monthlyAmount: number;
  }> {
    try {
      // Get all expenses for the category
      const allExpenses = await ExpenseService.searchExpenses('', category);

      // Calculate monthly amount
      let monthlyExpenses = allExpenses;
      if (monthFilter) {
        const [year, month] = monthFilter.split('-');
        const startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endOfMonth = new Date(parseInt(year), parseInt(month), 0);

        const startDate = startOfMonth.toISOString().split('T')[0];
        const endDate = endOfMonth.toISOString().split('T')[0];

        monthlyExpenses = allExpenses.filter(expense => {
          const expenseDate = new Date(expense.date);
          const expenseDateString = expenseDate.toISOString().split('T')[0];
          return expenseDateString >= startDate && expenseDateString <= endDate;
        });
      } else {
        // Current month
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        monthlyExpenses = allExpenses.filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate >= startOfMonth && expenseDate <= endOfMonth;
        });
      }

      const totalAmount = allExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const monthlyAmount = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const averageAmount = allExpenses.length > 0 ? totalAmount / allExpenses.length : 0;

      return {
        totalAmount,
        expenseCount: allExpenses.length,
        averageAmount,
        monthlyAmount
      };
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate category summary',
        'CATEGORY_SUMMARY_FAILED',
        undefined,
        'getCategorySummary'
      );
    }
  }

  /**
   * Gets spending trends for the last N months
   *
   * @param monthCount - Number of months to include (default: 6)
   * @returns Promise resolving to monthly spending trends
   */
  static async getSpendingTrends(monthCount: number = 6): Promise<Array<{
    month: string;
    year: number;
    total: number;
    expenseCount: number;
  }>> {
    try {
      const trends: Array<{
        month: string;
        year: number;
        total: number;
        expenseCount: number;
      }> = [];

      const now = new Date();

      for (let i = 0; i < monthCount; i++) {
        const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthFilter = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`;

        const monthlyTotal = await this.calculateMonthlyTotal(monthFilter);

        // Get expense count for the month
        const startOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
        const endOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);

        const monthlyExpenses = await ExpenseService.getExpensesByDateRange(
          startOfMonth.toISOString().split('T')[0],
          endOfMonth.toISOString().split('T')[0]
        );

        trends.push({
          month: targetDate.toLocaleString('default', { month: 'long' }),
          year: targetDate.getFullYear(),
          total: monthlyTotal,
          expenseCount: monthlyExpenses.length
        });
      }

      return trends.reverse(); // Return oldest to newest
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate spending trends',
        'SPENDING_TRENDS_FAILED',
        undefined,
        'getSpendingTrends'
      );
    }
  }

  /**
   * Gets quick stats for dashboard overview
   *
   * @returns Promise resolving to quick statistics
   */
  static async getQuickStats(): Promise<{
    thisMonth: number;
    lastMonth: number;
    thisWeek: number;
    today: number;
    monthlyChange: number;
    averageDaily: number;
  }> {
    try {
      const now = new Date();

      // This month
      const thisMonth = await this.calculateMonthlyTotal();

      // Last month
      const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthFilter = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`;
      const lastMonth = await this.calculateMonthlyTotal(lastMonthFilter);

      // This week
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);

      const thisWeek = await ExpenseService.getTotalSpending(
        startOfWeek.toISOString().split('T')[0],
        endOfWeek.toISOString().split('T')[0]
      );

      // Today
      const today = await ExpenseService.getTotalSpending(
        now.toISOString().split('T')[0],
        now.toISOString().split('T')[0]
      );

      // Calculate monthly change percentage
      const monthlyChange = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : 0;

      // Calculate average daily spending (based on this month so far)
      const daysInMonth = now.getDate();
      const averageDaily = daysInMonth > 0 ? thisMonth / daysInMonth : 0;

      return {
        thisMonth,
        lastMonth,
        thisWeek,
        today,
        monthlyChange,
        averageDaily
      };
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }

      throw new StorageError(
        'Failed to calculate quick stats',
        'QUICK_STATS_FAILED',
        undefined,
        'getQuickStats'
      );
    }
  }
}