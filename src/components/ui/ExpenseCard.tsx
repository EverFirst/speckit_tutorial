/**
 * ExpenseCard component for Personal Expense Tracker
 * Displays individual expense information in a card format
 */

'use client';

import React, { useState, useCallback } from 'react';
import { Expense } from '../../types/expense';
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
  /** CSS class name */
  className?: string;
}

/**
 * Category configuration with icons and colors
 */
const CATEGORY_CONFIG = {
  FOOD: { icon: '🍽️', color: 'text-orange-600', bgColor: 'bg-orange-50' },
  TRANSPORTATION: { icon: '🚗', color: 'text-blue-600', bgColor: 'bg-blue-50' },
  ENTERTAINMENT: { icon: '🎬', color: 'text-purple-600', bgColor: 'bg-purple-50' },
  UTILITIES: { icon: '⚡', color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
  SHOPPING: { icon: '🛍️', color: 'text-pink-600', bgColor: 'bg-pink-50' },
  HEALTHCARE: { icon: '🏥', color: 'text-green-600', bgColor: 'bg-green-50' },
  OTHER: { icon: '📦', color: 'text-gray-600', bgColor: 'bg-gray-50' }
};

export default function ExpenseCard({
  expense,
  onClick,
  onEdit,
  onDelete,
  showActions = false,
  isSelected = false,
  className = ''
}: ExpenseCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  /**
   * Handles card click
   */
  const handleCardClick = useCallback(() => {
    if (onClick && !isDeleting) {
      onClick(expense);
    }
  }, [onClick, expense, isDeleting]);

  /**
   * Handles edit button click
   */
  const handleEdit = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(expense);
    }
  }, [onEdit, expense]);

  /**
   * Handles delete button click
   */
  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      setIsDeleting(true);
      onDelete(expense);
      // Reset deleting state after a delay
      setTimeout(() => setIsDeleting(false), 2000);
    }
  }, [onDelete, expense]);

  // Get category configuration
  const categoryConfig = CATEGORY_CONFIG[expense.category];

  // Check if expense is in the future
  const isFuture = ExpenseModel.isFutureExpense(expense);

  // Format dates
  const expenseDate = ExpenseModel.formatDate(expense);
  const createdDate = new Date(expense.createdAt).toLocaleDateString();

  return (
    <div
      className={`
        card transition-all duration-200 hover:shadow-md
        ${onClick ? 'cursor-pointer hover:bg-gray-50' : ''}
        ${isSelected ? 'ring-2 ring-blue-500 border-blue-300' : ''}
        ${isDeleting ? 'opacity-50 pointer-events-none' : ''}
        ${className}
      `}
      onClick={handleCardClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleCardClick();
        }
      }}
    >
      {/* Main content */}
      <div className="flex items-start justify-between">
        {/* Left side - Category and details */}
        <div className="flex items-start space-x-3 flex-1">
          {/* Category icon */}
          <div className={`
            w-10 h-10 rounded-lg flex items-center justify-center
            ${categoryConfig.bgColor}
          `}>
            <span className="text-lg">{categoryConfig.icon}</span>
          </div>

          {/* Expense details */}
          <div className="flex-1 min-w-0">
            {/* Amount and category */}
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center space-x-2">
                <span className="text-lg font-semibold text-gray-900">
                  {ExpenseModel.formatAmount(expense)}
                </span>
                {isFuture && (
                  <span
                    className="text-amber-500 text-sm"
                    title="Future expense"
                    aria-label="This is a future expense"
                  >
                    ⚠️
                  </span>
                )}
              </div>
            </div>

            {/* Category name */}
            <div className="flex items-center space-x-2 mb-1">
              <span className={`text-sm font-medium ${categoryConfig.color}`}>
                {ExpenseModel.getCategoryDisplayName(expense.category)}
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-sm text-gray-600">
                {expenseDate}
              </span>
            </div>

            {/* Description */}
            {expense.description && (
              <p className="text-sm text-gray-600 line-clamp-2 mb-1">
                {expense.description}
              </p>
            )}

            {/* Metadata */}
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <span>Added {createdDate}</span>
              {expense.updatedAt !== expense.createdAt && (
                <>
                  <span>•</span>
                  <span>Updated {new Date(expense.updatedAt).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right side - Actions */}
        {showActions && (
          <div className="flex items-center space-x-1 ml-3">
            {onEdit && (
              <button
                type="button"
                onClick={handleEdit}
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit expense"
                aria-label="Edit expense"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete expense"
                aria-label="Delete expense"
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Amount highlight bar */}
      <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${categoryConfig.color.replace('text-', 'bg-')}`}
          style={{
            width: `${Math.min((expense.amount / 1000) * 100, 100)}%`
          }}
        />
      </div>

      {/* Future expense warning */}
      {isFuture && (
        <div className="mt-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
          ⚠️ This expense is scheduled for a future date
        </div>
      )}
    </div>
  );
}