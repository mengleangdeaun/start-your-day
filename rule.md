# UI Design Rules & Guidelines (`start-your-day`)

This document outlines the mandatory UI design conventions and shared component standards for the `start-your-day` application frontend. All developers and AI agents MUST strictly follow these rules when building pages, widgets, and data tables.

---

## 1. Core Visual Principles

The look is clean and flat, and follows Workio. The colours, type sizes and corners live in `app/globals.css`; components only use those names.

### Surfaces
- The page is grey (`bg-background`) and content sits on white panels (`bg-card`, `Card` or `.table-container`). Panels have **no border and no shadow**, and never sit inside another panel.
- A shadow means "this floats": `shadow-md` for menus and popovers, `shadow-lg` for dialogs. Nothing else has one.
- Inside a panel, group things with space, `bg-muted` or a `border-b` line.
- Page content is at most 90rem (1440px) wide and centred. The shell layout does this, so a page sets no width of its own.

### Corners
| Class | Size | Use for |
|---|---|---|
| `rounded-sm` | 4px | Checkboxes, tooltips, small chips |
| `rounded-lg` | 8px | Buttons, fields, menu items, blocks inside a panel |
| `rounded-xl` | 12px | Panels, cards, menus, popovers |
| `rounded-2xl` | 16px | Dialogs |
| `rounded-full` | | Badges, avatars |

Shared components already have the right corner. Don't pass `rounded-*` to them.

### Colour
- **Red is the brand.** Use `bg-primary` for the one main button in a view, and `text-primary` for links and the current item. `text-primary` is a slightly different red so that it stays readable, in light and dark.
- Other buttons are `secondary` (or `outline`, which looks the same) or `ghost`. Use `destructive` for delete; it is tinted so it never looks like the main button.
- For status use `success`, `warning`, `destructive` and `info`, each with a soft background (`bg-success-soft text-success`), or the matching `Badge` variant.
- **Do NOT use** palette or hex colours (`bg-emerald-500`, `#334155`), gradients or `dark:` colour overrides. The names above already change with the theme.

### Text
- The font is InterKhmerLooped, for English and Khmer. Don't add another.
- Use `text-xs` (12px) to `text-2xl` (28px), and nothing under 12px. Page text and fields are `text-sm`.
- `font-medium` for labels, `font-semibold` for headings, and nothing heavier. No all-capitals and no letter spacing.

### Controls
- Buttons and fields are 36px high (`h-9`), or 32px with `size="sm"`. Don't set another height on them.
- New fields that aren't an `Input`, `Select` or `Textarea` take their look from `controlClass` in `@/components/ui/control`.
- Icons in a `Button` need no size or margin.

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
  actions={<Button variant="outline">Refresh</Button>}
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
- **Choose several**: Use `MultiSelect` from `@/components/shared/multi-select`.
- **Single Date Picker**: Use `DatePicker` from `@/components/shared/date-picker`.
- **Date Range Picker**: Use `DateRangePicker` from `@/components/shared/date-range-picker`.
- **Color**: Use `ColorPicker` from `@/components/shared/color-picker`, not `<input type="color">`.
- **File**: Use `FileUpload` from `@/components/shared/file-upload`, not `<input type="file">`. It makes photos smaller before they are sent.
- **Files that can be taken off again**: Use `FileList` from `@/components/shared/file-list`.
- **Show a file**: Use `FileLink` or `FilePreview` from `@/components/shared/file-preview`, not a link that leaves the page.

### 2.8. Wide Tables
- **Footer**: Use `TablePagination` from `@/components/shared/table-pagination`.
- **Actions column**: Give its `TableHead` and `TableCell` the `stickyActionsClass` from `@/components/ui/table`, so the buttons stay in view.
- Put a secondary detail (a date, an email, a place) on a second `text-xs text-muted-foreground` line rather than in another column.

### 2.9. Formatted Text (`@/components/ui/rich-text-editor`)
Use `RichTextEditor` for text with formatting. It reads and writes HTML, because the CRM edits the same job text.
```tsx
import { RichTextEditor } from "@/components/ui/rich-text-editor";

<RichTextEditor value={field.value} onChange={field.onChange} aria-labelledby="description-label" />
```

### 2.10. Forms and Setup Pages
- **Setup page** (a short list with add, edit and maybe delete): Use `SettingsPage` from `@/components/shared/settings-page`.
- **Form in a window**: Use `FormDialog`, `DialogForm`, `TextField`, `NumberField` and `CheckField` from `@/components/shared/form-dialog`.
- **Long form on a page**: Show each mistake under its field with `error`, keep the buttons in view, and ask before leaving with `useLeaveQuestion` from `@/hooks/use-leave-question`. See the employee form.
- **Filter a list by employee**: Use `EmployeeFilter` from `@/components/shared/employee-filter`, first in `TableFilters`.
- **Branch, department, employee, shift...**: Use `ChoiceField` (one) or `ChoicesField` (several) from `@/components/shared/choice-field`.
- **Approve or reject**: Use `ReviewForm` from `@/components/shared/review-form`.
- **CRM data**: Use `getCrmList`, `getCrmPage`, `saveToCrm` and `sendCrm` from `@/lib/crm-api`. Pick only the fields the page needs.
