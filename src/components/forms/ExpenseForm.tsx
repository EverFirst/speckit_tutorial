/**
 * ExpenseForm component for Personal Expense Tracker
 * Main form for creating and editing expenses
 */

'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ExpenseFormData, ExpenseCategory } from '../../types/expense';
import { ExpenseFormInputSchema } from '../../server/models/ValidationSchemas';

/**
 * Form input type (matches the form state)
 */
type ExpenseFormInput = {
  amount: string;
  date: string;
  category: ExpenseCategory | '';
  description: string;
};
import AmountInput from './AmountInput';
import DateInput from './DateInput';
import CategorySelector from './CategorySelector';

interface ExpenseFormProps {
  /** Initial data for editing (undefined for new expense) */
  initialData?: Partial<ExpenseFormData>;
  /** Called when form is submitted with valid data */
  onSubmit: (formData: ExpenseFormData) => void | Promise<void>;
  /** Called when form is cancelled */
  onCancel?: () => void;
  /** Whether form is currently submitting */
  isSubmitting?: boolean;
  /** Whether form is in edit mode vs create mode */
  mode: 'create' | 'edit';
  /** Custom submit button text */
  submitText?: string;
  /** Custom cancel button text */
  cancelText?: string;
  /** Whether to show cancel button */
  showCancel?: boolean;
}

/**
 * Default form values
 */
const DEFAULT_VALUES: ExpenseFormInput = {
  amount: '',
  date: new Date().toISOString().split('T')[0], // Today's date
  category: '' as ExpenseCategory | '',
  description: ''
};

export default function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  mode = 'create',
  submitText,
  cancelText = 'Cancel',
  showCancel = true
}: ExpenseFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Determine submit button text
  const defaultSubmitText = mode === 'create' ? 'Add Expense' : 'Update Expense';
  const finalSubmitText = submitText || (isSubmitting ? 'Saving...' : defaultSubmitText);

  // Set up form with react-hook-form and Zod validation
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
    reset,
    watch,
    setValue
  } = useForm<ExpenseFormInput>({
    resolver: zodResolver(ExpenseFormInputSchema),
    defaultValues: { ...DEFAULT_VALUES, ...initialData },
    mode: 'onChange'
  });

  // Watch form values for dynamic updates
  const watchedValues = watch();

  /**
   * Handles form submission
   */
  const handleFormSubmit = useCallback(async (data: ExpenseFormInput) => {
    try {
      setIsLoading(true);

      // Validate category is selected
      if (!data.category) {
        throw new Error('Please select a category');
      }

      // Ensure we have a proper ExpenseFormData object
      const formData: ExpenseFormData = {
        amount: data.amount,
        date: data.date,
        category: data.category as ExpenseCategory,
        description: data.description || ''
      };

      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
      // Error handling is managed by parent component
    } finally {
      setIsLoading(false);
    }
  }, [onSubmit]);

  /**
   * Handles form reset
   */
  const handleReset = useCallback(() => {
    reset({ ...DEFAULT_VALUES, ...initialData });
  }, [reset, initialData]);

  /**
   * Quick fill buttons for common expense scenarios
   */
  const quickFillOptions = [
    {
      label: 'Coffee',
      data: { amount: '5.00', category: ExpenseCategory.FOOD, description: 'Coffee' }
    },
    {
      label: 'Lunch',
      data: { amount: '15.00', category: ExpenseCategory.FOOD, description: 'Lunch' }
    },
    {
      label: 'Gas',
      data: { amount: '40.00', category: ExpenseCategory.TRANSPORTATION, description: 'Gas fill-up' }
    },
    {
      label: 'Parking',
      data: { amount: '10.00', category: ExpenseCategory.TRANSPORTATION, description: 'Parking fee' }
    }
  ];

  const handleQuickFill = useCallback((option: typeof quickFillOptions[0]) => {
    setValue('amount', option.data.amount);
    setValue('category', option.data.category);
    setValue('description', option.data.description);
  }, [setValue]);

  // Update form when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      reset({ ...DEFAULT_VALUES, ...initialData });
    }
  }, [initialData, reset]);

  const formDisabled = isSubmitting || isLoading;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Quick fill options (only for create mode) */}
      {mode === 'create' && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Quick Fill:</h3>
          <div className="flex flex-wrap gap-2">
            {quickFillOptions.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => handleQuickFill(option)}
                disabled={formDisabled}
                className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Amount field */}
      <Controller
        name="amount"
        control={control}
        render={({ field: { value, onChange, onBlur, name } }) => (
          <AmountInput
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            error={errors.amount?.message}
            disabled={formDisabled}
            required
            placeholder="0.00"
            maxAmount={99999.99}
          />
        )}
      />

      {/* Date field */}
      <Controller
        name="date"
        control={control}
        render={({ field: { value, onChange, onBlur, name } }) => (
          <DateInput
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            error={errors.date?.message}
            disabled={formDisabled}
            required
            showFutureIndicator
          />
        )}
      />

      {/* Category field */}
      <Controller
        name="category"
        control={control}
        render={({ field: { value, onChange, onBlur, name } }) => (
          <CategorySelector
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            error={errors.category?.message}
            disabled={formDisabled}
            required
          />
        )}
      />

      {/* Description field */}
      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Description
          <span className="text-gray-500 text-sm ml-1">(optional)</span>
        </label>
        <Controller
          name="description"
          control={control}
          render={({ field: { value, onChange, onBlur, name } }) => (
            <textarea
              id="description"
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              disabled={formDisabled}
              placeholder="Add a note about this expense..."
              maxLength={200}
              rows={3}
              className={`
                form-input resize-none
                ${errors.description ? 'border-red-500 focus:border-red-500' : ''}
                ${formDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}
              `}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : undefined}
            />
          )}
        />
        {errors.description && (
          <div id="description-error" className="form-error" role="alert">
            {errors.description.message}
          </div>
        )}
        <div className="text-xs text-gray-500 mt-1">
          {watchedValues.description?.length || 0}/200 characters
        </div>
      </div>

      {/* Form preview */}
      {watchedValues.amount && watchedValues.category && (
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h3 className="text-sm font-medium text-blue-800 mb-2">Preview:</h3>
          <div className="text-sm text-blue-700">
            <span className="font-semibold">${watchedValues.amount}</span>
            {' '} for {' '}
            <span className="font-medium">{watchedValues.category}</span>
            {watchedValues.description && (
              <>
                {' '} - {watchedValues.description}
              </>
            )}
            {watchedValues.date && (
              <div className="text-xs text-blue-600 mt-1">
                on {new Date(watchedValues.date).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
        {/* Submit button */}
        <button
          type="submit"
          disabled={formDisabled || !isValid}
          className={`
            btn btn-primary flex-1 sm:flex-none
            ${formDisabled || !isValid ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {isLoading && (
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          {finalSubmitText}
        </button>

        {/* Cancel button */}
        {showCancel && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={formDisabled}
            className="btn btn-secondary"
          >
            {cancelText}
          </button>
        )}

        {/* Reset button (only show if form is dirty) */}
        {isDirty && (
          <button
            type="button"
            onClick={handleReset}
            disabled={formDisabled}
            className="btn btn-secondary sm:ml-auto"
          >
            Reset
          </button>
        )}
      </div>

      {/* Form debug info (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <details className="text-xs text-gray-500 mt-4">
          <summary className="cursor-pointer">Debug Info</summary>
          <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto">
            {JSON.stringify({
              values: watchedValues,
              errors,
              isValid,
              isDirty,
              isSubmitting,
              isLoading
            }, null, 2)}
          </pre>
        </details>
      )}
    </form>
  );
}