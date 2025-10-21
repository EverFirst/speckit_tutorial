/**
 * Add Expense Page for Personal Expense Tracker
 * Page for creating new expenses with form handling and navigation
 */

'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ExpenseFormData } from '../../../src/types/expense';
import { useExpenses } from '../../../src/hooks/useExpenses';
import ExpenseForm from '../../../src/components/forms/ExpenseForm';
import { getUserFriendlyErrorMessage, isStorageError, isValidationError } from '../../../src/utils/errors';

export default function AddExpensePage() {
  const router = useRouter();
  const { createExpense } = useExpenses();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  /**
   * Handles form submission
   */
  const handleSubmit = useCallback(async (formData: ExpenseFormData) => {
    try {
      setIsSubmitting(true);
      setSubmitError(null);
      setSuccessMessage(null);

      // Create the expense
      const newExpense = await createExpense(formData);

      // Show success message
      setSuccessMessage(`Expense of $${newExpense.amount.toFixed(2)} added successfully!`);

      // Navigate to expenses list after a brief delay
      setTimeout(() => {
        router.push('/expenses');
      }, 1500);

    } catch (error) {
      console.error('Failed to create expense:', error);

      // Handle different types of errors
      const userMessage = getUserFriendlyErrorMessage(error);
      setSubmitError(userMessage);

      // Log detailed error for debugging
      if (isValidationError(error)) {
        console.error('Validation error:', error.toJSON());
      } else if (isStorageError(error)) {
        console.error('Storage error:', error.toJSON());
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [createExpense, router]);

  /**
   * Handles form cancellation
   */
  const handleCancel = useCallback(() => {
    // Navigate back to expenses list or dashboard
    router.push('/expenses');
  }, [router]);

  /**
   * Clears any error messages
   */
  const clearMessages = useCallback(() => {
    setSubmitError(null);
    setSuccessMessage(null);
  }, []);

  return (
    <div className="container max-w-2xl mx-auto py-8">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Add New Expense</h1>
          <p className="text-gray-600 mt-1">
            Record a new expense with amount, date, category, and description.
          </p>
        </div>

        {/* Breadcrumb navigation */}
        <nav className="text-sm text-gray-500">
          <Link
            href="/"
            className="hover:text-gray-700 transition-colors"
          >
            Dashboard
          </Link>
          <span className="mx-2">→</span>
          <Link
            href="/expenses"
            className="hover:text-gray-700 transition-colors"
          >
            Expenses
          </Link>
          <span className="mx-2">→</span>
          <span className="text-gray-900 font-medium">Add</span>
        </nav>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">
                {successMessage}
              </p>
              <p className="text-sm text-green-700 mt-1">
                Redirecting to expenses list...
              </p>
            </div>
            <div className="ml-auto">
              <button
                type="button"
                onClick={clearMessages}
                className="text-green-400 hover:text-green-600"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error message */}
      {submitError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">
                Failed to add expense
              </p>
              <p className="text-sm text-red-700 mt-1">
                {submitError}
              </p>
            </div>
            <div className="ml-auto">
              <button
                type="button"
                onClick={clearMessages}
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

      {/* Main form */}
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
            showCancel={true}
          />
        </div>
      </div>

      {/* Help text */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-sm font-medium text-blue-800 mb-2">💡 Tips for adding expenses:</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Use the quick fill buttons for common expenses like coffee or lunch</li>
          <li>• Future dates are allowed but will be highlighted with a warning</li>
          <li>• Choose the most specific category for better spending insights</li>
          <li>• Add descriptions to help remember what the expense was for</li>
          <li>• Maximum amount is $99,999.99 per expense</li>
        </ul>
      </div>

      {/* Quick links */}
      <div className="mt-6 flex justify-center space-x-4 text-sm">
        <Link
          href="/expenses"
          className="text-blue-600 hover:text-blue-800 transition-colors flex items-center"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          View All Expenses
        </Link>
        <span className="text-gray-300">|</span>
        <Link
          href="/"
          className="text-blue-600 hover:text-blue-800 transition-colors flex items-center"
        >
          Dashboard
          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}