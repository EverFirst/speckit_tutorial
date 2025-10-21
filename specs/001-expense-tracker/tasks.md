# Tasks: Personal Expense Tracker

**Input**: Design documents from `/specs/001-expense-tracker/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are NOT explicitly requested in the feature specification, so no test tasks are included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions
- **Next.js project**: `src/`, `app/`, `tests/` at repository root following plan.md structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure directories: src/server/{models,services,utils}, src/components/{forms,ui,layout}, src/hooks, src/utils, src/types
- [x] T002 Install required dependencies: zod, react-hook-form, @hookform/resolvers
- [x] T003 [P] Configure TypeScript types directory and base configuration in src/types/expense.ts
- [x] T004 [P] Create global CSS imports and styling setup in app/globals.css

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**?†Ô∏è CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 [P] Create Expense interface and ExpenseCategory enum in src/types/expense.ts
- [x] T006 [P] Create ExpenseFormData and ExpenseSummary interfaces in src/types/expense.ts
- [x] T007 [P] Create ExpenseStorageData interface in src/types/expense.ts
- [x] T008 Implement localStorage utility functions in src/utils/storage.ts
- [x] T009 [P] Create Zod validation schemas in src/server/models/ValidationSchemas.ts
- [x] T010 [P] Create base error classes (ValidationError, StorageError, NotFoundError) in src/utils/errors.ts
- [x] T011 Create useLocalStorage generic hook in src/hooks/useLocalStorage.ts
- [x] T012 Create UUID generation utility in src/utils/uuid.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Add New Expense (Priority: P1) ?éØ MVP

**Goal**: Allow users to quickly record expenses with amount, date, category, and description

**Independent Test**: Enter expense details (amount, date, category, description) and verify the expense is saved and can be retrieved

### Implementation for User Story 1

- [x] T013 [P] [US1] Create Expense model class in src/server/models/Expense.ts
- [x] T014 [P] [US1] Create AmountInput component in src/components/forms/AmountInput.tsx
- [x] T015 [P] [US1] Create DateInput component in src/components/forms/DateInput.tsx
- [x] T016 [P] [US1] Create CategorySelector component in src/components/forms/CategorySelector.tsx
- [x] T017 [US1] Create ExpenseForm component in src/components/forms/ExpenseForm.tsx
- [x] T018 [US1] Implement createExpense operation in src/server/services/expenseService.ts
- [x] T019 [US1] Create useExpenses hook in src/hooks/useExpenses.ts
- [x] T020 [US1] Build add expense page in app/expenses/add/page.tsx
- [x] T021 [US1] Add form validation and error handling to ExpenseForm
- [x] T022 [US1] Add success confirmation and navigation after expense creation

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - View Expense History (Priority: P2)

**Goal**: Display all recorded expenses in reverse chronological order for review

**Independent Test**: Add several expenses and verify they appear in chronological list with all details visible

### Implementation for User Story 2

- [x] T023 [P] [US2] Create ExpenseCard component in src/components/ui/ExpenseCard.tsx
- [x] T024 [P] [US2] Create EmptyState component in src/components/ui/EmptyState.tsx
- [x] T025 [US2] Create ExpenseList component in src/components/ui/ExpenseList.tsx
- [x] T026 [US2] Implement getExpenses operation in src/server/services/expenseService.ts
- [x] T027 [US2] Build expense list page in app/expenses/page.tsx
- [x] T028 [US2] Add sorting logic for reverse chronological order
- [x] T029 [US2] Add loading states and error handling for expense list
- [x] T030 [US2] Add navigation links between add and list pages

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Dashboard Overview (Priority: P3)

**Goal**: Show summary of recent spending with basic totals and category breakdown

**Independent Test**: Add expenses across different categories and time periods, verify dashboard shows accurate totals and recent entries

### Implementation for User Story 3

- [x] T031 [P] [US3] Create CategoryBreakdown component in src/components/ui/CategoryBreakdown.tsx
- [x] T032 [P] [US3] Create LoadingSpinner component in src/components/ui/LoadingSpinner.tsx
- [x] T033 [US3] Create DashboardSummary component in src/components/ui/DashboardSummary.tsx
- [x] T034 [US3] Implement getExpenseSummary operation in src/server/services/summaryService.ts
- [x] T035 [US3] Implement monthly total calculation logic in summaryService
- [x] T036 [US3] Implement category breakdown calculation logic in summaryService
- [x] T037 [US3] Build dashboard page in app/(dashboard)/page.tsx
- [x] T038 [US3] Add recent expenses display (5 most recent) to dashboard
- [x] T039 [US3] Add navigation from dashboard to detailed views
- [x] T040 [US3] Optimize dashboard performance for large datasets

**Checkpoint**: At this point, User Stories 1, 2, AND 3 should all work independently

---

## Phase 6: User Story 4 - Delete Expense (Priority: P4)

**Goal**: Allow users to remove incorrectly entered or duplicate expenses

**Independent Test**: Add an expense, delete it, and verify it no longer appears in expense list or affects totals

### Implementation for User Story 4

- [x] T041 [P] [US4] Create ConfirmDialog component in src/components/ui/ConfirmDialog.tsx
- [x] T042 [US4] Implement deleteExpense operation in src/server/services/expenseService.ts
- [x] T043 [US4] Add delete action buttons to ExpenseCard component
- [x] T044 [US4] Add delete confirmation dialog to ExpenseList component
- [x] T045 [US4] Update useExpenses hook to include delete functionality
- [x] T046 [US4] Add optimistic UI updates for delete operations
- [x] T047 [US4] Update dashboard to refresh after expense deletion
- [x] T048 [US4] Add success feedback for delete operations

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T049 [P] Create PageLayout component in src/components/layout/PageLayout.tsx
- [ ] T050 [P] Create Navigation component in src/components/layout/Navigation.tsx
- [ ] T051 [P] Create Header component in src/components/layout/Header.tsx
- [ ] T052 Update home page to redirect to dashboard in app/page.tsx
- [ ] T053 Add consistent navigation between all pages
- [ ] T054 [P] Add currency formatting utility in src/utils/currency.ts
- [ ] T055 [P] Add date formatting utility in src/utils/date.ts
- [ ] T056 [P] Create ErrorBoundary component in src/components/ui/ErrorBoundary.tsx
- [ ] T057 Add error boundaries to all main pages
- [ ] T058 Optimize localStorage operations for performance
- [ ] T059 Add data validation on localStorage read operations
- [ ] T060 Run final validation against success criteria from spec.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 ??P2 ??P3 ??P4)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Independent of US1 but integrates well
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May display US1/US2 data but independently testable
- **User Story 4 (P4)**: Can start after Foundational (Phase 2) - Modifies US1/US2 data but independently testable

### Within Each User Story

- Models and types before services
- Services before components
- Individual components before composite components
- Core implementation before page integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Models and utility components within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all parallel components for User Story 1 together:
Task: "Create AmountInput component in src/components/forms/AmountInput.tsx"
Task: "Create DateInput component in src/components/forms/DateInput.tsx"
Task: "Create CategorySelector component in src/components/forms/CategorySelector.tsx"
Task: "Create Expense model class in src/server/models/Expense.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational ??Foundation ready
2. Add User Story 1 ??Test independently ??Deploy/Demo (MVP!)
3. Add User Story 2 ??Test independently ??Deploy/Demo
4. Add User Story 3 ??Test independently ??Deploy/Demo
5. Add User Story 4 ??Test independently ??Deploy/Demo
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Add Expense)
   - Developer B: User Story 2 (View Expenses)
   - Developer C: User Story 3 (Dashboard)
   - Developer D: User Story 4 (Delete Expense)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- MVP scope: User Story 1 only (add expenses)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
