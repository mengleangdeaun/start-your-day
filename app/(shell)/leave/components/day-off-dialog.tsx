"use client";

import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/form-select";
import { DatePicker } from "@/components/shared/date-picker";
import { CheckField, DialogForm, DialogFormProps, FormDialog, TextField } from "@/components/shared/form-dialog";
import { saveDayOffAction } from "@/app/actions/day-off-actions";
import { cambodiaDay } from "@/lib/today";
import {
  DayOffEmployee,
  DayOffFrequency,
  DayOffPattern,
  DayOffPayload,
  frequencyOptions,
  isPatternComplete,
  periodOf,
  weekDays,
  weekOptions,
} from "../day-off";

export function DayOffDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: DayOffEmployee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: async (payload: DayOffPayload) => {
      const res = await saveDayOffAction(payload);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Day off saved");
      onOpenChange(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["day-offs"] }),
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Set day off"
      description={[employee?.full_name, employee?.employee_id].filter(Boolean).join(" · ")}
    >
      {employee && (
        <DayOffForm
          employee={employee}
          onSave={save.mutate}
          submitLabel="Save day off"
          onCancel={() => onOpenChange(false)}
          isSaving={save.isPending}
        />
      )}
    </FormDialog>
  );
}

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

function DayOffForm({
  employee,
  onSave,
  ...formProps
}: DialogFormProps & { employee: DayOffEmployee; onSave: (payload: DayOffPayload) => void }) {
  const current = employee.day_off;
  const today = cambodiaDay();
  const [pattern, setPattern] = useState<DayOffPattern>({
    frequency: current?.frequency ?? "weekly",
    days_off: current?.days_off ?? [],
    weeks_of_month: current?.weeks_of_month ?? [],
    specific_dates: current?.specific_dates ?? [],
  });
  const change = (part: Partial<DayOffPattern>) => setPattern((prev) => ({ ...prev, ...part }));
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState("");
  const [notes, setNotes] = useState(current?.notes ?? "");

  const { frequency } = pattern;
  const isComplete = isPatternComplete(pattern);
  const period = isComplete ? periodOf(pattern, from, to) : null;

  return (
    <DialogForm
      {...formProps}
      canSubmit={isComplete && Boolean(from)}
      onSubmit={() =>
        period &&
        onSave({
          employee_id: employee.id,
          frequency,
          // Only what belongs to the choice, or the CRM keeps showing the rest
          days_off: frequency === "specific_dates" ? [] : pattern.days_off,
          weeks_of_month: frequency === "monthly" ? pattern.weeks_of_month : [],
          specific_dates: frequency === "specific_dates" ? pattern.specific_dates : [],
          ...period,
          notes: notes.trim(),
        })
      }
    >
      <div className="space-y-1.5">
        <Label htmlFor="day-off-frequency">When</Label>
        <FormSelect
          id="day-off-frequency"
          value={frequency}
          onValueChange={(value) => value && change({ frequency: value as DayOffFrequency })}
          options={frequencyOptions}
        />
      </div>

      {frequency === "monthly" && (
        <fieldset>
          <legend className="font-medium">Weeks *</legend>
          <div className="flex flex-wrap gap-x-5">
            {weekOptions.map(({ value, label }) => (
              <CheckField
                key={value}
                label={label}
                checked={pattern.weeks_of_month.includes(value)}
                onChange={() => change({ weeks_of_month: toggle(pattern.weeks_of_month, value) })}
              />
            ))}
          </div>
        </fieldset>
      )}

      {frequency === "specific_dates" ? (
        <div className="space-y-1.5">
          <span className="block font-medium">Dates *</span>
          <Calendar
            mode="multiple"
            className="w-fit rounded-lg border"
            selected={pattern.specific_dates.map((day) => parseISO(day))}
            onSelect={(days) =>
              change({ specific_dates: (days ?? []).map((day) => format(day, "yyyy-MM-dd")).sort() })
            }
            defaultMonth={parseISO(pattern.specific_dates[0] ?? today)}
          />
          <p className="text-xs text-muted-foreground">
            From the first to the last of these dates, the usual days off don&apos;t count.
          </p>
        </div>
      ) : (
        <>
          <fieldset>
            <legend className="font-medium">Days *</legend>
            <div className="grid grid-cols-2 gap-x-5 sm:grid-cols-4">
              {weekDays.map((day) => (
                <CheckField
                  key={day}
                  label={day}
                  checked={pattern.days_off.includes(day)}
                  onChange={() => change({ days_off: toggle(pattern.days_off, day) })}
                />
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="day-off-from">Starts *</Label>
              <DatePicker
                id="day-off-from"
                value={from}
                onChange={(day) => {
                  setFrom(day);
                  if (to && to < day) setTo("");
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="day-off-to">Ends</Label>
              <DatePicker
                id="day-off-to"
                value={to}
                onChange={setTo}
                minDate={from ? parseISO(from) : undefined}
                placeholder="No end"
                allowClear
              />
            </div>
          </div>
        </>
      )}

      {period && period.effective_from > today && (
        <p role="status" className="text-xs text-warning">
          Until it starts, the days off of the work shift count{current ? ", not the ones set now" : ""}. It shows
          in the list from that day.
        </p>
      )}

      <TextField
        id="day-off-notes"
        label="Notes"
        value={notes}
        onChange={setNotes}
        maxLength={500}
        multiline
      />
      <p className="text-xs text-muted-foreground">The employee is told in their app.</p>
    </DialogForm>
  );
}
