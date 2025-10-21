/**
 * Zod validation schemas for Personal Expense Tracker
 * Based on data-model.md specification and functional requirements
 */

import { z } from 'zod';
import { ExpenseCategory } from '../../types/expense';

/**
 * Validation schema for ExpenseCategory enum
 */
export const ExpenseCategorySchema = z.nativeEnum(ExpenseCategory, {
  message: 'Please select a valid expense category'
});

/**
 * Validation schema for expense amounts
 * Requirements: Positive numbers, max $99,999.99, exactly 2 decimal places
 */
export const AmountSchema = z
  .string()
  .min(1, 'Amount is required')
  .refine(
    (val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num > 0;
    },
    { message: 'Amount must be a positive number' }
  )
  .refine(
    (val) => {
      const num = parseFloat(val);
      return num <= 99999.99;
    },
    { message: 'Amount cannot exceed $99,999.99' }
  )
  .refine(
    (val) => {
      // Check for exactly 2 decimal places or whole number
      const decimalRegex = /^\d+(\.\d{1,2})?$/;
      return decimalRegex.test(val);
    },
    { message: 'Amount must have at most 2 decimal places' }
  )
  .transform((val) => parseFloat(val));

/**
 * Validation schema for expense dates
 * Accepts ISO date strings, validates format
 */
export const DateSchema = z
  .string()
  .min(1, 'Date is required')
  .refine(
    (val) => {
      const date = new Date(val);
      return !isNaN(date.getTime());
    },
    { message: 'Please enter a valid date' }
  )
  .refine(
    (val) => {
      // Check if date is not too far in the past (more than 10 years)
      const date = new Date(val);
      const tenYearsAgo = new Date();
      tenYearsAgo.setFullYear(tenYearsAgo.getFullYear() - 10);
      return date >= tenYearsAgo;
    },
    { message: 'Date cannot be more than 10 years in the past' }
  )
  .refine(
    (val) => {
      // Check if date is not too far in the future (more than 1 year)
      const date = new Date(val);
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      return date <= oneYearFromNow;
    },
    { message: 'Date cannot be more than 1 year in the future' }
  );

/**
 * Validation schema for expense descriptions
 * Optional field with max 200 characters
 */
export const DescriptionSchema = z
  .string()
  .max(200, 'Description cannot exceed 200 characters')
  .optional()
  .or(z.literal(''));

/**
 * Validation schema for UUID strings
 */
export const UUIDSchema = z
  .string()
  .uuid('Invalid ID format');

/**
 * Validation schema for raw form input (before transformation)
 */
export const ExpenseFormInputSchema = z.object({
  amount: z.string().min(1, 'Amount is required'),
  date: z.string().min(1, 'Date is required'),
  category: z.union([ExpenseCategorySchema, z.literal('')]).refine(val => val !== '', { message: 'Please select a category' }),
  description: z.string()
});

/**
 * Complete validation schema for expense form data
 * Used for form validation before creating/updating expenses
 */
export const ExpenseFormDataSchema = z.object({
  amount: AmountSchema,
  date: DateSchema,
  category: z.union([ExpenseCategorySchema, z.literal('')])
    .refine(val => val !== '', { message: 'Please select a category' })
    .transform(val => val as ExpenseCategory),
  description: DescriptionSchema
});

/**
 * Validation schema for complete expense entity
 * Used for validating stored expense data
 */
export const ExpenseSchema = z.object({
  id: UUIDSchema,
  amount: z.number().positive().max(99999.99),
  date: z.string().datetime({ offset: true }).or(z.string().date()),
  category: ExpenseCategorySchema,
  description: z.string().max(200).optional(),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true })
});

/**
 * Validation schema for expense storage data structure
 */
export const ExpenseStorageDataSchema = z.object({
  version: z.string().min(1),
  expenses: z.array(ExpenseSchema),
  lastUpdated: z.string().datetime({ offset: true })
});

/**
 * Validation schema for expense summary data
 */
export const ExpenseSummarySchema = z.object({
  totalAmount: z.number().min(0),
  monthlyTotal: z.number().min(0),
  categoryBreakdown: z.record(ExpenseCategorySchema, z.number().min(0)),
  recentExpenses: z.array(ExpenseSchema).max(5),
  expenseCount: z.number().int().min(0)
});

/**
 * Type inference for validated data
 */
export type ValidatedExpenseFormData = z.infer<typeof ExpenseFormDataSchema>;
export type ValidatedExpense = z.infer<typeof ExpenseSchema>;
export type ValidatedExpenseStorageData = z.infer<typeof ExpenseStorageDataSchema>;
export type ValidatedExpenseSummary = z.infer<typeof ExpenseSummarySchema>;

/**
 * Validation helper functions
 */

/**
 * Validates and transforms expense form data
 * @param data - Raw form data to validate
 * @returns Validation result with parsed data or errors
 */
export function validateExpenseFormData(data: unknown) {
  return ExpenseFormDataSchema.safeParse(data);
}

/**
 * Validates expense entity data
 * @param data - Expense data to validate
 * @returns Validation result
 */
export function validateExpense(data: unknown) {
  return ExpenseSchema.safeParse(data);
}

/**
 * Validates storage data structure
 * @param data - Storage data to validate
 * @returns Validation result
 */
export function validateStorageData(data: unknown) {
  return ExpenseStorageDataSchema.safeParse(data);
}