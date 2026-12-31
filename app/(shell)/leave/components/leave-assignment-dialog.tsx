"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { parseISO } from "date-fns";
import { toast } from "sonner";

import { cambodiaDay } from "@/lib/today";
import { Alert } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { ChoiceField, ChoicesField, useChoices } from "@/components/shared/choice-field";
import { DatePicker } from "@/components/shared/date-picker";
import {
  CheckField,
  DialogForm,
  DialogFormProps,
  FieldNote,
  FormDialog,
  NumberField,
} from "@/components/shared/form-dialog";
import { SearchableSelect } from "@/components/shared/searchable-select";
import {
  assignLeavePolicyAction,
  getLeavePoliciesAction,
  updateLeaveAssignmentAction,
} from "@/app/actions/leave-actions";

import {
  LeaveAssignment,
  LeaveAssignmentChange,
  LeaveAssignmentPayload,
  LeavePolicy,
  countAssigned,
  formatDays,
} from "../leave";

interface LeaveAssignmentDialogProps {
  /** The assignment to edit, or null for new ones */
  assignment: LeaveAssignment | null;
  /** All of them, to say who already has a policy */
  assignments: LeaveAssignment[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const people = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

export function LeaveAssignmentDialog({ assignment, assignments, open, onOpenChange }: LeaveAssignmentDialogProps) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const options = {
    onError: (err: Error) => toast.error(err.message),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["leave-assignments"] });
      // A new assignment can also make a balance
      queryClient.invalidateQueries({ queryKey: ["leave-balances"] });
    },
  };

  const assign = useMutation({
    mutationFn: async (payload: LeaveAssignmentPayload) => {
      const res = await assignLeavePolicyAction(payload);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: ({ assigned, skipped }) => {
      const note = {
        description: skipped > 0 ? `${people(skipped)} skipped: they already have this policy.` : undefined,
        duration: 10_000,
        action: { label: "Leave Balances", onClick: () => router.push("/leave/balances") },
      };
      if (assigned > 0) toast.success(`Assigned to ${people(assigned)}`, note);
      else toast.info("Nobody was assigned", note);
      onOpenChange(false);
    },
    ...options,
  });

  const update = useMutation({
    mutationFn: async (payload: LeaveAssignmentChange) => {
      const res = await updateLeaveAssignmentAction(assignment!.id, payload);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Assignment saved");
      onOpenChange(false);
    },
    ...options,
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={assignment ? "Edit assignment" : "Assign leave"}
      description={
        assignment
          ? `${assignment.employee.full_name} · ${assignment.policy.name}`
          : "Give employees a leave policy, so that they can request this leave."
      }
    >
      <AssignmentForm
        assignment={assignment}
        assignments={assignments}
        onAssign={assign.mutate}
        onUpdate={update.mutate}
        submitLabel={assignment ? "Save changes" : "Assign"}
        onCancel={() => onOpenChange(false)}
        isSaving={assign.isPending || update.isPending}
      />
    </FormDialog>
  );
}

/** Lives inside the dialog, so it starts from `assignment` each time the dialog opens. */
function AssignmentForm({
  assignment,
  assignments,
  onAssign,
  onUpdate,
  ...formProps
}: DialogFormProps &
  Pick<LeaveAssignmentDialogProps, "assignment" | "assignments"> & {
    onAssign: (payload: LeaveAssignmentPayload) => void;
    onUpdate: (payload: LeaveAssignmentChange) => void;
  }) {
  const today = cambodiaDay();
  const [employeeIds, setEmployeeIds] = useState<number[]>([]);
  const [policyId, setPolicyId] = useState("");
  const [start, setStart] = useState(assignment?.effective_date ?? today);
  const [end, setEnd] = useState(assignment?.expiration_date ?? "");
  const [approverId, setApproverId] = useState(assignment?.approver?.id ?? null);
  const [limit, setLimit] = useState(String(assignment?.long_leave_limit ?? ""));
  const [isActive, setIsActive] = useState(assignment?.is_active ?? true);

  const { data: policies = [], error: policiesError } = useQuery<LeavePolicy[]>({
    queryKey: ["leave-policies"],
    queryFn: async () => {
      const res = await getLeavePoliciesAction();
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });
  const policy = policies.find(({ id }) => id === (assignment?.policy.id ?? Number(policyId)));
  const alreadyCount = countAssigned(assignments, Number(policyId), employeeIds);
  const isEndWrong = Boolean(end) && end < start;

  const change: LeaveAssignmentChange = {
    effective_date: start,
    expiration_date: end || null,
    approved_by: approverId,
    top_management_threshold: limit === "" ? null : Number(limit),
    is_active: isActive,
  };

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(start) && !isEndWrong && (Boolean(assignment) || (employeeIds.length > 0 && Boolean(policy)))}
      onSubmit={() =>
        assignment
          ? onUpdate(change)
          : onAssign({ ...change, employee_ids: employeeIds, leave_policy_id: Number(policyId) })
      }
    >
      {/* Who and which policy stay as they are once it is assigned */}
      {!assignment && (
        <>
          <ChoicesField
            id="assignment-employees"
            label="Employees *"
            kind="employees"
            value={employeeIds}
            onChange={setEmployeeIds}
          />
          <AddGroupField onAdd={(ids) => setEmployeeIds([...new Set([...employeeIds, ...ids])])} />

          <div className="space-y-1.5">
            <Label htmlFor="assignment-policy">Leave policy *</Label>
            <SearchableSelect
              id="assignment-policy"
              options={policies.filter(({ status }) => status).map(({ id, name }) => ({ value: String(id), label: name }))}
              value={policyId}
              onChange={setPolicyId}
              placeholder="Choose a leave policy"
              allowClear={false}
            />
            {policiesError && (
              <p role="alert" className="text-xs text-destructive">
                The leave policies could not be loaded: {policiesError.message}
              </p>
            )}
          </div>

          {policy && (
            <Alert>
              <p>
                People without a balance for {today.slice(0, 4)} get{" "}
                <strong className="font-medium">{formatDays(policy.accrual_rate)}</strong> now. Set the right days in Leave
                Balances afterwards.
              </p>
              {alreadyCount > 0 && (
                <p className="mt-1">
                  {alreadyCount} of {people(employeeIds.length)} already {alreadyCount === 1 ? "has" : "have"} this policy
                  and will be skipped.
                </p>
              )}
            </Alert>
          )}
        </>
      )}

      <div className="grid items-start gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="assignment-start">Start date *</Label>
          <DatePicker id="assignment-start" value={start} onChange={setStart} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="assignment-end">End date</Label>
          <DatePicker
            id="assignment-end"
            value={end}
            onChange={setEnd}
            minDate={start ? parseISO(start) : undefined}
            placeholder="None"
            allowClear
          />
          <FieldNote
            id="assignment-end"
            hint="Only a note. To stop the leave, turn off Active."
            error={isEndWrong ? "The end date is before the start date." : undefined}
          />
        </div>
      </div>

      <ChoiceField
        id="assignment-approver"
        label="Approver"
        kind="employees"
        current={assignment?.approver ? [{ id: assignment.approver.id, name: assignment.approver.full_name }] : undefined}
        value={approverId}
        onChange={setApproverId}
        allowClear
        placeholder={assignment ? "Their manager" : "The manager of each person"}
        hint={
          assignment
            ? "Clear this to always use their current manager. Without a manager, only HR can approve."
            : "People without a manager: only HR can approve."
        }
      />

      <NumberField
        id="assignment-limit"
        label="Long leave is more than (days)"
        value={limit}
        onChange={setLimit}
        whole
        required={false}
        hint={`Long leave goes to the manager of the approver. Empty: ${
          policy ? `${policy.top_management_threshold}, as in the policy` : "the limit of the policy"
        }.`}
      />

      <CheckField
        label="Active"
        hint="Only this decides who can request the leave, not the dates."
        checked={isActive}
        onChange={setIsActive}
      />
    </DialogForm>
  );
}

