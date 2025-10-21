'use client';

import { useMemo, memo } from 'react';
import { ExpenseSummary, ExpenseCategory } from '@/src/types/expense';
import CategoryBreakdown from './CategoryBreakdown';
import ExpenseCard from './ExpenseCard';
import LoadingSpinner from './LoadingSpinner';
import { formatCurrency } from '@/src/utils/currency';

/**
 * Props for DashboardSummary component
 */
interface DashboardSummaryProps {
  /** Summary data to display */
  summary: ExpenseSummary;
  /** Whether summary is currently loading */
  isLoading?: boolean;
  /** Called when user wants to view all expenses */
  onViewAll?: () => void;
  /** Called when user clicks on category breakdown */
  onCategoryClick?: (category: ExpenseCategory) => void;
  /** Called when user clicks on a recent expense */
  onExpenseClick?: (expenseId: string) => void;
}

/**
 * DashboardSummary Component
 *
 * Displays comprehensive expense summary with totals, category breakdown, and recent expenses
 * Optimized for performance with memoization
 */
const DashboardSummary = memo(function DashboardSummary({
  summary,
  isLoading = false,
  onViewAll,
  onCategoryClick,
  onExpenseClick
}: DashboardSummaryProps) {
  // Memoize expensive calculations
  const monthlyVsTotalRatio = useMemo(() => {
    return summary.totalAmount > 0 ? (summary.monthlyTotal / summary.totalAmount) * 100 : 0;
  }, [summary.totalAmount, summary.monthlyTotal]);

  const averagePerExpense = useMemo(() => {
    return summary.expenseCount > 0 ? summary.totalAmount / summary.expenseCount : 0;
  }, [summary.totalAmount, summary.expenseCount]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner size="large" message="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Spending */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spending</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalAmount)}</p>
              <p className="text-sm text-gray-500 mt-1">
                {summary.expenseCount} {summary.expenseCount === 1 ? 'expense' : 'expenses'}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl" aria-hidden="true">{'💸'}</span><span className="text-2xl" aria-hidden="true">{'💸'}</span>
            </div>
          </div>
        </div>

        {/* This Month */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.monthlyTotal)}</p>
              <p className="text-sm text-gray-500 mt-1">
                {monthlyVsTotalRatio.toFixed(1)}% of total
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl" aria-hidden="true">{'M'}</span>
            </div>
          </div>
        </div>

        {/* Average per Expense */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average per Expense</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(averagePerExpense)}</p>
              <p className="text-sm text-gray-500 mt-1">
                Across all categories
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl" aria-hidden="true">{'%'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdown and Recent Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Spending by Category
            </h3>
            {Object.keys(summary.categoryBreakdown).length > 0 && (
              <span className="text-sm text-gray-500">
                This month
              </span>
            )}
          </div>

          <CategoryBreakdown
            breakdown={summary.categoryBreakdown}
            total={summary.monthlyTotal}
            onCategoryClick={onCategoryClick}
            showPercentages={true}
          />
        </div>

        {/* Recent Expenses */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Expenses
            </h3>
            {summary.recentExpenses.length > 0 && onViewAll && (
              <button
                onClick={onViewAll}
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors"
              >
                View all
              </button>
            )}
          </div>

          {summary.recentExpenses.length > 0 ? (
            <div className="space-y-3">
              {summary.recentExpenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  onClick={onExpenseClick ? () => onExpenseClick(expense.id) : undefined}
                  showActions={false}
                  className="text-sm" // Smaller cards for dashboard
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <span className="text-4xl mb-2 block" aria-hidden="true">{'>'}</span>
              <p className="text-gray-500 mb-2">No expenses yet</p>
              <p className="text-sm text-gray-400">
                Add your first expense to get started
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {summary.expenseCount > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Quick Actions</h4>
              <p className="text-sm text-gray-600">Manage your expenses</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onViewAll}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                View All Expenses
              </button>
              <button
                onClick={() => window.location.href = '/expenses/add'}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Expense
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State Call to Action */}
      {summary.expenseCount === 0 && (
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg text-center">
          <span className="text-4xl mb-3 block" aria-hidden="true">??</span>
          <h4 className="text-lg font-semibold text-blue-900 mb-2">
            Ready to start tracking?
          </h4>
          <p className="text-blue-700 mb-4">
            Add your first expense to see your spending patterns and insights.
          </p>
          <button
            onClick={() => window.location.href = '/expenses/add'}
            className="px-6 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
          >
            Add Your First Expense
          </button>
        </div>
      )}
    </div>
  );
});

export default DashboardSummary;











