'use client';

import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import PageLayout from '@/src/components/layout/PageLayout';
import ErrorBoundary from '@/src/components/ui/ErrorBoundary';
import DashboardSummary from '@/src/components/ui/DashboardSummary';
import { useExpenses } from '@/src/hooks/useExpenses';
import { ExpenseCategory } from '@/src/types/expense';

export default function DashboardPage() {
  const router = useRouter();
  const { summary, isLoading, error, refresh } = useExpenses();

  const handleViewAll = useCallback(() => {
    router.push('/expenses');
  }, [router]);

  const handleCategoryClick = useCallback((category: ExpenseCategory) => {
    router.push('/expenses');
  }, [router]);

  const handleExpenseClick = useCallback((expenseId: string) => {
    router.push('/expenses');
  }, [router]);

  const headerActions = useMemo(() => (
    <div className="flex gap-3">
      <button
        onClick={() => router.push('/expenses')}
        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
      >
        View All Expenses
      </button>
      <button
        onClick={() => router.push('/expenses/add')}
        className="rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        Add Expense
      </button>
    </div>
  ), [router]);

  const errorContent = (
    <PageLayout
      title="Expense Dashboard"
      description="Track your spending and gain insights into your financial habits."
      actions={headerActions}
    >
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <div className="mb-4 text-4xl text-red-600" aria-hidden="true">
          &#9888;
        </div>
        <h2 className="mb-2 text-lg font-semibold text-red-900">
          Unable to Load Dashboard
        </h2>
        <p className="mb-4 text-sm text-red-700">
          {error?.message || 'An unexpected error occurred while loading your expense data.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => refresh()}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            Try Again
          </button>
          <button
            onClick={() => router.push('/expenses/add')}
            className="rounded-md bg-gray-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700"
          >
            Add Expense
          </button>
        </div>
      </div>
    </PageLayout>
  );

  const defaultContent = (
    <PageLayout
      title="Expense Dashboard"
      description="Track your spending and gain insights into your financial habits."
      actions={headerActions}
    >
      <DashboardSummary
        summary={summary}
        isLoading={isLoading}
        onViewAll={handleViewAll}
        onCategoryClick={handleCategoryClick}
        onExpenseClick={handleExpenseClick}
      />

      {summary.expenseCount > 0 && !isLoading && (
        <div className="text-center text-sm text-gray-500">
          <p>
            Dashboard updates automatically as you add, edit, or delete expenses.
          </p>
          <p className="mt-1">
            Data is stored locally in your browser and is not shared with any external services.
          </p>
        </div>
      )}
    </PageLayout>
  );

  return (
    <ErrorBoundary onReset={() => refresh()}>
      {error ? errorContent : defaultContent}
    </ErrorBoundary>
  );
}
