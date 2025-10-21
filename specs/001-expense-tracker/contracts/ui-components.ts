/**
 * UI Component Contracts
 *
 * Defines the interface contracts for React components in the expense tracker.
 * These contracts specify props, events, and behavior for consistent component design.
 */

import { Expense, ExpenseCategory, ExpenseFormData, ExpenseSummary } from '../data-model';

/**
 * Form Components
 */

export interface ExpenseFormProps {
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
}

export interface CategorySelectorProps {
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
}

export interface AmountInputProps {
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
}

export interface DateInputProps {
  /** Current date value as string */
  value: string;
  /** Called when date changes */
  onChange: (date: string) => void;
  /** Whether input is disabled */
  disabled?: boolean;
  /** Error message to display */
  error?: string;
  /** Whether to show future date indicator */
  showFutureIndicator?: boolean;
}

/**
 * Display Components
 */

export interface ExpenseListProps {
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
}

export interface ExpenseCardProps {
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
}

export interface DashboardSummaryProps {
  /** Summary data to display */
  summary: ExpenseSummary;
  /** Whether summary is currently loading */
  isLoading?: boolean;
  /** Called when user wants to view all expenses */
  onViewAll?: () => void;
  /** Called when user clicks on category breakdown */
  onCategoryClick?: (category: ExpenseCategory) => void;
}

export interface CategoryBreakdownProps {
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
 * Layout Components
 */

export interface PageLayoutProps {
  /** Page title */
  title: string;
  /** Page content */
  children: React.ReactNode;
  /** Navigation breadcrumbs */
  breadcrumbs?: BreadcrumbItem[];
  /** Action buttons for page header */
  actions?: React.ReactNode;
  /** Whether page is currently loading */
  isLoading?: boolean;
}

export interface NavigationProps {
  /** Current active route */
  currentRoute: string;
  /** Custom CSS class */
  className?: string;
}

export interface HeaderProps {
  /** Application title */
  title?: string;
  /** User information (if auth implemented) */
  user?: null; // Placeholder for future auth
  /** Additional header actions */
  actions?: React.ReactNode;
}

/**
 * Modal Components
 */

export interface ConfirmDialogProps {
  /** Whether dialog is open */
  isOpen: boolean;
  /** Dialog title */
  title: string;
  /** Dialog message */
  message: string;
  /** Confirm button text */
  confirmText?: string;
  /** Cancel button text */
  cancelText?: string;
  /** Called when confirmed */
  onConfirm: () => void;
  /** Called when cancelled */
  onCancel: () => void;
  /** Whether confirm action is dangerous */
  variant?: 'default' | 'danger';
}

export interface ExpenseModalProps {
  /** Whether modal is open */
  isOpen: boolean;
  /** Expense to edit (undefined for new expense) */
  expense?: Expense;
  /** Called when modal should close */
  onClose: () => void;
  /** Called when expense is saved */
  onSave: (expense: Expense) => void;
  /** Modal title override */
  title?: string;
}

/**
 * Utility Components
 */

export interface LoadingSpinnerProps {
  /** Size of spinner */
  size?: 'small' | 'medium' | 'large';
  /** Custom CSS class */
  className?: string;
  /** Loading message */
  message?: string;
}

export interface ErrorBoundaryProps {
  /** Child components */
  children: React.ReactNode;
  /** Fallback UI to render on error */
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
  /** Called when error occurs */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export interface EmptyStateProps {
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
}

/**
 * Hook Contracts
 */

export interface UseExpensesResult {
  /** Array of all expenses */
  expenses: Expense[];
  /** Expense summary data */
  summary: ExpenseSummary;
  /** Whether data is loading */
  isLoading: boolean;
  /** Any error that occurred */
  error: Error | null;
  /** Create new expense */
  createExpense: (formData: ExpenseFormData) => Promise<Expense>;
  /** Update existing expense */
  updateExpense: (id: string, formData: ExpenseFormData) => Promise<Expense>;
  /** Delete expense */
  deleteExpense: (id: string) => Promise<void>;
  /** Refresh data from storage */
  refresh: () => Promise<void>;
}

export interface UseLocalStorageResult<T> {
  /** Current stored value */
  value: T;
  /** Set new value */
  setValue: (value: T | ((prev: T) => T)) => void;
  /** Whether value is loading */
  isLoading: boolean;
  /** Any error that occurred */
  error: Error | null;
  /** Remove value from storage */
  remove: () => void;
}

/**
 * Supporting Types
 */

export interface BreadcrumbItem {
  label: string;
  href?: string;
  isActive?: boolean;
}

export interface ValidationState {
  isValid: boolean;
  errors: Record<string, string[]>;
  touched: Record<string, boolean>;
}

export interface FormState<T> {
  values: T;
  validation: ValidationState;
  isSubmitting: boolean;
  isDirty: boolean;
}

/**
 * Event Handler Types
 */

export type ExpenseEventHandler = (expense: Expense) => void;
export type FormSubmitHandler<T> = (data: T) => void | Promise<void>;
export type CategoryChangeHandler = (category: ExpenseCategory) => void;
export type SearchHandler = (query: string) => void;

/**
 * Component Reference Types for Testing
 */

export interface ExpenseFormRef {
  /** Submit form programmatically */
  submit: () => void;
  /** Reset form to initial state */
  reset: () => void;
  /** Validate form and return result */
  validate: () => boolean;
  /** Get current form values */
  getValues: () => ExpenseFormData;
}

export interface ExpenseListRef {
  /** Refresh list data */
  refresh: () => void;
  /** Scroll to specific expense */
  scrollToExpense: (id: string) => void;
  /** Get currently selected expenses */
  getSelected: () => Expense[];
}