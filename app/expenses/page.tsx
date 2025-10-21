/**
 * Expenses Page for Personal Expense Tracker
 * Main expenses list page with full expense management
 */

'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useExpenses } from '../../src/hooks/useExpenses';
import { Expense } from '../../src/types/expense';
import ExpenseList from '../../src/components/ui/ExpenseList';
import { getUserFriendlyErrorMessage } from '../../src/utils/errors';

export default function ExpensesPage() {
  const router = useRouter();
  const { expenses, isLoading, error, deleteExpense, refresh } = useExpenses();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  /**
   * Handles expense deletion
   */
  const handleDelete = useCallback(async (expense: Expense) => {
    try {
      setIsDeleting(expense.id);
      setDeleteError(null);

      // Confirm deletion
      const confirmed = window.confirm(
        `Are you sure you want to delete this expense?\n\n` +
        `${expense.amount.toFixed(2)} for ${expense.category}\n` +
        `${expense.description ? `"${expense.description}"` : ''}\n\n` +
        `This action cannot be undone.`
      );

      if (!confirmed) {
        setIsDeleting(null);
        return;
      }

      await deleteExpense(expense.id);
    } catch (error) {
      console.error('Failed to delete expense:', error);
      const userMessage = getUserFriendlyErrorMessage(error);
      setDeleteError(userMessage);
    } finally {
      setIsDeleting(null);
    }
  }, [deleteExpense]);

  /**
   * Handles edit navigation
   */
  const handleEdit = useCallback((expense: Expense) => {
    // For now, we'll navigate to add page
    // In Phase 5, we'll create a proper edit page
    router.push(`/expenses/add?edit=${expense.id}`);
  }, [router]);

  /**
   * Handles add expense navigation
   */
  const handleAddExpense = useCallback(() => {
    router.push('/expenses/add');
  }, [router]);

  /**
   * Handles retry on error
   */
  const handleRetry = useCallback(() => {
    setDeleteError(null);
    refresh();
  }, [refresh]);

  /**
   * Clears delete error
   */
  const clearDeleteError = useCallback(() => {
    setDeleteError(null);
  }, []);

  return (
    <div className="container max-w-4xl mx-auto py-8">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="text-gray-600 mt-1">
            View and manage your expense records.
          </p>
        </div>

        {/* Add expense button */}
        <Link
          href="/expenses/add"
          className="btn btn-primary"
        >
          + Add Expense
        </Link>
      </div>

      {/* Navigation breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link
          href="/"
          className="hover:text-gray-700 transition-colors"
        >
          Dashboard
        </Link>
        <span className="mx-2">→</span>
        <span className="text-gray-900 font-medium">Expenses</span>
      </nav>

      {/* Delete error message */}
      {deleteError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">
                Failed to delete expense
              </p>
              <p className="text-sm text-red-700 mt-1">
                {deleteError}
              </p>
            </div>
            <div className="ml-auto">
              <button
                type="button"
                onClick={clearDeleteError}
                className="text-red-400 hover:text-red-600"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expense list */}
      <ExpenseList
        expenses={expenses}
        isLoading={isLoading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRetry={handleRetry}
        onAddExpense={handleAddExpense}
        showActions={true}
        enableFilters={true}
      />

      {/* Statistics summary */}
      {expenses.length > 0 && (
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Quick Stats
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Expenses:</span>
              <span className="font-semibold text-gray-900 ml-2">
                {expenses.length}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Total Amount:</span>
              <span className="font-semibold text-gray-900 ml-2">
                ${expenses.reduce((sum, exp) => sum + exp.amount, 0).toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Latest:</span>
              <span className="font-semibold text-gray-900 ml-2">
                {expenses.length > 0
                  ? new Date(Math.max(...expenses.map(e => new Date(e.createdAt).getTime()))).toLocaleDateString()
                  : 'N/A'
                }
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="mt-6 flex justify-center space-x-4 text-sm">
        <Link
          href="/expenses/add"
          className="text-blue-600 hover:text-blue-800 transition-colors"
        >
          + Add New Expense
        </Link>
        <span className="text-gray-300">|</span>
        <Link
          href="/"
          className="text-blue-600 hover:text-blue-800 transition-colors"
        >
          Dashboard →
        </Link>
      </div>
    </div>
  );
}