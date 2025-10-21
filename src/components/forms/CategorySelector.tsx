/**
 * CategorySelector component for Personal Expense Tracker
 * Dropdown selector for expense categories with visual indicators
 */

'use client';

import React, { useState, useCallback } from 'react';
import { ExpenseCategory } from '../../types/expense';
import { ExpenseModel } from '../../server/models/Expense';

interface CategorySelectorProps {
  /** Currently selected category */
  value: ExpenseCategory | '';
  /** Called when category selection changes */
  onChange: (category: ExpenseCategory) => void;
  /** Whether selector is disabled */
  disabled?: boolean;
  /** Whether category selection is required */
  required?: boolean;
  /** Error message to display */
  error?: string;
  /** CSS class name */
  className?: string;
  /** Label for the selector */
  label?: string;
  /** Called when selector is focused */
  onFocus?: () => void;
  /** Called when selector loses focus */
  onBlur?: () => void;
}

/**
 * Category configuration with icons and colors
 */
const CATEGORY_CONFIG = {
  [ExpenseCategory.FOOD]: {
    icon: '🍽️',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    description: 'Restaurants, groceries, dining out'
  },
  [ExpenseCategory.TRANSPORTATION]: {
    icon: '🚗',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    description: 'Gas, public transit, parking, rideshare'
  },
  [ExpenseCategory.ENTERTAINMENT]: {
    icon: '🎬',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    description: 'Movies, games, concerts, hobbies'
  },
  [ExpenseCategory.UTILITIES]: {
    icon: '⚡',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    description: 'Electric, water, internet, phone bills'
  },
  [ExpenseCategory.SHOPPING]: {
    icon: '🛍️',
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    description: 'Clothing, electronics, general purchases'
  },
  [ExpenseCategory.HEALTHCARE]: {
    icon: '🏥',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    description: 'Medical expenses, prescriptions, doctor visits'
  },
  [ExpenseCategory.OTHER]: {
    icon: '📦',
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
    description: 'Miscellaneous expenses'
  }
};

/**
 * Validates category selection
 */
function validateCategory(category: ExpenseCategory | ''): string | null {
  if (!category) {
    return 'Please select a category';
  }

  if (!Object.values(ExpenseCategory).includes(category as ExpenseCategory)) {
    return 'Invalid category selected';
  }

  return null;
}

export default function CategorySelector({
  value,
  onChange,
  disabled = false,
  required = false,
  error,
  className = '',
  label = 'Category',
  onFocus,
  onBlur
}: CategorySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  /**
   * Handles category selection
   */
  const handleCategorySelect = useCallback((category: ExpenseCategory) => {
    onChange(category);
    setIsOpen(false);
  }, [onChange]);

  /**
   * Handles select change (for keyboard navigation)
   */
  const handleSelectChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCategory = e.target.value as ExpenseCategory;
    if (selectedCategory && Object.values(ExpenseCategory).includes(selectedCategory)) {
      onChange(selectedCategory);
    }
  }, [onChange]);

  /**
   * Handles focus
   */
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    onFocus?.();
  }, [onFocus]);

  /**
   * Handles blur
   */
  const handleBlur = useCallback(() => {
    setIsFocused(false);
    setIsOpen(false);
    onBlur?.();
  }, [onBlur]);

  /**
   * Toggles dropdown
   */
  const toggleDropdown = useCallback(() => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  }, [disabled, isOpen]);

  // Validation
  const validationError = error || validateCategory(value);
  const hasError = Boolean(validationError && required);

  // Get current category config
  const currentConfig = value ? CATEGORY_CONFIG[value] : null;

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor="category-select" className="form-label">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Native select for accessibility and mobile */}
        <select
          id="category-select"
          value={value}
          onChange={handleSelectChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          className={`
            form-select appearance-none pr-10
            ${hasError ? 'border-red-500 focus:border-red-500' : ''}
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}
            md:hidden
          `}
          aria-invalid={hasError}
          aria-describedby={hasError ? 'category-error' : undefined}
        >
          <option value="">Select a category...</option>
          {Object.values(ExpenseCategory).map(category => (
            <option key={category} value={category}>
              {CATEGORY_CONFIG[category].icon} {ExpenseModel.getCategoryDisplayName(category)}
            </option>
          ))}
        </select>

        {/* Custom dropdown for desktop */}
        <div className="hidden md:block">
          <button
            type="button"
            onClick={toggleDropdown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled}
            className={`
              form-input w-full text-left flex items-center justify-between
              ${hasError ? 'border-red-500 focus:border-red-500' : ''}
              ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'}
            `}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-invalid={hasError}
            aria-describedby={hasError ? 'category-error' : undefined}
          >
            <div className="flex items-center">
              {currentConfig ? (
                <>
                  <span className="text-lg mr-2">{currentConfig.icon}</span>
                  <span>{ExpenseModel.getCategoryDisplayName(value as ExpenseCategory)}</span>
                </>
              ) : (
                <span className="text-gray-500">Select a category...</span>
              )}
            </div>
            <svg
              className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown menu */}
          {isOpen && !disabled && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
              {Object.values(ExpenseCategory).map(category => {
                const config = CATEGORY_CONFIG[category];
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategorySelect(category)}
                    className={`
                      w-full text-left px-3 py-2 hover:bg-gray-100 flex items-start
                      ${value === category ? 'bg-blue-50 text-blue-700' : ''}
                    `}
                  >
                    <span className="text-lg mr-3 mt-0.5">{config.icon}</span>
                    <div>
                      <div className="font-medium">
                        {ExpenseModel.getCategoryDisplayName(category)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {config.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dropdown arrow for native select */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none md:hidden">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Selected category preview */}
      {value && currentConfig && !isOpen && (
        <div className={`mt-2 p-2 rounded-md border ${currentConfig.bgColor}`}>
          <div className="flex items-center text-sm">
            <span className="text-lg mr-2">{currentConfig.icon}</span>
            <span className={`font-medium ${currentConfig.color}`}>
              {ExpenseModel.getCategoryDisplayName(value)}
            </span>
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {currentConfig.description}
          </div>
        </div>
      )}

      {/* Error message */}
      {hasError && (
        <div id="category-error" className="form-error" role="alert">
          {validationError}
        </div>
      )}

      {/* Help text */}
      {!value && !hasError && (
        <div className="text-xs text-gray-500 mt-1">
          Choose the category that best describes this expense
        </div>
      )}
    </div>
  );
}