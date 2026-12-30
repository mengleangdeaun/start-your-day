"use client";

import React, { useState } from "react";
import {
  CheckField,
  DialogForm,
  DialogFormProps,
  NumberField,
  TextField,
} from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getAttendancePoliciesAction, saveAttendancePolicyAction } from "@/app/actions/settings-actions";

import { AttendancePolicy, AttendancePolicyPayload } from "../settings";

export default function AttendancePoliciesPage() {
  return (
    <PermissionGuard permission="manage_attendance_policies">
      {/* No delete: employees on the policy would be left without one */}
      <SettingsPage<AttendancePolicy, AttendancePolicyPayload>
        title="Attendance Policies"
        description="When a clock-in counts as late, a clock-out as early, and extra time as overtime."
        noun="attendance policy"
        queryKey="attendance-policies"
        columns={[
          { label: "Late after", cell: (policy) => `${policy.late_tolerance_minutes} min` },
          { label: "Early before", cell: (policy) => `${policy.early_departure_tolerance_minutes} min` },
          { label: "Overtime after", cell: (policy) => `${policy.overtime_minimum_minutes} min` },
        ]}
        list={getAttendancePoliciesAction}
        save={saveAttendancePolicyAction}
        Form={AttendancePolicyForm}
      />
    </PermissionGuard>
  );
}

function AttendancePolicyForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: AttendancePolicy | null; onSave: (payload: AttendancePolicyPayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  // Numbers stay text while they are typed
  const [late, setLate] = useState(String(item?.late_tolerance_minutes ?? 0));
  const [early, setEarly] = useState(String(item?.early_departure_tolerance_minutes ?? 0));
  const [overtime, setOvertime] = useState(String(item?.overtime_minimum_minutes ?? 0));
  const [isActive, setIsActive] = useState(item?.status ?? true);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim())}
      onSubmit={() =>
        onSave({
          name: name.trim(),
          description: description.trim(),
          late_tolerance_minutes: Number(late),
          early_departure_tolerance_minutes: Number(early),
          overtime_minimum_minutes: Number(overtime),
          status: isActive,
        })
      }
    >
      <TextField
        id="policy-name"
        label="Name *"
        value={name}
        onChange={setName}
        placeholder="e.g. Office staff"
        maxLength={255}
        required
      />
      <TextField
        id="policy-description"
        label="Description"
        value={description}
        onChange={setDescription}
        multiline
      />
      <NumberField
        id="policy-late"
        label="Minutes late allowed *"
        hint="Clocking in later than this counts as late, and the employee must give a reason."
        value={late}
        onChange={setLate}
        whole
      />
      <NumberField
        id="policy-early"
        label="Minutes early allowed *"
        hint="Leaving earlier than this counts as leaving early, and the employee must give a reason."
        value={early}
        onChange={setEarly}
        whole
      />
      <NumberField
        id="policy-overtime"
        label="Minutes before overtime *"
        hint="Staying longer than this counts as overtime. Less counts as staying late."
        value={overtime}
        onChange={setOvertime}
        whole
      />
      <CheckField
        label="Active"
        hint="Can be chosen for employees. Those who already have it keep it."
        checked={isActive}
        onChange={setIsActive}
      />
      {item && <p className="text-xs text-muted-foreground">Days already recorded keep the old rules.</p>}
    </DialogForm>
  );
}
