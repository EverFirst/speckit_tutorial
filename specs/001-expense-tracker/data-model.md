# Data Model: Personal Expense Tracker

**Feature**: Personal Expense Tracker
**Date**: 2025-10-20
**Source**: Derived from functional requirements FR-001 through FR-012

## Core Entities

### Expense

**Description**: Represents a single spending transaction recorded by the user.

**Attributes**:
- `id`: string (UUID v4) - Unique identifier for the expense
- `amount`: number - Monetary amount in USD, positive number with exactly 2 decimal places
- `date`: string (ISO 8601 date format) - Date when expense occurred
- `category`: ExpenseCategory - Required category from predefined list
- `description`: string (optional) - User-provided description, max 200 characters
- `createdAt`: string (ISO 8601 datetime) - Timestamp when expense was created
- `updatedAt`: string (ISO 8601 datetime) - Timestamp when expense was last modified

**Validation Rules**:
- `amount`: Must be positive, maximum $99,999.99, exactly 2 decimal places
- `date`: Valid date, can be future date (with UI indicator)
- `category`: Must be one of predefined ExpenseCategory values
- `description`: Optional, max 200 characters, no special validation
- `id`: Must be unique, generated automatically
- `createdAt`/`updatedAt`: Generated automatically

**Example**:
```typescript
{
  id: "550e8400-e29b-41d4-a716-446655440000",
  amount: 45.67,
  date: "2025-10-20",
  category: "FOOD",
  description: "Lunch at downtown restaurant",
  createdAt: "2025-10-20T14:30:00.000Z",
  updatedAt: "2025-10-20T14:30:00.000Z"
}
```

### ExpenseCategory (Enum)

**Description**: Predefined categories for expense classification.

**Values**:
- `FOOD` - Food and dining expenses
- `TRANSPORTATION` - Travel, gas, public transit
- `ENTERTAINMENT` - Movies, games, recreational activities
- `UTILITIES` - Electric, water, internet, phone bills
- `SHOPPING` - Clothing, electronics, general purchases
- `HEALTHCARE` - Medical expenses, prescriptions, doctor visits
- `OTHER` - Miscellaneous expenses not fitting other categories

**Validation**: Must be one of the above values, no custom categories allowed.

## Derived Data Models

### ExpenseSummary

**Description**: Aggregated view of expense data for dashboard display.

**Attributes**:
- `totalAmount`: number - Sum of all expense amounts
- `monthlyTotal`: number - Sum of expenses for current month
- `categoryBreakdown`: Record<ExpenseCategory, number> - Total spent per category
- `recentExpenses`: Expense[] - Last 5 expenses by creation date
- `expenseCount`: number - Total number of recorded expenses

**Calculation Rules**:
- `monthlyTotal`: Includes expenses where date is in current calendar month
- `categoryBreakdown`: Sum of amounts grouped by category
- `recentExpenses`: Sorted by `createdAt` descending, limited to 5 items

### ExpenseFormData

**Description**: Input data structure for expense creation/editing forms.

**Attributes**:
- `amount`: string - User input for amount (validated before conversion)
- `date`: string - User input for date (validated before conversion)
- `category`: ExpenseCategory | "" - Selected category or empty for validation
- `description`: string - User input for description

**Validation Notes**:
- `amount`: Validated for positive number format before converting to number
- `date`: Validated for proper date format before converting to Date
- `category`: Required field, cannot be empty string

## Data Relationships

### Primary Relationships

- **Expense** entities are standalone with no foreign key relationships
- **ExpenseCategory** is an enumeration, not a separate entity
- **ExpenseSummary** is computed from Expense collection
- **ExpenseFormData** is a temporary state, converts to Expense on submission

### Data Flow

1. **Create Flow**: ExpenseFormData → validation → Expense entity → localStorage
2. **Read Flow**: localStorage → Expense[] → ExpenseSummary (for dashboard)
3. **Update Flow**: Expense entity → validation → updated Expense → localStorage
4. **Delete Flow**: Expense.id → remove from localStorage → recalculate summaries

## Storage Schema

### LocalStorage Structure

**Key**: `expense-tracker-data`

**Value Structure**:
```typescript
{
  version: "1.0.0",
  expenses: Expense[],
  lastUpdated: string // ISO 8601 datetime
}
```

**Schema Evolution**:
- Version field enables future migrations
- Backward compatibility maintained through version checks
- Data corruption detection through validation on load

### Data Constraints

- **Size Limit**: ~5-10MB localStorage limit, approximately 50,000-100,000 expense records
- **Persistence**: Data survives browser restart, lost on browser data clear
- **Concurrency**: Single-user application, no concurrent access concerns
- **Backup**: No automatic backup, user responsible for data export (future feature)

## Type Definitions

```typescript
// Core expense entity
interface Expense {
  id: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// Predefined expense categories
enum ExpenseCategory {
  FOOD = "FOOD",
  TRANSPORTATION = "TRANSPORTATION",
  ENTERTAINMENT = "ENTERTAINMENT",
  UTILITIES = "UTILITIES",
  SHOPPING = "SHOPPING",
  HEALTHCARE = "HEALTHCARE",
  OTHER = "OTHER"
}

// Dashboard summary data
interface ExpenseSummary {
  totalAmount: number;
  monthlyTotal: number;
  categoryBreakdown: Record<ExpenseCategory, number>;
  recentExpenses: Expense[];
  expenseCount: number;
}

// Form input data
interface ExpenseFormData {
  amount: string;
  date: string;
  category: ExpenseCategory | "";
  description: string;
}

// LocalStorage data structure
interface ExpenseStorageData {
  version: string;
  expenses: Expense[];
  lastUpdated: string;
}
```