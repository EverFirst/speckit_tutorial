/**
 * ExpenseCard component for Personal Expense Tracker
 * Displays individual expense information in a card format with optional actions.
 */

'use client';

import React, { useCallback } from 'react';
import { Expense, ExpenseCategory } from '../../types/expense';
import { formatDate } from '../../utils/date';
import { ExpenseModel } from '../../server/models/Expense';

interface ExpenseCardProps {
  /** Expense data to display */
  expense: Expense;
  /** Called when card is clicked */
  onClick?: (expense: Expense) => void;
  /** Called when edit button is clicked */
  onEdit?: (expense: Expense) => void;
  /** Called when delete button is clicked */
  onDelete?: (expense: Expense) => void;
  /** Whether to show action buttons */
  showActions?: boolean;
  /** Whether card is currently selected */
  isSelected?: boolean;
  /** Whether the expense is in a deleting state */
  isDeleting?: boolean;
  /** Additional CSS classes */
  className?: string;
}

interface CategoryStyle {
  label: string;
  textClass: string;
  badgeClass: string;
  highlightClass: string;
}

const CATEGORY_STYLES: Record<ExpenseCategory, CategoryStyle> = {
  [ExpenseCategory.FOOD]: {
    label: 'Food & Dining',
    textClass: 'text-orange-600',
    badgeClass: 'bg-orange-50',
    highlightClass: 'bg-orange-500'
  },
  [ExpenseCategory.TRANSPORTATION]: {
    label: 'Transportation',
    textClass: 'text-blue-600',
    badgeClass: 'bg-blue-50',
    highlightClass: 'bg-blue-500'
  },
  [ExpenseCategory.ENTERTAINMENT]: {
    label: 'Entertainment',
    textClass: 'text-purple-600',
    badgeClass: 'bg-purple-50',
    highlightClass: 'bg-purple-500'
  },
  [ExpenseCategory.UTILITIES]: {
    label: 'Utilities',
    textClass: 'text-yellow-600',
    badgeClass: 'bg-yellow-50',
    highlightClass: 'bg-yellow-500'
  },
  [ExpenseCategory.SHOPPING]: {
    label: 'Shopping',
    textClass: 'text-pink-600',
    badgeClass: 'bg-pink-50',
    highlightClass: 'bg-pink-500'
  },
  [ExpenseCategory.HEALTHCARE]: {
    label: 'Healthcare',
    textClass: 'text-green-600',
    badgeClass: 'bg-green-50',
    highlightClass: 'bg-green-500'
  },
  [ExpenseCategory.OTHER]: {
    label: 'Other',
    textClass: 'text-gray-600',
    badgeClass: 'bg-gray-100',
    highlightClass: 'bg-gray-500'
  }
};

const separator = (
  <span className="px-1 text-gray-300" aria-hidden="true">
    |
  </span>
);

export default function ExpenseCard({
  expense,
  onClick,
  onEdit,
  onDelete,
  showActions = false,
  isSelected = false,
  isDeleting = false,
  className = ''
}: ExpenseCardProps) {
  const categoryStyle = CATEGORY_STYLES[expense.category];
  const isFuture = ExpenseModel.isFutureExpense(expense);
  const displayDate = ExpenseModel.formatDate(expense);
  const createdDate = formatDate(expense.createdAt);
  const updatedDate = formatDate(expense.updatedAt);

  /**
   * Handle card click for detail navigation or selection.
   */
  const handleCardClick = useCallback(() => {
    if (onClick && !isDeleting) {
      onClick(expense);
    }
  }, [expense, isDeleting, onClick]);

  /**
   * Handle keyboard activation for accessibility.
   */
  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick || isDeleting) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(expense);
    }
  }, [expense, isDeleting, onClick]);

  const handleEdit = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onEdit?.(expense);
  }, [expense, onEdit]);

  const handleDelete = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!isDeleting) {
      onDelete?.(expense);
    }
  }, [expense, isDeleting, onDelete]);

  return (
    <div
      className={`card transition-all duration-200 ${onClick ? 'cursor-pointer hover:bg-gray-50' : ''} ${
        isSelected ? 'ring-2 ring-blue-500 border-blue-300' : ''
      } ${isDeleting ? 'opacity-70 pointer-events-none' : ''} ${className}`}
      onClick={handleCardClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-1 items-start space-x-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${categoryStyle.badgeClass}`}>
            <span className="text-sm font-semibold text-gray-700">
              {categoryStyle.label.charAt(0)}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900">
                {ExpenseModel.formatAmount(expense)}
              </span>
              {isFuture && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                  Future
                </span>
              )}
            </div>

            <div className="mb-1 flex items-center text-sm text-gray-600">
              <span className={`font-medium ${categoryStyle.textClass}`}>
                {categoryStyle.label}
              </span>
              {separator}
              <span>{displayDate}</span>
            </div>

            {expense.description && (
              <p className="mb-1 line-clamp-2 text-sm text-gray-600">
                {expense.description}
              </p>
            )}

            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <span>Added {createdDate}</span>
              {expense.updatedAt !== expense.createdAt && (
                <>
                  {separator}
                  <span>Updated {updatedDate}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {showActions && (
          <div className="ml-3 flex items-center space-x-1">
            {onEdit && (
              <button
                type="button"
                onClick={handleEdit}
                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                title="Edit expense"
                aria-label="Edit expense"
                disabled={isDeleting}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                title="Delete expense"
                aria-label="Delete expense"
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V2C5.373 2 2 5.373 2 10h2zm2 5.291A7.962 7.962 0 014 12H2c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 h-1 rounded-full bg-gray-100">
        <div
          className={`h-full transition-all duration-500 ${categoryStyle.highlightClass}`}
          style={{ width: `${Math.min((expense.amount / 1000) * 100, 100)}%` }}
        />
      </div>
    </div>
  );
}

