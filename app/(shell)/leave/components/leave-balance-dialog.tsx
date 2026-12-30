"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/form-select";
import { DialogForm, DialogFormProps, FormDialog, NumberField } from "@/components/shared/form-dialog";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { createLeaveBalanceAction, updateLeaveBalanceAction } from "@/app/actions/leave-actions";
import { getActiveEmployeesCompactAction } from "@/app/actions/talent-actions";
import { LeaveBalance, LeaveBalancePayload, LeaveEmployee, daysLeft, formatDays } from "../leave";
import { LeaveTypeField } from "./leave-type-field";

interface LeaveBalanceDialogProps {
  /** The balance to edit, or null to add one */
  balance: LeaveBalance | null;
  defaultYear: number;
  yearOptions: { value: string; label: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeaveBalanceDialog({
  balance,
  defaultYear,
  yearOptions,
  open,
  onOpenChange,
}: LeaveBalanceDialogProps) {
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: async (payload: LeaveBalancePayload) => {
      const res = balance
        ? await updateLeaveBalanceAction(balance.id, payload, {
            total_accrued: Number(balance.total_accrued),
            total_taken: Number(balance.total_taken),
          })
        : await createLeaveBalanceAction(payload);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success(balance ? "Balance saved" : "Balance added");
      onOpenChange(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["leave-balances"] }),
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={balance ? "Edit balance" : "Add balance"}
      description={
        balance
          ? [balance.employee?.full_name, balance.leave_type?.name, balance.year].filter(Boolean).join(" · ")
          : "The days one employee has for one leave type in one year."
      }
    >
      <BalanceForm
        balance={balance}
        defaultYear={defaultYear}
        yearOptions={yearOptions}
        onSave={save.mutate}
        submitLabel={balance ? "Save changes" : "Add balance"}
        onCancel={() => onOpenChange(false)}
        isSaving={save.isPending}
      />
    </FormDialog>
  );
}

/** Lives inside the dialog, so it starts from `balance` each time the dialog opens. */
function BalanceForm({
  balance,
  defaultYear,
  yearOptions,
  onSave,
  ...formProps
}: DialogFormProps &
  Pick<LeaveBalanceDialogProps, "balance" | "defaultYear" | "yearOptions"> & {
    onSave: (payload: LeaveBalancePayload) => void;
  }) {
  const [employeeId, setEmployeeId] = useState(balance ? String(balance.employee_id) : "");
  const [typeId, setTypeId] = useState(balance ? String(balance.leave_type_id) : "");
  const [year, setYear] = useState(String(balance?.year ?? defaultYear));
  const [earned, setEarned] = useState(String(Number(balance?.total_accrued ?? 0)));
  const [taken, setTaken] = useState(String(Number(balance?.total_taken ?? 0)));

  const { data: employees = [], error: employeesError } = useQuery<LeaveEmployee[]>({
    queryKey: ["active-employees-compact"],
    queryFn: async () => {
      const res = await getActiveEmployeesCompactAction();
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
    enabled: !balance,
  });

  const left = daysLeft(Number(earned), Number(taken));

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(employeeId && typeId) && left >= 0}
      onSubmit={() =>
        onSave({
          employee_id: Number(employeeId),
          leave_type_id: Number(typeId),
          year: Number(year),
          total_accrued: Number(earned),
          total_taken: Number(taken),
          balance: left,
        })
      }
    >
      {/* Who, what and which year stay as they are once the balance exists */}
      {!balance && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="balance-employee">Employee *</Label>
            <SearchableSelect
              id="balance-employee"
              options={employees.map((employee) => ({
                value: String(employee.id),
                label: `${employee.full_name} (${employee.employee_id})`,
              }))}
              value={employeeId}
              onChange={setEmployeeId}
              placeholder="Choose an employee"
              allowClear={false}
            />
            {employeesError && (
              <p role="alert" className="text-xs text-destructive">
                The employees could not be loaded: {employeesError.message}
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <LeaveTypeField id="balance-type" value={typeId} onChange={setTypeId} />
            <div className="space-y-1.5">
              <Label htmlFor="balance-year">Year *</Label>
              <FormSelect
                id="balance-year"
                value={year}
                onValueChange={(value) => value && setYear(value)}
                options={yearOptions}
              />
            </div>
          </div>
        </>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField id="balance-earned" label="Days earned *" value={earned} onChange={setEarned} />
        <NumberField id="balance-taken" label="Days taken *" value={taken} onChange={setTaken} />
      </div>

      <p role="status" className={left < 0 ? "text-destructive" : "text-muted-foreground"}>
        {left < 0 ? "Days taken can't be more than days earned." : `${formatDays(left)} left`}
      </p>
    </DialogForm>
  );
}
