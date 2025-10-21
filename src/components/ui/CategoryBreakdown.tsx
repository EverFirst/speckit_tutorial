'use client';

import { useMemo, memo } from 'react';
import { ExpenseCategory } from '@/src/types/expense';
import { formatCurrency } from '@/src/utils/currency';

/**
 * Props for CategoryBreakdown component
 */
interface CategoryBreakdownProps {
  /** Category breakdown data */
  breakdown: Record<ExpenseCategory, number>;
  /** Total amount for percentage calculations */
  total: number;
  /** Called when category is clicked */
  onCategoryClick?: (category: ExpenseCategory) => void;
  /** Whether to show percentages */
  showPercentages?: boolean;
}

/**
 * Category display names for better UX
 */
const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.FOOD]: 'Food & Dining',
  [ExpenseCategory.TRANSPORTATION]: 'Transportation',
  [ExpenseCategory.ENTERTAINMENT]: 'Entertainment',
  [ExpenseCategory.UTILITIES]: 'Utilities',
  [ExpenseCategory.SHOPPING]: 'Shopping',
  [ExpenseCategory.HEALTHCARE]: 'Healthcare',
  [ExpenseCategory.OTHER]: 'Other'
};

/**
 * Category colors for visual distinction
 */
const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.FOOD]: 'bg-orange-500',
  [ExpenseCategory.TRANSPORTATION]: 'bg-blue-500',
  [ExpenseCategory.ENTERTAINMENT]: 'bg-purple-500',
  [ExpenseCategory.UTILITIES]: 'bg-green-500',
  [ExpenseCategory.SHOPPING]: 'bg-pink-500',
  [ExpenseCategory.HEALTHCARE]: 'bg-red-500',
  [ExpenseCategory.OTHER]: 'bg-gray-500'
};

/**
 * CategoryBreakdown Component
 *
 * Displays spending breakdown by category with optional percentages and click handling
 * Optimized for performance with memoization
 */
const CategoryBreakdown = memo(function CategoryBreakdown({
  breakdown,
  total,
  onCategoryClick,
  showPercentages = true
}: CategoryBreakdownProps) {
  // Memoize sorted categories calculation
  const sortedCategories = useMemo(() => {
    return Object.entries(breakdown)
      .map(([category, amount]) => ({
        category: category as ExpenseCategory,
        amount
      }))
      .filter(({ amount }) => amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [breakdown]);

  // If no data, show empty state
  if (sortedCategories.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>No expenses recorded yet</p>
        <p className="text-sm mt-1">Start tracking expenses to see your spending breakdown</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sortedCategories.map(({ category, amount }) => {
        const percentage = total > 0 ? (amount / total) * 100 : 0;
        const isClickable = !!onCategoryClick;

        return (
          <div
            key={category}
            className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
              isClickable
                ? 'cursor-pointer hover:bg-gray-50 hover:border-gray-300'
                : 'bg-gray-50'
            }`}
            onClick={() => onCategoryClick?.(category)}
            role={isClickable ? 'button' : undefined}
            tabIndex={isClickable ? 0 : undefined}
            onKeyDown={(e) => {
              if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onCategoryClick?.(category);
              }
            }}
          >
            <div className="flex items-center space-x-3">
              {/* Category color indicator */}
              <div
                className={`w-4 h-4 rounded-full ${CATEGORY_COLORS[category]}`}
                aria-hidden="true"
              />

              {/* Category name */}
              <span className="font-medium text-gray-900">
                {CATEGORY_LABELS[category]}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {/* Amount */}
              <span className="font-semibold text-gray-900">{formatCurrency(amount)}
              </span>

              {/* Percentage (if enabled) */}
              {showPercentages && (
                <span className="text-sm text-gray-500 min-w-[3rem] text-right">
                  {percentage.toFixed(1)}%
                </span>
              )}
            </div>
          </div>
        );
      })}

      {/* Total row */}
      <div className="border-t pt-3 mt-4">
        <div className="flex items-center justify-between font-semibold text-gray-900">
          <span>Total</span>
          <div className="flex items-center space-x-2">
            <span>{formatCurrency(total)}</span>
            {showPercentages && (
              <span className="text-sm text-gray-500 min-w-[3rem] text-right">
                100.0%
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default CategoryBreakdown;


