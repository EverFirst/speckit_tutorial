/**
 * Expenses Page for Personal Expense Tracker
 * Main expenses list page with full expense management and delete workflow.
 */

'use client';

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PageLayout from '@/src/components/layout/PageLayout';
import ErrorBoundary from '@/src/components/ui/ErrorBoundary';
import { useExpenses } from '@/src/hooks/useExpenses';
import { Expense } from '@/src/types/expense';
import ExpenseList from '@/src/components/ui/ExpenseList';
import { formatCurrency } from '@/src/utils/currency';
import { formatDate } from '@/src/utils/date';
import { ExpenseModel } from '@/src/server/models/Expense';
import { getUserFriendlyErrorMessage } from '@/src/utils/errors';

export default function ExpensesPage() {
  const router = useRouter();
  const {
    expenses,
    isLoading,
    error,
    deleteExpenseOptimistic,
    refresh
  } = useExpenses();

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deletingExpenseId, setDeletingExpenseId] = useState<string | null>(null);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
    };
  }, []);

  const breadcrumbs = useMemo(() => ([
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Expenses' }
  ]), []);

  const headerActions = useMemo(() => (
    <div className="flex gap-3">
      <button
        onClick={() => router.push('/expenses/add')}
        className="rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        + Add Expense
      </button>
      <button
        onClick={() => refresh()}
        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
      >
        Refresh
      </button>
    </div>
  ), [refresh, router]);

  const mostRecentExpenseDate = useMemo(() => {
    if (expenses.length === 0) {
      return 'N/A';
    }

    const latestTimestamp = Math.max(...expenses.map((exp) => new Date(exp.createdAt).getTime()));
    return formatDate(latestTimestamp);
  }, [expenses]);

  const handleDelete = useCallback(async (expense: Expense) => {
    setDeleteError(null);
    setSuccessMessage(null);
    setDeletingExpenseId(expense.id);

    try {
      await deleteExpenseOptimistic(expense.id);

      const formattedAmount = ExpenseModel.formatAmount(expense);
      const categoryName = ExpenseModel.getCategoryDisplayName(expense.category);
      setSuccessMessage(`Deleted ${formattedAmount} in ${categoryName}.`);

      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
      successTimeoutRef.current = setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err) {
      const friendlyMessage = getUserFriendlyErrorMessage(err);
      setDeleteError(friendlyMessage);
      throw err;
    } finally {
      setDeletingExpenseId(null);
    }
  }, [deleteExpenseOptimistic]);

  const handleEdit = useCallback((expense: Expense) => {
    router.push(`/expenses/add?edit=${expense.id}`);
  }, [router]);

  const handleAddExpense = useCallback(() => {
    router.push('/expenses/add');
  }, [router]);

  const handleRetry = useCallback(() => {
    setDeleteError(null);
    refresh();
  }, [refresh]);

  const clearDeleteError = useCallback(() => {
    setDeleteError(null);
  }, []);

  const clearSuccessMessage = useCallback(() => {
    setSuccessMessage(null);
    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = null;
    }
  }, []);

  const handleBoundaryReset = useCallback(() => {
    setDeleteError(null);
    setSuccessMessage(null);
    refresh();
  }, [refresh]);

  const pageContent = (
    <PageLayout
      title="Expense History"
      description="Review, filter, and manage all of your recorded expenses."
      breadcrumbs={breadcrumbs}
      actions={headerActions}
    >
      {deleteError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex items-start">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.707-4.707a1 1 0 001.414 0L11 12.414l.293.293a1 1 0 001.414-1.414L11.414 11l1.293-1.293a1 1 0 00-1.414-1.414L11 9.586 10.707 9.293a1 1 0 00-1.414 1.414L9.586 11 8.293 12.293a1 1 0 001.414 1.414L10 12.414l.293.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">Failed to delete expense</p>
              <p className="mt-1 text-sm text-red-700">{deleteError}</p>
            </div>
            <button
              type="button"
              onClick={clearDeleteError}
              className="ml-auto text-red-400 transition-colors hover:text-red-600"
              aria-label="Dismiss delete error"
            >
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="flex items-start">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600">
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">{successMessage}</p>
            </div>
            <button
              type="button"
              onClick={clearSuccessMessage}
              className="ml-auto text-green-400 transition-colors hover:text-green-600"
              aria-label="Dismiss success message"
            >
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <ExpenseList
        expenses={expenses}
        isLoading={isLoading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRetry={handleRetry}
        onAddExpense={handleAddExpense}
        showActions
        enableFilters
        deletingExpenseId={deletingExpenseId}
      />

      {expenses.length > 0 && (
        <div className="rounded-lg bg-gray-50 p-6">
          <h3 className="mb-3 text-lg font-semibold text-gray-900">Quick Stats</h3>
          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div>
              <span className="text-gray-600">Total Expenses:</span>
              <span className="ml-2 font-semibold text-gray-900">{expenses.length}</span>
            </div>
            <div>
              <span className="text-gray-600">Total Amount:</span>
              <span className="ml-2 font-semibold text-gray-900">
                {formatCurrency(expenses.reduce((sum, exp) => sum + exp.amount, 0))}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Most Recent:</span>
              <span className="ml-2 font-semibold text-gray-900">{mostRecentExpenseDate}</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-center space-x-4 text-sm">
        <Link
          href="/expenses/add"
          className="text-blue-600 transition-colors hover:text-blue-800"
        >
          + Add Another Expense
        </Link>
        <span className="text-gray-300">|</span>
        <Link
          href="/dashboard"
          className="text-blue-600 transition-colors hover:text-blue-800"
        >
          Back to Dashboard
        </Link>
      </div>
    </PageLayout>
  );

  return (
    <ErrorBoundary onReset={handleBoundaryReset}>
      {pageContent}
    </ErrorBoundary>
  );
}




