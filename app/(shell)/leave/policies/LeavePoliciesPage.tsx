"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormSelect } from "@/components/form-select";
import { CheckField, DialogForm, DialogFormProps, NumberField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getLeavePoliciesAction, saveLeavePolicyAction } from "@/app/actions/leave-actions";

import { LeaveTypeField } from "../components/leave-type-field";
import { AccrualType, LeavePolicy, LeavePolicyPayload, formatDays } from "../leave";

const accrualOptions: { value: AccrualType; label: string }[] = [
  { value: "yearly", label: "Yearly" },
  { value: "monthly", label: "Monthly" },
  { value: "fixed", label: "Fixed" },
];

export default function LeavePoliciesPage() {
  return (
    <PermissionGuard permission="manage_leave_policies">
      {/* No delete: the employee app stops working for everyone who has a balance or policy that is gone */}
      <SettingsPage<LeavePolicy, LeavePolicyPayload>
        title="Leave Policies"
        description="How many days employees get, and the rules for asking for them."
        noun="leave policy"
        queryKey="leave-policies"
        columns={[
          { label: "Leave type", cell: (policy) => policy.leave_type?.name || "—" },
          {
            label: "Days given",
            cell: (policy) => (
              <>
                <div>{formatDays(policy.accrual_rate)}</div>
                <div className="text-xs text-muted-foreground">
                  {accrualOptions.find(({ value }) => value === policy.accrual_type)?.label}
                </div>
              </>
            ),
          },
          { label: "Approval", cell: (policy) => (policy.require_approval ? "Needed" : "Automatic") },
        ]}
        list={getLeavePoliciesAction}
        save={saveLeavePolicyAction}
        Form={LeavePolicyForm}
      />
    </PermissionGuard>
  );
}

function LeavePolicyForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: LeavePolicy | null; onSave: (payload: LeavePolicyPayload) => void }) {
  // Numbers stay text while they are typed
  const [form, setForm] = useState({
    name: item?.name ?? "",
    description: item?.description ?? "",
    leave_type_id: item ? String(item.leave_type_id) : "",
    accrual_type: item?.accrual_type ?? ("yearly" as AccrualType),
    accrual_rate: String(Number(item?.accrual_rate ?? 0)),
    carry_forward_limit: String(item?.carry_forward_limit ?? 0),
    min_days_per_app: String(Number(item?.min_days_per_app ?? 1)),
    max_days_per_app: String(Number(item?.max_days_per_app ?? 0)),
    allow_half_day: item?.allow_half_day ?? false,
    allow_hourly: item?.allow_hourly ?? false,
    require_approval: item?.require_approval ?? true,
    top_management_threshold: String(item?.top_management_threshold ?? 2),
    status: item?.status ?? true,
  });
  const change = (part: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...part }));

  const min = Number(form.min_days_per_app);
  const max = Number(form.max_days_per_app);
  const isRangeWrong = max > 0 && max < min;

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(form.name.trim() && form.leave_type_id) && !isRangeWrong}
      onSubmit={() =>
        onSave({
          ...form,
          name: form.name.trim(),
          description: form.description.trim(),
          leave_type_id: Number(form.leave_type_id),
          accrual_rate: Number(form.accrual_rate),
          carry_forward_limit: Number(form.carry_forward_limit),
          min_days_per_app: min,
          max_days_per_app: max,
          top_management_threshold: Number(form.top_management_threshold),
        })
      }
    >
      <div className="space-y-1.5">
        <Label htmlFor="policy-name">Name *</Label>
        <Input
          id="policy-name"
          value={form.name}
          onChange={(e) => change({ name: e.target.value })}
          placeholder="e.g. Standard annual leave"
          maxLength={255}
          required
        />
      </div>
      <div className="space-y-1.5">
        <LeaveTypeField
          id="policy-type"
          value={form.leave_type_id}
          onChange={(leave_type_id) => change({ leave_type_id })}
          current={item?.leave_type}
        />
        {item && form.leave_type_id !== String(item.leave_type_id) && (
          <p role="status" className="text-xs text-warning">
            Employees on this policy will need a balance for the new leave type.
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="policy-description">Description</Label>
        <Textarea
          id="policy-description"
          value={form.description}
          onChange={(e) => change({ description: e.target.value })}
        />
      </div>

      <section className="space-y-4">
        <h3 className="text-base font-semibold">Days</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="policy-days"
            label="Days given *"
            hint="Given once, when the policy is assigned. Existing balances don't change."
            value={form.accrual_rate}
            onChange={(accrual_rate) => change({ accrual_rate })}
          />
          <div className="space-y-1.5">
            <Label htmlFor="policy-accrual">How often</Label>
            <FormSelect
              id="policy-accrual"
              value={form.accrual_type}
              onValueChange={(value) => value && change({ accrual_type: value as AccrualType })}
              options={accrualOptions}
            />
            <p className="text-xs text-muted-foreground">Not repeated automatically yet.</p>
          </div>
          <NumberField
            id="policy-carry"
            label="Most days carried to next year *"
            hint="Not carried over automatically yet."
            value={form.carry_forward_limit}
            onChange={(carry_forward_limit) => change({ carry_forward_limit })}
            whole
          />
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold">Each request</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="policy-min"
            label="Fewest days *"
            value={form.min_days_per_app}
            onChange={(min_days_per_app) => change({ min_days_per_app })}
          />
          <NumberField
            id="policy-max"
            label="Most days *"
            hint="0 means no limit."
            value={form.max_days_per_app}
            onChange={(max_days_per_app) => change({ max_days_per_app })}
          />
        </div>
        {isRangeWrong && (
          <p role="alert" className="text-xs text-destructive">
            The most days can&apos;t be less than the fewest days.
          </p>
        )}
        {(form.allow_half_day || form.allow_hourly) && min > 0.5 && (
          <p role="status" className="text-xs text-warning">
            {`Requests shorter than ${formatDays(min)} are refused, so half days or hours won't work.`}
          </p>
        )}
        <CheckField
          label="Half days"
          checked={form.allow_half_day}
          onChange={(allow_half_day) => change({ allow_half_day })}
        />
        <CheckField
          label="Hours"
          checked={form.allow_hourly}
          onChange={(allow_hourly) => change({ allow_hourly })}
        />
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold">Approval</h3>
        <CheckField
          label="Needs approval"
          hint="Without it, leave is approved and taken from the balance at once."
          checked={form.require_approval}
          onChange={(require_approval) => change({ require_approval })}
        />
        <NumberField
          id="policy-long"
          label="Longest leave the manager can approve (days) *"
          hint="Longer leave goes to the manager's own manager."
          value={form.top_management_threshold}
          onChange={(top_management_threshold) => change({ top_management_threshold })}
          whole
        />
        <CheckField
          label="Active"
          hint="Only a label for now: employees on an inactive policy can still ask for leave."
          checked={form.status}
          onChange={(status) => change({ status })}
        />
      </section>
    </DialogForm>
  );
}
