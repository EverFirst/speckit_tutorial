/**
 * ExpenseList component for Personal Expense Tracker
 * Displays a list of expenses with sorting, filtering, and pagination
 */

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Expense, ExpenseCategory } from '../../types/expense';
import ExpenseCard from './ExpenseCard';
import { ExpensesEmptyState, SearchEmptyState, ErrorEmptyState, LoadingEmptyState } from './EmptyState';

interface ExpenseListProps {
  /** Array of expenses to display */
  expenses: Expense[];
  /** Called when expense is selected for editing */
  onEdit?: (expense: Expense) => void;
  /** Called when expense is selected for deletion */
  onDelete?: (expense: Expense) => void;
  /** Whether list is currently loading */
  isLoading?: boolean;
  /** Message to show when list is empty */
  emptyMessage?: string;
  /** Whether to show action buttons */
  showActions?: boolean;
  /** Custom CSS class */
  className?: string;
  /** Error state */
  error?: Error | null;
  /** Called when retry is requested */
  onRetry?: () => void;
  /** Called when add expense is requested */
  onAddExpense?: () => void;
  /** Maximum number of expenses to show initially */
  initialLimit?: number;
  /** Whether to enable search and filters */
  enableFilters?: boolean;
}

/**
 * Sort options for expenses
 */
const SORT_OPTIONS = [
  { value: 'date-desc', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
  { value: 'amount-desc', label: 'Highest Amount' },
  { value: 'amount-asc', label: 'Lowest Amount' },
  { value: 'category', label: 'Category' }
] as const;

type SortOption = typeof SORT_OPTIONS[number]['value'];

export default function ExpenseList({
  expenses,
  onEdit,
  onDelete,
  isLoading = false,
  emptyMessage,
  showActions = false,
  className = '',
  error,
  onRetry,
  onAddExpense,
  initialLimit = 20,
  enableFilters = true
}: ExpenseListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | ''>('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [displayLimit, setDisplayLimit] = useState(initialLimit);

  /**
   * Filters and sorts expenses based on current settings
   */
  const filteredAndSortedExpenses = useMemo(() => {
    let filtered = [...expenses];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(expense =>
        expense.description?.toLowerCase().includes(query) ||
        expense.category.toLowerCase().includes(query) ||
        expense.amount.toString().includes(query)
      );
    }

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(expense => expense.category === selectedCategory);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'date-asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'category':
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    });

    return filtered;
  }, [expenses, searchQuery, selectedCategory, sortBy]);

  /**
   * Expenses to display (with pagination)
   */
  const displayedExpenses = useMemo(() => {
    return filteredAndSortedExpenses.slice(0, displayLimit);
  }, [filteredAndSortedExpenses, displayLimit]);

  /**
   * Handles search input change
   */
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setDisplayLimit(initialLimit); // Reset pagination when searching
  }, [initialLimit]);

  /**
   * Handles category filter change
   */
  const handleCategoryChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value as ExpenseCategory | '');
    setDisplayLimit(initialLimit); // Reset pagination when filtering
  }, [initialLimit]);

  /**
   * Handles sort change
   */
  const handleSortChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value as SortOption);
  }, []);

  /**
   * Clears all filters
   */
  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('');
    setSortBy('date-desc');
    setDisplayLimit(initialLimit);
  }, [initialLimit]);

  /**
   * Loads more expenses
   */
  const loadMore = useCallback(() => {
    setDisplayLimit(prev => prev + initialLimit);
  }, [initialLimit]);

  // Calculate stats
  const totalExpenses = expenses.length;
  const filteredCount = filteredAndSortedExpenses.length;
  const hasMore = displayedExpenses.length < filteredAndSortedExpenses.length;
  const isFiltered = searchQuery || selectedCategory || sortBy !== 'date-desc';

  // Handle loading state
  if (isLoading && expenses.length === 0) {
    return <LoadingEmptyState />;
  }

  // Handle error state
  if (error) {
    return (
      <ErrorEmptyState
        message={error.message}
        onRetry={onRetry}
      />
    );
  }

  // Handle empty state
  if (!isLoading && expenses.length === 0) {
    return <ExpensesEmptyState onAddExpense={onAddExpense} />;
  }

  // Handle empty search results
  if (filteredAndSortedExpenses.length === 0 && isFiltered) {
    return (
      <SearchEmptyState
        query={searchQuery || selectedCategory || 'current filters'}
        onClearSearch={clearFilters}
      />
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Filters and controls */}
      {enableFilters && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-4">
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="form-input pl-10 w-full"
            />
          </div>

          {/* Filters row */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Category filter */}
            <div className="flex-1">
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="form-select w-full"
              >
                <option value="">All Categories</option>
                {Object.values(ExpenseCategory).map(category => (
                  <option key={category} value={category}>
                    {category.charAt(0) + category.slice(1).toLowerCase().replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="flex-1">
              <select
                value={sortBy}
                onChange={handleSortChange}
                className="form-select w-full"
              >
                {SORT_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear filters */}
            {isFiltered && (
              <button
                onClick={clearFilters}
                className="btn btn-secondary whitespace-nowrap"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Results summary */}
          <div className="text-sm text-gray-600">
            {isFiltered ? (
              <>
                Showing {displayedExpenses.length} of {filteredCount} filtered expenses
                {totalExpenses !== filteredCount && (
                  <span className="text-gray-500"> (out of {totalExpenses} total)</span>
                )}
              </>
            ) : (
              <>
                Showing {displayedExpenses.length} of {totalExpenses} expenses
              </>
            )}
          </div>
        </div>
      )}

      {/* Expense list */}
      <div className="space-y-3">
        {displayedExpenses.map((expense) => (
          <ExpenseCard
            key={expense.id}
            expense={expense}
            onEdit={onEdit}
            onDelete={onDelete}
            showActions={showActions}
          />
        ))}
      </div>

      {/* Load more button */}
      {hasMore && (
        <div className="text-center pt-4">
          <button
            onClick={loadMore}
            className="btn btn-secondary"
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : `Load More (${filteredAndSortedExpenses.length - displayedExpenses.length} remaining)`}
          </button>
        </div>
      )}

      {/* Loading indicator for additional loads */}
      {isLoading && expenses.length > 0 && (
        <div className="text-center py-4">
          <div className="inline-flex items-center space-x-2 text-gray-500">
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Loading more expenses...</span>
          </div>
        </div>
      )}
    </div>
  );
}