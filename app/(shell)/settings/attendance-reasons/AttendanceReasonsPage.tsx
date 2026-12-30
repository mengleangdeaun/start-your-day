"use client";

import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/form-select";
import {
  CheckField,
  DialogForm,
  DialogFormProps,
  NumberField,
  TextField,
} from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import {
  deleteAttendanceReasonAction,
  getAttendanceReasonsAction,
  saveAttendanceReasonAction,
} from "@/app/actions/settings-actions";

import { AttendanceReason, AttendanceReasonPayload, ReasonUse, reasonUses } from "../settings";

const useOptions = Object.entries(reasonUses).map(([value, label]) => ({ value, label }));

export default function AttendanceReasonsPage() {
  return (
    <PermissionGuard permission="manage_attendance_policies">
      <SettingsPage<AttendanceReason, AttendanceReasonPayload>
        title="Attendance Reasons"
        description="Ready answers for employees who are late or leave early. Changes can take 2 hours to show in their app."
        noun="reason"
        queryKey="attendance-reasons"
        columns={[
          { label: "Used for", cell: (reason) => reasonUses[reason.type] ?? reason.type },
          { label: "Order", cell: (reason) => reason.sort_order },
        ]}
        list={getAttendanceReasonsAction}
        save={saveAttendanceReasonAction}
        remove={deleteAttendanceReasonAction}
        Form={AttendanceReasonForm}
      />
    </PermissionGuard>
  );
}

function AttendanceReasonForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: AttendanceReason | null; onSave: (payload: AttendanceReasonPayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [type, setType] = useState<ReasonUse>(item?.type ?? "both");
  const [order, setOrder] = useState(String(item?.sort_order ?? 0));
  const [isActive, setIsActive] = useState(item?.status ?? true);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim())}
      onSubmit={() => onSave({ name: name.trim(), type, sort_order: Number(order), status: isActive })}
    >
      <TextField
        id="reason-name"
        label="Reason *"
        value={name}
        onChange={setName}
        placeholder="e.g. Heavy traffic"
        maxLength={255}
        required
      />
      <div className="space-y-1.5">
        <Label htmlFor="reason-type">Used for</Label>
        <FormSelect
          id="reason-type"
          value={type}
          onValueChange={(value) => value && setType(value as ReasonUse)}
          options={useOptions}
        />
      </div>
      <NumberField
        id="reason-order"
        label="Order *"
        hint="Lower numbers come first."
        value={order}
        onChange={setOrder}
        whole
      />
      <CheckField label="Active" hint="Employees can choose it." checked={isActive} onChange={setIsActive} />
    </DialogForm>
  );
}
