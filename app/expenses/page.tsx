/**
 * Expenses Page for Personal Expense Tracker
 * Main expenses list page with navigation to add new expenses
 */

'use client';

import React from 'react';
import Link from 'next/link';

export default function ExpensesPage() {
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

      {/* Placeholder content */}
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="text-6xl text-gray-300 mb-4">📋</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Expense List Coming Soon
          </h2>
          <p className="text-gray-600 mb-6">
            The expense list view will be implemented in Phase 4 (User Story 2).
            For now, you can add new expenses using the button above.
          </p>

          <div className="space-y-3">
            <Link
              href="/expenses/add"
              className="btn btn-primary w-full"
            >
              Add Your First Expense
            </Link>

            <Link
              href="/"
              className="btn btn-secondary w-full"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Feature preview */}
      <div className="mt-12 bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          Coming in Phase 4 (User Story 2):
        </h3>
        <ul className="text-sm text-gray-600 space-y-2">
          <li>• View all your recorded expenses in reverse chronological order</li>
          <li>• See expense details including amount, date, category, and description</li>
          <li>• Navigate between expense list and add new expenses</li>
          <li>• Empty state handling when no expenses are recorded</li>
        </ul>
      </div>
    </div>
  );
}