/** Adds everyone of a branch or department to the people that are already chosen. */
function AddGroupField({ onAdd }: { onAdd: (employeeIds: number[]) => void }) {
  const { data: employees = [] } = useChoices("employees");
  const { data: branches = [] } = useChoices("branches");
  const { data: departments = [] } = useChoices("departments");

  const groups = [
    { value: "all", label: "Everyone", ids: employees.map(({ id }) => id) },
    ...branches.map(({ id, name }) => ({
      value: `branch-${id}`,
      label: `Branch: ${name}`,
      ids: employees.filter(({ branch_id }) => branch_id === id).map((employee) => employee.id),
    })),
    ...departments.map(({ id, name }) => ({
      value: `department-${id}`,
      label: `Department: ${name}`,
      ids: employees.filter(({ department_id }) => department_id === id).map((employee) => employee.id),
    })),
  ].filter(({ ids }) => ids.length > 0);

  return (
    <div className="space-y-1.5">
      <Label htmlFor="assignment-group">Add a whole group</Label>
      <SearchableSelect
        id="assignment-group"
        options={groups.map(({ value, label, ids }) => ({ value, label: `${label} (${ids.length})` }))}
        value=""
        onChange={(value) => onAdd(groups.find((group) => group.value === value)?.ids ?? [])}
        placeholder="Everyone, a branch or a department"
        searchPlaceholder="Search branches and departments..."
      />
    </div>
  );
}
