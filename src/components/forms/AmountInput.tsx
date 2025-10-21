/**
 * AmountInput component for Personal Expense Tracker
 * Specialized input for monetary amounts with validation and formatting
 */

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';

interface AmountInputProps {
  /** Current amount value as string */
  value: string;
  /** Called when amount changes */
  onChange: (amount: string) => void;
  /** Whether input is disabled */
  disabled?: boolean;
  /** Error message to display */
  error?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Maximum allowed amount */
  maxAmount?: number;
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
 * Formats a numeric value to currency display format
 */
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

/**
 * Cleans input value to only allow valid numeric characters
 */
function cleanNumericInput(input: string): string {
  // Remove all non-numeric characters except decimal point
  let cleaned = input.replace(/[^0-9.]/g, '');

  // Ensure only one decimal point
  const parts = cleaned.split('.');
  if (parts.length > 2) {
    cleaned = parts[0] + '.' + parts.slice(1).join('');
  }

  // Limit to 2 decimal places
  if (parts.length === 2 && parts[1].length > 2) {
    cleaned = parts[0] + '.' + parts[1].substring(0, 2);
  }

  return cleaned;
}

/**
 * Validates if amount is within acceptable range
 */
function validateAmount(amount: string, maxAmount: number = 99999.99): string | null {
  if (!amount) {
    return 'Amount is required';
  }

  const numericValue = parseFloat(amount);

  if (isNaN(numericValue)) {
    return 'Please enter a valid amount';
  }

  if (numericValue <= 0) {
    return 'Amount must be greater than zero';
  }

  if (numericValue > maxAmount) {
    return `Amount cannot exceed ${formatCurrency(maxAmount)}`;
  }

  return null;
}

export default function AmountInput({
  value,
  onChange,
  disabled = false,
  error,
  placeholder = '0.00',
  maxAmount = 99999.99,
  className = '',
  label = 'Amount',
  required = false,
  onFocus,
  onBlur
}: AmountInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update display value when prop value changes
  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  /**
   * Handles input change with validation and cleaning
   */
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const cleanedValue = cleanNumericInput(rawValue);

    // Update display value immediately for responsive UI
    setDisplayValue(cleanedValue);

    // Validate and update parent
    const validationError = validateAmount(cleanedValue, maxAmount);
    if (!validationError || cleanedValue === '') {
      onChange(cleanedValue);
    }
  }, [onChange, maxAmount]);

  /**
   * Handles input focus
   */
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    onFocus?.();
  }, [onFocus]);

  /**
   * Handles input blur with final formatting
   */
  const handleBlur = useCallback(() => {
    setIsFocused(false);

    // Format value on blur if valid
    if (displayValue && !isNaN(parseFloat(displayValue))) {
      const formatted = parseFloat(displayValue).toFixed(2);
      setDisplayValue(formatted);
      onChange(formatted);
    }

    onBlur?.();
  }, [displayValue, onChange, onBlur]);

  /**
   * Handles key press for special behaviors
   */
  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow only numbers, decimal point, backspace, delete, tab, escape, enter
    const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    const allowedChars = /[0-9.]/;

    if (!allowedKeys.includes(e.key) && !allowedChars.test(e.key)) {
      e.preventDefault();
    }

    // Prevent multiple decimal points
    if (e.key === '.' && displayValue.includes('.')) {
      e.preventDefault();
    }
  }, [displayValue]);

  /**
   * Quick amount buttons for common values
   */
  const quickAmounts = [5, 10, 25, 50, 100];

  const handleQuickAmount = useCallback((amount: number) => {
    const formatted = amount.toFixed(2);
    setDisplayValue(formatted);
    onChange(formatted);
    inputRef.current?.focus();
  }, [onChange]);

  // Calculate if current value has validation error
  const validationError = error || validateAmount(displayValue, maxAmount);
  const hasError = Boolean(validationError && displayValue);

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor="amount-input" className="form-label">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Currency symbol */}
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
          $
        </div>

        {/* Main input */}
        <input
          ref={inputRef}
          id="amount-input"
          type="text"
          inputMode="decimal"
          value={displayValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyPress={handleKeyPress}
          disabled={disabled}
          placeholder={placeholder}
          className={`
            form-input pl-8 pr-4 text-right
            ${hasError ? 'border-red-500 focus:border-red-500' : ''}
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}
          `}
          aria-invalid={hasError}
          aria-describedby={hasError ? 'amount-error' : undefined}
        />

        {/* Preview of formatted amount */}
        {isFocused && displayValue && !isNaN(parseFloat(displayValue)) && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
            {formatCurrency(parseFloat(displayValue))}
          </div>
        )}
      </div>

      {/* Quick amount buttons */}
      {!disabled && (
        <div className="flex gap-1 mt-2">
          <span className="text-xs text-gray-500 mr-2 self-center">Quick:</span>
          {quickAmounts.map(amount => (
            <button
              key={amount}
              type="button"
              onClick={() => handleQuickAmount(amount)}
              className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border text-gray-700 transition-colors"
              disabled={disabled}
            >
              ${amount}
            </button>
          ))}
        </div>
      )}

      {/* Error message */}
      {hasError && (
        <div id="amount-error" className="form-error" role="alert">
          {validationError}
        </div>
      )}

      {/* Help text */}
      <div className="text-xs text-gray-500 mt-1">
        Maximum amount: {formatCurrency(maxAmount)}
      </div>
    </div>
  );
}