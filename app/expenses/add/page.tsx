/**
 * Add Expense Page for Personal Expense Tracker
 * Page for creating new expenses with form handling and navigation
 */

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PageLayout from '@/src/components/layout/PageLayout';
import ErrorBoundary from '@/src/components/ui/ErrorBoundary';
import { ExpenseFormData } from '@/src/types/expense';
import { useExpenses } from '@/src/hooks/useExpenses';
import ExpenseForm from '@/src/components/forms/ExpenseForm';
import { formatCurrency } from '@/src/utils/currency';
import { getUserFriendlyErrorMessage, isStorageError, isValidationError } from '@/src/utils/errors';

export default function AddExpensePage() {
  const router = useRouter();
  const { createExpense } = useExpenses();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const breadcrumbs = useMemo(() => ([
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Expenses', href: '/expenses' },
    { label: 'Add' }
  ]), []);

  const headerActions = useMemo(() => (
    <button
      onClick={() => router.push('/expenses')}
      className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
    >
      View Expenses
    </button>
  ), [router]);

  const handleSubmit = useCallback(async (formData: ExpenseFormData) => {
    try {
      setIsSubmitting(true);
      setSubmitError(null);
      setSuccessMessage(null);

      const newExpense = await createExpense(formData);
      setSuccessMessage(`Expense of ${formatCurrency(newExpense.amount)} added successfully!`);

      setTimeout(() => {
        router.push('/expenses');
      }, 1500);
    } catch (error) {
      console.error('Failed to create expense:', error);
      const userMessage = getUserFriendlyErrorMessage(error);
      setSubmitError(userMessage);

      if (isValidationError(error)) {
        console.error('Validation error:', error.toJSON());
      } else if (isStorageError(error)) {
        console.error('Storage error:', error.toJSON());
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [createExpense, router]);

  const handleCancel = useCallback(() => {
    router.push('/expenses');
  }, [router]);

  const clearMessages = useCallback(() => {
    setSubmitError(null);
    setSuccessMessage(null);
  }, []);

  const pageContent = (
    <PageLayout
      title="Add New Expense"
      description="Record a new expense with amount, date, category, and description."
      breadcrumbs={breadcrumbs}
      actions={headerActions}
      maxWidthClass="max-w-4xl"
    >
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
              <p className="mt-1 text-sm text-green-700">Redirecting to expenses list...</p>
            </div>
            <button
              type="button"
              onClick={clearMessages}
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

      {submitError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex items-start">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 001.414 1.414L10 11.414l.293.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">Failed to add expense</p>
              <p className="mt-1 text-sm text-red-700">{submitError}</p>
            </div>
            <button
              type="button"
              onClick={clearMessages}
              className="ml-auto text-red-400 transition-colors hover:text-red-600"
              aria-label="Dismiss error message"
            >
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Expense Details</h2>
          <p className="text-sm text-gray-600">
            Fill in the details for your new expense. All fields except description are required.
          </p>
        </div>

        <div className="card-content">
          <ExpenseForm
            mode="create"
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
            submitText={isSubmitting ? 'Adding Expense...' : 'Add Expense'}
            showCancel
          />
        </div>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h3 className="mb-2 text-sm font-medium text-blue-800">Tips for adding expenses:</h3>
        <ul className="space-y-1 text-sm text-blue-700">
          <li>- Use the quick fill buttons for common expenses like coffee or lunch.</li>
          <li>- Future dates are allowed but will be highlighted with a warning.</li>
          <li>- Choose the most specific category for better spending insights.</li>
          <li>- Add descriptions to help remember what the expense was for.</li>
          <li>- Maximum amount is $99,999.99 per expense.</li>
        </ul>
      </div>

      <div className="flex justify-center space-x-4 text-sm">
        <Link
          href="/expenses"
          className="flex items-center text-blue-600 transition-colors hover:text-blue-800"
        >
          <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          View All Expenses
        </Link>
        <span className="text-gray-300">|</span>
        <Link
          href="/dashboard"
          className="flex items-center text-blue-600 transition-colors hover:text-blue-800"
        >
          Dashboard
          <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </PageLayout>
  );

  return (
    <ErrorBoundary onReset={clearMessages}>
      {pageContent}
    </ErrorBoundary>
  );
}




