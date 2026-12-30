"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/form-select";
import { CheckField, DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { TimePicker } from "@/components/shared/time-picker";
import { getWorkingShiftsAction, saveWorkingShiftAction } from "@/app/actions/settings-actions";

import {
  DayHours,
  DayKind,
  WorkingShift,
  WorkingShiftPayload,
  dayKindOptions,
  dayProblem,
  formatHours,
  hasBreak,
  newHours,
  shiftDays,
} from "./shifts";

export default function WorkingShiftsPage() {
  return (
    <PermissionGuard permission="manage_working_shifts">
      {/* No delete: employees on the shift would be left without one */}
      <SettingsPage<WorkingShift, WorkingShiftPayload>
        title="Working Shifts"
        description="The days and hours employees work."
        noun="working shift"
        queryKey="working-shifts"
        columns={[
          {
            label: "Hours",
            cell: (shift) => formatHours(shift.hours).map((line) => <div key={line}>{line}</div>),
          },
        ]}
        list={getWorkingShiftsAction}
        save={saveWorkingShiftAction}
        Form={WorkingShiftForm}
      />
    </PermissionGuard>
  );
}

function WorkingShiftForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: WorkingShift | null; onSave: (payload: WorkingShiftPayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [hours, setHours] = useState(item?.hours ?? newHours);
  const [isActive, setIsActive] = useState(item?.status ?? true);

  const works = shiftDays.some((day) => hours[day].kind !== "off");
  const firstWorkDay = shiftDays.find((day) => hours[day].kind !== "off");

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim()) && works && shiftDays.every((day) => !dayProblem(hours[day]))}
      onSubmit={() => onSave({ name: name.trim(), description: description.trim(), hours, status: isActive })}
    >
      <TextField
        id="shift-name"
        label="Name *"
        value={name}
        onChange={setName}
        placeholder="e.g. Office hours"
        maxLength={255}
        required
      />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold">Hours</h3>
          {firstWorkDay && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setHours((prev) => {
                  const next = { ...prev };
                  for (const day of shiftDays) if (prev[day].kind !== "off") next[day] = prev[firstWorkDay];
                  return next;
                })
              }
            >
              Same hours as <span className="capitalize">{firstWorkDay}</span>
            </Button>
          )}
        </div>
        {shiftDays.map((day) => (
          <DayFields
            key={day}
            name={day[0].toUpperCase() + day.slice(1)}
            day={hours[day]}
            onChange={(part) => setHours((prev) => ({ ...prev, [day]: { ...prev[day], ...part } }))}
          />
        ))}
      </section>

      <TextField
        id="shift-description"
        label="Description"
        value={description}
        onChange={setDescription}
        multiline
      />
      <CheckField
        label="Active"
        hint="Can be chosen for employees. Those who already have it keep it."
        checked={isActive}
        onChange={setIsActive}
      />
      {item && <p className="text-xs text-muted-foreground">Days already recorded keep the old hours.</p>}
    </DialogForm>
  );
}

function DayFields({
  name,
  day,
  onChange,
}: {
  name: string;
  day: DayHours;
  onChange: (part: Partial<DayHours>) => void;
}) {
  const id = `shift-${name}`;
  const problem = dayProblem(day);

  return (
    <fieldset className="space-y-3 rounded-lg bg-muted p-3">
      <div className="grid items-center gap-2 sm:grid-cols-[7rem_1fr]">
        <label htmlFor={id} className="font-medium">
          {name}
        </label>
        <FormSelect
          id={id}
          value={day.kind}
          onValueChange={(kind) => kind && onChange({ kind: kind as DayKind })}
          options={dayKindOptions}
        />
      </div>
      {day.kind !== "off" && (
        <TimeRange
          label={`${name} work`}
          start={day.start}
          end={day.end}
          onChange={(start, end) => onChange({ start, end })}
        />
      )}
      {day.kind === "continuous" && (
        <CheckField label="Break" checked={day.has_break} onChange={(has_break) => onChange({ has_break })} />
      )}
      {day.kind === "split" && <p>Break</p>}
      {hasBreak(day) && (
        <TimeRange
          label={`${name} break`}
          start={day.break_start}
          end={day.break_end}
          onChange={(break_start, break_end) => onChange({ break_start, break_end })}
        />
      )}
      {problem && (
        <p role="alert" className="text-xs text-destructive">
          {problem}
        </p>
      )}
    </fieldset>
  );
}

function TimeRange({
  label,
  start,
  end,
  onChange,
}: {
  label: string;
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <TimePicker
        aria-label={`${label} from`}
        value={start}
        onChange={(value) => onChange(value, end)}
        placeholder="From"
      />
      <span aria-hidden>–</span>
      <TimePicker
        aria-label={`${label} until`}
        value={end}
        onChange={(value) => onChange(start, value)}
        placeholder="Until"
      />
    </div>
  );
}
