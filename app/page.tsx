'use client';

import { useExpenses } from '@/src/hooks/useExpenses';
import DashboardSummary from '@/src/components/ui/DashboardSummary';
import { ExpenseCategory } from '@/src/types/expense';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

/**
 * Dashboard Page Component (Home Page)
 *
 * Displays comprehensive expense overview with summary statistics,
 * category breakdown, and recent expenses
 */
export default function Home() {
  const router = useRouter();
  const { summary, isLoading, error, refresh } = useExpenses();

  /**
   * Navigate to all expenses view
   */
  const handleViewAll = useCallback(() => {
    router.push('/expenses');
  }, [router]);

  /**
   * Navigate to category-filtered expenses view
   */
  const handleCategoryClick = useCallback((category: ExpenseCategory) => {
    // For now, navigate to expenses page
    // In the future, this could include category filter
    router.push(`/expenses`);
  }, [router]);

  /**
   * Navigate to specific expense (for editing)
   */
  const handleExpenseClick = useCallback((expenseId: string) => {
    // For now, navigate to expenses list
    // In the future, this could show expense details or edit form
    router.push(`/expenses`);
  }, [router]);

  /**
   * Handle errors with user-friendly messages
   */
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="text-red-600 text-4xl mb-4">⚠️</div>
            <h2 className="text-lg font-semibold text-red-900 mb-2">
              Unable to Load Dashboard
            </h2>
            <p className="text-red-700 mb-4">
              {error.message || 'An unexpected error occurred while loading your expense data.'}
            </p>
            <div className="space-x-3">
              <button
                onClick={() => refresh()}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => router.push('/expenses/add')}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Add Expense
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Expense Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Track your spending and gain insights into your financial habits
              </p>
            </div>

            {/* Header Actions */}
            <div className="flex space-x-3">
              <button
                onClick={() => router.push('/expenses')}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                View All Expenses
              </button>
              <button
                onClick={() => router.push('/expenses/add')}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Expense
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardSummary
          summary={summary}
          isLoading={isLoading}
          onViewAll={handleViewAll}
          onCategoryClick={handleCategoryClick}
          onExpenseClick={handleExpenseClick}
        />

        {/* Footer Information */}
        {summary.expenseCount > 0 && !isLoading && (
          <div className="mt-8 text-center text-sm text-gray-500">
            <p>
              Dashboard updates automatically as you add, edit, or delete expenses.
            </p>
            <p className="mt-1">
              Data is stored locally in your browser and is not shared with any external services.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
