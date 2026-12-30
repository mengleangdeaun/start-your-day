"use client";

import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/form-select";
import { ChoicesField, useChoices } from "@/components/shared/choice-field";
import { DatePicker } from "@/components/shared/date-picker";
import { CheckField, DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { deleteHolidayAction, getHolidaysAction, saveHolidayAction } from "@/app/actions/day-off-actions";
import { listNames } from "@/lib/list-names";
import { cambodiaDay } from "@/lib/today";

import { formatLeaveDates } from "../leave";
import { Holiday, HolidayPayload, holidayCategories } from "./holidays";

export default function HolidaysPage() {
  return (
    <PermissionGuard permission="manage_holidays">
      <SettingsPage<Holiday, HolidayPayload>
        group="Leave"
        title="Holidays"
        description="Days the company is closed, for everyone or for some branches."
        noun="holiday"
        queryKey="holidays"
        columns={[
          {
            label: "Dates",
            cell: (holiday) => (
              <>
                <div>{formatLeaveDates(holiday)}</div>
                {holiday.is_half_day && <div className="text-xs text-muted-foreground">Half day</div>}
              </>
            ),
          },
          {
            label: "Kind",
            cell: ({ category }) => holidayCategories.find(({ value }) => value === category)?.label ?? category,
          },
          {
            label: "For",
            cell: ({ branches, employees }) =>
              branches.length + employees.length ? listNames([...branches, ...employees]) : "Everyone",
          },
          { label: "Pay", cell: (holiday) => (holiday.is_paid ? "Paid" : "Unpaid") },
        ]}
        list={getHolidaysAction}
        save={saveHolidayAction}
        remove={deleteHolidayAction}
        Form={HolidayForm}
      />
    </PermissionGuard>
  );
}

const toIds = (choices?: { id: number }[]) => choices?.map(({ id }) => id) ?? [];

function HolidayForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: Holiday | null; onSave: (payload: HolidayPayload) => void }) {
  const [form, setForm] = useState({
    name: item?.name ?? "",
    description: item?.description ?? "",
    category: item?.category ?? holidayCategories[0].value,
    start_date: item?.start_date ?? cambodiaDay(),
    end_date: item?.end_date ?? cambodiaDay(),
    is_paid: item?.is_paid ?? true,
    is_half_day: item?.is_half_day ?? false,
  });
  const change = (part: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...part }));
  const [branchIds, setBranchIds] = useState(toIds(item?.branches));
  const [employeeIds, setEmployeeIds] = useState<number[] | null>(null);
  const { data: branches } = useChoices("branches");

  const categories = holidayCategories.some(({ value }) => value === form.category)
    ? holidayCategories
    : [...holidayCategories, { value: form.category, label: form.category }];
  const isForEveryone = branchIds.length === 0 && (employeeIds ?? toIds(item?.employees)).length === 0;

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(form.name.trim() && form.start_date && form.end_date)}
      onSubmit={() =>
        onSave({
          ...form,
          name: form.name.trim(),
          description: form.description.trim(),
          branch_ids: branchIds,
          ...(employeeIds && { employee_ids: employeeIds }),
        })
      }
    >
      <TextField
        id="holiday-name"
        label="Name *"
        value={form.name}
        onChange={(name) => change({ name })}
        placeholder="e.g. Khmer New Year"
        maxLength={255}
        required
      />
      <div className="space-y-1.5">
        <Label htmlFor="holiday-kind">Kind</Label>
        <FormSelect
          id="holiday-kind"
          value={form.category}
          onValueChange={(category) => category && change({ category })}
          options={categories}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="holiday-start">First day *</Label>
          <DatePicker
            id="holiday-start"
            value={form.start_date}
            onChange={(start_date) =>
              change({ start_date, end_date: form.end_date < start_date ? start_date : form.end_date })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="holiday-end">Last day *</Label>
          <DatePicker
            id="holiday-end"
            value={form.end_date}
            onChange={(end_date) =>
              change({ end_date, start_date: end_date < form.start_date ? end_date : form.start_date })
            }
          />
        </div>
      </div>
      <CheckField label="Half day" checked={form.is_half_day} onChange={(is_half_day) => change({ is_half_day })} />
      <CheckField label="Paid" checked={form.is_paid} onChange={(is_paid) => change({ is_paid })} />

      <section className="space-y-4">
        <h3 className="text-base font-semibold">Who has it</h3>
        <ChoicesField
          id="holiday-branches"
          label="Branches"
          kind="branches"
          current={item?.branches}
          value={branchIds}
          onChange={setBranchIds}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!branches}
          onClick={() => branches && setBranchIds(toIds(branches))}
        >
          Choose all branches
        </Button>
        <ChoicesField
          id="holiday-employees"
          label="Employees"
          kind="employees"
          current={item?.employees}
          value={employeeIds ?? toIds(item?.employees)}
          onChange={setEmployeeIds}
        />
        {isForEveryone && (
          <p role="status" className="text-xs text-warning">
            This counts as a holiday for everyone, but employees don&apos;t see it in their app calendar. To show
            it there, choose all branches.
          </p>
        )}
      </section>

      <TextField
        id="holiday-description"
        label="Description"
        value={form.description}
        onChange={(description) => change({ description })}
        multiline
      />
    </DialogForm>
  );
}
