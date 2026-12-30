"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ColorPicker } from "@/components/shared/color-picker";
import { CheckField, DialogForm, DialogFormProps, NumberField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getLeaveTypesAction, saveLeaveTypeAction } from "@/app/actions/leave-actions";
import { DEFAULT_COLOR } from "@/lib/color";

import { LeaveType, LeaveTypePayload, formatDays } from "../leave";

export default function LeaveTypesPage() {
  return (
    <PermissionGuard permission="manage_leave_types">
      {/* No delete: the employee app stops working for everyone who has a balance or policy that is gone */}
      <SettingsPage<LeaveType, LeaveTypePayload>
        title="Leave Types"
        description="Kinds of leave, such as annual or sick leave."
        noun="leave type"
        queryKey="leave-types"
        columns={[
          { label: "Most per year", cell: (type) => (type.max_per_year ? formatDays(type.max_per_year) : "No limit") },
          { label: "Pay", cell: (type) => (type.is_paid ? "Paid" : "Unpaid") },
        ]}
        list={getLeaveTypesAction}
        save={saveLeaveTypeAction}
        Form={LeaveTypeForm}
      />
    </PermissionGuard>
  );
}

function LeaveTypeForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: LeaveType | null; onSave: (payload: LeaveTypePayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [maxPerYear, setMaxPerYear] = useState(String(item?.max_per_year ?? 0));
  const [color, setColor] = useState(item?.color || DEFAULT_COLOR);
  const [isPaid, setIsPaid] = useState(item?.is_paid ?? true);
  const [isActive, setIsActive] = useState(item?.status ?? true);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim())}
      onSubmit={() =>
        onSave({
          name: name.trim(),
          description: description.trim(),
          max_per_year: Number(maxPerYear),
          is_paid: isPaid,
          color,
          status: isActive,
        })
      }
    >
      <div className="space-y-1.5">
        <Label htmlFor="type-name">Name *</Label>
        <Input
          id="type-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Annual leave"
          maxLength={255}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="type-description">Description</Label>
        <Textarea id="type-description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <NumberField
        id="type-max"
        label="Most days per year *"
        hint="0 means no limit. For reference: requests are checked against the balance."
        value={maxPerYear}
        onChange={setMaxPerYear}
        whole
      />
      <div className="space-y-1.5">
        <Label htmlFor="type-color">Color</Label>
        <ColorPicker id="type-color" value={color} onChange={setColor} />
      </div>
      <CheckField label="Paid leave" checked={isPaid} onChange={setIsPaid} />
      <CheckField
        label="Active"
        hint="Can be chosen here for new policies and balances. Employees who have a balance can still request it."
        checked={isActive}
        onChange={setIsActive}
      />
    </DialogForm>
  );
}
