"use client";

import React, { useState } from "react";
import { CheckField, DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getAwardTypesAction, saveAwardTypeAction } from "@/app/actions/settings-actions";

import { AwardType, AwardTypePayload } from "../settings";

export default function AwardTypesPage() {
  return (
    <PermissionGuard permission="manage_award_types">
      {/* No delete: the CRM would delete every award of that type too */}
      <SettingsPage<AwardType, AwardTypePayload>
        title="Award Types"
        description="Kinds of awards employees can get, such as employee of the month."
        noun="award type"
        queryKey="award-types"
        columns={[]}
        list={getAwardTypesAction}
        save={saveAwardTypeAction}
        Form={AwardTypeForm}
      />
    </PermissionGuard>
  );
}

function AwardTypeForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: AwardType | null; onSave: (payload: AwardTypePayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [isActive, setIsActive] = useState(item?.status ?? true);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim())}
      onSubmit={() => onSave({ name: name.trim(), description: description.trim(), status: isActive })}
    >
      <TextField
        id="award-type-name"
        label="Name *"
        value={name}
        onChange={setName}
        placeholder="e.g. Employee of the month"
        maxLength={255}
        required
      />
      <TextField
        id="award-type-description"
        label="Description"
        value={description}
        onChange={setDescription}
        multiline
      />
      <CheckField
        label="Active"
        hint="Can be chosen for new awards. Awards already given don't change."
        checked={isActive}
        onChange={setIsActive}
      />
    </DialogForm>
  );
}
