# UI Design Rules & Guidelines (`start-your-day`)

This document outlines the mandatory UI design conventions and shared component standards for the `start-your-day` application frontend. All developers and AI agents MUST strictly follow these rules when building pages, widgets, and data tables.

---

## 1. Core Visual Principles

### ❌ No Thick Shadows
- **Do NOT use** `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`, or heavy drop shadows on cards, dialogs, or tables.
- **Do use** clean borders (`border border-border`) and background contrast (`bg-card`, `bg-muted/30`).
- If subtle separation is needed, use `shadow-xs` or `shadow-none`.

### ❌ No Heavy Rounded Corners
- **Do NOT use** heavy corner rounding like `rounded-2xl`, `rounded-3xl`, or custom large pixel radiuses for containers, cards, and tables.
- **Do use** standard subtle component radii (`rounded-md`, `rounded-lg`, or standard shadcn default rounded classes).

### ❌ No Excessive Custom Styling on shadcn Components
- **Do NOT add** heavy ad-hoc inline background gradients, custom colored borders (e.g. `border-blue-500`), or custom color overrides to standard shadcn components (`Button`, `Input`, `Select`, `Dialog`, `Badge`, `Table`).
- **Do rely** on standard design tokens: `bg-background`, `bg-card`, `border-border`, `text-foreground`, `text-muted-foreground`, `text-primary`, `bg-muted/40`.

---

## 2. Mandatory Shared Component Library

Always check and reuse pre-existing shared components from `@/components/shared/` and `@/components/page-header.tsx` before writing custom table layouts, headers, modals, or filter bars.

### 2.1. Page Header (`@/components/page-header`)
Use `PageHeaderComposed` (or `PageHeader` sub-components) for standard page headers.
```tsx
import { PageHeaderComposed } from "@/components/page-header";

<PageHeaderComposed
  title="Attendance Records"
  description="Track daily employee clock-in, clock-out, session timestamps, and punctuality logs."
  actions={<Button variant="outline" size="sm">Refresh</Button>}
/>
```

### 2.2. Table Filters Bar (`@/components/shared/table-filters`)
Use `TableFilters` for search inputs, per-page dropdowns, and custom select filters.
```tsx
import { TableFilters } from "@/components/shared/table-filters";

<TableFilters
  search={search}
  onSearchChange={setSearch}
  searchPlaceholder="Search by name or ID..."
  hasActiveFilters={hasActiveFilters}
  onClearFilters={handleClearFilters}
  perPage={perPage}
  onPerPageChange={setPerPage}
>
  {/* Additional select dropdowns */}
</TableFilters>
```

### 2.3. Empty State (`@/components/shared/table-empty`)
Use `TableEmpty` when tables have no data.
```tsx
import { TableEmpty } from "@/components/shared/table-empty";

<TableEmpty
  title="No attendance records found"
  description="Try adjusting your search criteria or date filters."
/>
```

### 2.4. Loading State (`@/components/shared/table-loading`)
Use `TableLoading` while table data is being fetched.
```tsx
import { TableLoading } from "@/components/shared/table-loading";

<TableLoading columns={9} rows={8} />
```

### 2.5. Delete Modal (`@/components/shared/delete-modal`)
Use `DeleteModal` for delete confirmation dialogs.
```tsx
import { DeleteModal } from "@/components/shared/delete-modal";

<DeleteModal
  open={isDeleteOpen}
  onOpenChange={setIsDeleteOpen}
  onConfirm={handleDelete}
  isDeleting={isDeleting}
  itemName="Attendance Log #105"
/>
```

### 2.6. Action Buttons (`@/components/shared/action-button`)
Use `ActionButton` for table row icons (View, Edit, Delete, Link, Copy, etc.).
```tsx
import { ActionButton } from "@/components/shared/action-button";

<ActionButton actionType="view" onClick={() => handleView(record)} />
<ActionButton actionType="delete" onClick={() => handleDelete(record.id)} />
```

### 2.7. Selection & Date Inputs
- **Searchable Select**: Use `SearchableSelect` from `@/components/shared/searchable-select`.
- **Single Date Picker**: Use `DatePicker` from `@/components/shared/date-picker`.
- **Date Range Picker**: Use `DateRangePicker` from `@/components/shared/date-range-picker`.
- **Pagination Pages**: Use `PaginationPages` from `@/components/shared/pagination-pages`.
