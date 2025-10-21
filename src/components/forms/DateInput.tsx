/**
 * DateInput component for Personal Expense Tracker
 * Specialized input for expense dates with future date indicators
 */

'use client';

import React, { useState, useCallback } from 'react';

interface DateInputProps {
  /** Current date value as string (YYYY-MM-DD format) */
  value: string;
  /** Called when date changes */
  onChange: (date: string) => void;
  /** Whether input is disabled */
  disabled?: boolean;
  /** Error message to display */
  error?: string;
  /** Whether to show future date indicator */
  showFutureIndicator?: boolean;
  /** CSS class name */
  className?: string;
  /** Label for the input */
  label?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Called when input is focused */
  onFocus?: () => void;
  /** Called when input loses focus */
  onBlur?: () => void;
}

/**
 * Formats a date string for display
 */
function formatDateForDisplay(dateString: string): string {
  if (!dateString) return '';

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return dateString;
  }
}

/**
 * Checks if a date is in the future
 */
function isFutureDate(dateString: string): boolean {
  if (!dateString) return false;

  try {
    const inputDate = new Date(dateString);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    return inputDate > today;
  } catch {
    return false;
  }
}

/**
 * Validates date input
 */
function validateDate(dateString: string): string | null {
  if (!dateString) {
    return 'Date is required';
  }

  try {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return 'Please enter a valid date';
    }

    // Check if date is too far in the past (more than 10 years)
    const tenYearsAgo = new Date();
    tenYearsAgo.setFullYear(tenYearsAgo.getFullYear() - 10);

    if (date < tenYearsAgo) {
      return 'Date cannot be more than 10 years in the past';
    }

    // Check if date is too far in the future (more than 1 year)
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

    if (date > oneYearFromNow) {
      return 'Date cannot be more than 1 year in the future';
    }

    return null;
  } catch {
    return 'Please enter a valid date';
  }
}

/**
 * Gets today's date in YYYY-MM-DD format
 */
function getTodayString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

/**
 * Gets date string for N days ago
 */
function getDaysAgoString(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}

export default function DateInput({
  value,
  onChange,
  disabled = false,
  error,
  showFutureIndicator = true,
  className = '',
  label = 'Date',
  required = false,
  onFocus,
  onBlur
}: DateInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  /**
   * Handles date input change
   */
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    onChange(newDate);
  }, [onChange]);

  /**
   * Handles input focus
   */
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    onFocus?.();
  }, [onFocus]);

  /**
   * Handles input blur
   */
  const handleBlur = useCallback(() => {
    setIsFocused(false);
    onBlur?.();
  }, [onBlur]);

  /**
   * Quick date buttons for common values
   */
  const quickDates = [
    { label: 'Today', value: getTodayString() },
    { label: 'Yesterday', value: getDaysAgoString(1) },
    { label: '2 days ago', value: getDaysAgoString(2) },
    { label: '1 week ago', value: getDaysAgoString(7) }
  ];

  const handleQuickDate = useCallback((dateValue: string) => {
    onChange(dateValue);
  }, [onChange]);

  // Check for validation error and future date
  const validationError = error || validateDate(value);
  const hasError = Boolean(validationError && value);
  const isFuture = showFutureIndicator && isFutureDate(value);

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor="date-input" className="form-label">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Main input */}
        <input
          id="date-input"
          type="date"
          value={value}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          className={`
            form-input pr-10
            ${hasError ? 'border-red-500 focus:border-red-500' : ''}
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}
          `}
          aria-invalid={hasError}
          aria-describedby={hasError ? 'date-error' : undefined}
        />

        {/* Future date indicator */}
        {isFuture && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <span
              className="text-amber-500 text-sm"
              title="Future date"
              aria-label="This is a future date"
            >
              ⚠️
            </span>
          </div>
        )}

        {/* Calendar icon when not focused */}
        {!isFocused && !isFuture && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
            📅
          </div>
        )}
      </div>

      {/* Display formatted date */}
      {value && !hasError && (
        <div className="text-sm text-gray-600 mt-1">
          {formatDateForDisplay(value)}
          {isFuture && (
            <span className="text-amber-600 ml-2 font-medium">
              (Future date)
            </span>
          )}
        </div>
      )}

      {/* Quick date buttons */}
      {!disabled && (
        <div className="flex flex-wrap gap-1 mt-2">
          <span className="text-xs text-gray-500 mr-2 self-center">Quick:</span>
          {quickDates.map(({ label, value: dateValue }) => (
            <button
              key={label}
              type="button"
              onClick={() => handleQuickDate(dateValue)}
              className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border text-gray-700 transition-colors"
              disabled={disabled}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Error message */}
      {hasError && (
        <div id="date-error" className="form-error" role="alert">
          {validationError}
        </div>
      )}

      {/* Help text */}
      <div className="text-xs text-gray-500 mt-1">
        {isFuture && showFutureIndicator && (
          <span className="text-amber-600">
            ⚠️ Future dates are allowed but will be highlighted
          </span>
        )}
        {!isFuture && (
          <span>
            Dates up to 10 years in the past and 1 year in the future are allowed
          </span>
        )}
      </div>
    </div>
  );
}