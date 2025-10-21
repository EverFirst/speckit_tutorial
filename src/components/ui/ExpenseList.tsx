/**
 * ExpenseList component for Personal Expense Tracker
 * Displays a list of expenses with filters, sorting, pagination, and delete confirmation.
 */

'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Expense, ExpenseCategory } from '../../types/expense';
import ExpenseCard from './ExpenseCard';
import ConfirmDialog from './ConfirmDialog';
import { ExpenseModel } from '../../server/models/Expense';
import {
  ExpensesEmptyState,
  SearchEmptyState,
  ErrorEmptyState,
  LoadingEmptyState
} from './EmptyState';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit?: (expense: Expense) => void;
  onDelete?: (expense: Expense) => void | Promise<void>;
  isLoading?: boolean;
  emptyMessage?: string;
  showActions?: boolean;
  className?: string;
  error?: Error | null;
  onRetry?: () => void;
  onAddExpense?: () => void;
  initialLimit?: number;
  enableFilters?: boolean;
  deletingExpenseId?: string | null;
}

type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'category';

const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: 'date-desc', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
  { value: 'amount-desc', label: 'Highest Amount' },
  { value: 'amount-asc', label: 'Lowest Amount' },
  { value: 'category', label: 'Category' }
];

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
  enableFilters = true,
  deletingExpenseId = null
}: ExpenseListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | ''>('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [displayLimit, setDisplayLimit] = useState(initialLimit);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [isConfirmProcessing, setIsConfirmProcessing] = useState(false);

  const filteredAndSortedExpenses = useMemo(() => {
    let result = [...expenses];

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter((expense) => {
        const description = expense.description?.toLowerCase() ?? '';
        const categoryName = ExpenseModel.getCategoryDisplayName(expense.category).toLowerCase();
        const amount = expense.amount.toFixed(2);
        return (
          description.includes(query) ||
          categoryName.includes(query) ||
          amount.includes(query)
        );
      });
    }

    if (selectedCategory) {
      result = result.filter((expense) => expense.category === selectedCategory);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return ExpenseModel.compareByDateDesc(a, b);
        case 'date-asc':
          return ExpenseModel.compareByDateDesc(b, a);
        case 'amount-desc':
          return ExpenseModel.compareByAmountDesc(a, b);
        case 'amount-asc':
          return ExpenseModel.compareByAmountDesc(b, a);
        case 'category':
          return ExpenseModel.getCategoryDisplayName(a.category).localeCompare(
            ExpenseModel.getCategoryDisplayName(b.category)
          );
        default:
          return 0;
      }
    });

    return result;
  }, [expenses, searchQuery, selectedCategory, sortBy]);

  const displayedExpenses = useMemo(() => (
    filteredAndSortedExpenses.slice(0, displayLimit)
  ), [filteredAndSortedExpenses, displayLimit]);

  const hasMore = displayedExpenses.length < filteredAndSortedExpenses.length;
  const totalExpenses = expenses.length;
  const filteredCount = filteredAndSortedExpenses.length;
  const isFiltered = Boolean(searchQuery.trim() || selectedCategory || sortBy !== 'date-desc');

  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setDisplayLimit(initialLimit);
  }, [initialLimit]);

  const handleCategoryChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    const categoryValue = event.target.value as ExpenseCategory | '';
    setSelectedCategory(categoryValue);
    setDisplayLimit(initialLimit);
  }, [initialLimit]);

  const handleSortChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortOption);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setDisplayLimit(initialLimit);
  }, [initialLimit]);

  const clearFilters = useCallback(() => {
    clearSearch();
    setSelectedCategory('');
    setSortBy('date-desc');
  }, [clearSearch]);

  const loadMore = useCallback(() => {
    setDisplayLimit((current) => current + initialLimit);
  }, [initialLimit]);

  const handleDeleteRequest = useCallback((expense: Expense) => {
    if (!onDelete) return;
    setPendingDelete(expense);
  }, [onDelete]);

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDelete || !onDelete) {
      setPendingDelete(null);
      return;
    }

    try {
      setIsConfirmProcessing(true);
      await onDelete(pendingDelete);
      setPendingDelete(null);
    } catch {
      // Keep dialog open so the user can retry or cancel. Error is surfaced by parent.
    } finally {
      setIsConfirmProcessing(false);
    }
  }, [onDelete, pendingDelete]);

  const handleCancelDelete = useCallback(() => {
    setPendingDelete(null);
    setIsConfirmProcessing(false);
  }, []);

  const confirmDialogMessage = useMemo(() => {
    if (!pendingDelete) {
      return '';
    }

    const lines = [
      `Delete ${ExpenseModel.formatAmount(pendingDelete)} in ${ExpenseModel.getCategoryDisplayName(pendingDelete.category)}?`
    ];

    if (pendingDelete.description) {
      lines.push(`Description: ${pendingDelete.description}`);
    }

    lines.push('This action cannot be undone.');
    return lines.join('\n');
  }, [pendingDelete]);

  if (error && totalExpenses === 0) {
    return (
      <div className={className}>
        <ErrorEmptyState message={error.message} onRetry={onRetry} />
      </div>
    );
  }

  if (isLoading && totalExpenses === 0) {
    return (
      <div className={className}>
        <LoadingEmptyState />
      </div>
    );
  }

  if (filteredCount === 0) {
    if (isFiltered) {
      return (
        <div className={className}>
          <SearchEmptyState query={searchQuery} onClearSearch={clearSearch} />
        </div>
      );
    }

    return (
      <div className={className}>
        <ExpensesEmptyState onAddExpense={onAddExpense} />
        {emptyMessage && (
          <p className="mt-4 text-sm text-gray-500">{emptyMessage}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {enableFilters && (
        <div className="space-y-4 rounded-lg bg-gray-50 p-4">
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="form-input w-full pl-10"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="form-select w-full"
              >
                <option value="">All Categories</option>
                {Object.values(ExpenseCategory).map((category) => (
                  <option key={category} value={category}>
                    {ExpenseModel.getCategoryDisplayName(category)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1">
              <select
                value={sortBy}
                onChange={handleSortChange}
                className="form-select w-full"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {isFiltered && (
              <button
                onClick={clearFilters}
                className="btn btn-secondary whitespace-nowrap"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="text-sm text-gray-600">
            {isFiltered ? (
              <>
                Showing {displayedExpenses.length} of {filteredCount} filtered expenses
                {totalExpenses !== filteredCount && (
                  <span className="text-gray-500"> (out of {totalExpenses} total)</span>
                )}
              </>
            ) : (
              <>Showing {displayedExpenses.length} of {totalExpenses} expenses</>
            )}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {displayedExpenses.map((expense) => (
          <ExpenseCard
            key={expense.id}
            expense={expense}
            onEdit={onEdit}
            onDelete={handleDeleteRequest}
            showActions={showActions}
            isDeleting={deletingExpenseId === expense.id}
          />
        ))}
      </div>

      {hasMore && (
        <div className="pt-4 text-center">
          <button
            onClick={loadMore}
            className="btn btn-secondary"
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : `Load More (${filteredAndSortedExpenses.length - displayedExpenses.length} remaining)`}
          </button>
        </div>
      )}

      {isLoading && totalExpenses > 0 && (
        <div className="py-4 text-center">
          <div className="inline-flex items-center space-x-2 text-gray-500">
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V2C5.373 2 2 5.373 2 10h2zm2 5.291A7.962 7.962 0 014 12H2c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Loading more expenses...</span>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title="Delete Expense"
        message={confirmDialogMessage}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isProcessing={isConfirmProcessing || Boolean(pendingDelete && deletingExpenseId === pendingDelete.id)}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
