/**
 * EmptyState component for Personal Expense Tracker
 * Displays helpful messages when no content is available
 */

'use client';

import React from 'react';

interface EmptyStateProps {
  /** Title for empty state */
  title: string;
  /** Description text */
  description?: string;
  /** Icon to display */
  icon?: React.ReactNode;
  /** Action button */
  action?: React.ReactNode;
  /** Custom CSS class */
  className?: string;
  /** Size variant */
  size?: 'small' | 'medium' | 'large';
  /** Style variant */
  variant?: 'default' | 'muted' | 'info';
}

/**
 * Default icons for common empty states
 */
const DEFAULT_ICONS = {
  expenses: (
    <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
  ),
  search: (
    <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  error: (
    <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
    </svg>
  )
};

export default function EmptyState({
  title,
  description,
  icon,
  action,
  className = '',
  size = 'medium',
  variant = 'default'
}: EmptyStateProps) {
  // Size configurations
  const sizeClasses = {
    small: {
      container: 'py-8',
      icon: 'w-8 h-8',
      title: 'text-lg',
      description: 'text-sm'
    },
    medium: {
      container: 'py-12',
      icon: 'w-12 h-12',
      title: 'text-xl',
      description: 'text-base'
    },
    large: {
      container: 'py-16',
      icon: 'w-16 h-16',
      title: 'text-2xl',
      description: 'text-lg'
    }
  };

  // Variant configurations
  const variantClasses = {
    default: {
      title: 'text-gray-900',
      description: 'text-gray-600',
      icon: 'text-gray-300'
    },
    muted: {
      title: 'text-gray-600',
      description: 'text-gray-500',
      icon: 'text-gray-200'
    },
    info: {
      title: 'text-blue-900',
      description: 'text-blue-700',
      icon: 'text-blue-300'
    }
  };

  const sizeConfig = sizeClasses[size];
  const variantConfig = variantClasses[variant];

  return (
    <div className={`text-center ${sizeConfig.container} ${className}`}>
      <div className="max-w-md mx-auto">
        {/* Icon */}
        {icon && (
          <div className={`flex justify-center mb-4 ${variantConfig.icon} ${sizeConfig.icon}`}>
            {icon}
          </div>
        )}

        {/* Title */}
        <h3 className={`font-semibold mb-2 ${sizeConfig.title} ${variantConfig.title}`}>
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p className={`mb-6 ${sizeConfig.description} ${variantConfig.description}`}>
            {description}
          </p>
        )}

        {/* Action */}
        {action && (
          <div className="flex justify-center">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Pre-configured empty states for common scenarios
 */

export function ExpensesEmptyState({
  onAddExpense
}: {
  onAddExpense?: () => void
}) {
  return (
    <EmptyState
      icon={DEFAULT_ICONS.expenses}
      title="No expenses recorded yet"
      description="Start tracking your spending by adding your first expense. It only takes a few seconds!"
      action={onAddExpense && (
        <button
          onClick={onAddExpense}
          className="btn btn-primary"
        >
          Add Your First Expense
        </button>
      )}
    />
  );
}

export function SearchEmptyState({
  query,
  onClearSearch
}: {
  query: string;
  onClearSearch?: () => void;
}) {
  return (
    <EmptyState
      icon={DEFAULT_ICONS.search}
      title="No expenses found"
      description={`No expenses match "${query}". Try adjusting your search terms or clear the search to see all expenses.`}
      action={onClearSearch && (
        <button
          onClick={onClearSearch}
          className="btn btn-secondary"
        >
          Clear Search
        </button>
      )}
      size="small"
    />
  );
}

export function ErrorEmptyState({
  message = "Something went wrong",
  onRetry
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      icon={DEFAULT_ICONS.error}
      title="Unable to load expenses"
      description={message}
      action={onRetry && (
        <button
          onClick={onRetry}
          className="btn btn-secondary"
        >
          Try Again
        </button>
      )}
      variant="muted"
      size="small"
    />
  );
}

export function LoadingEmptyState() {
  return (
    <EmptyState
      icon={
        <svg className="w-12 h-12 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      }
      title="Loading expenses..."
      description="Please wait while we fetch your expense data"
      variant="info"
      size="small"
    />
  );
}

/**
 * Utility for creating emoji-based empty states
 */
export function EmojiEmptyState({
  emoji,
  title,
  description,
  action,
  size = 'medium'
}: {
  emoji: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  size?: 'small' | 'medium' | 'large';
}) {
  const emojiSizes = {
    small: 'text-4xl',
    medium: 'text-6xl',
    large: 'text-8xl'
  };

  return (
    <EmptyState
      icon={
        <div className={`${emojiSizes[size]} select-none`}>
          {emoji}
        </div>
      }
      title={title}
      description={description}
      action={action}
      size={size}
    />
  );
}