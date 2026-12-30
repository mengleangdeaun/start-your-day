"use client";

import React, { useState } from "react";
import { ChoicesField } from "@/components/shared/choice-field";
import { CheckField, DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getDesignationsAction, saveDesignationAction } from "@/app/actions/organization-actions";
import { listNames } from "@/lib/list-names";

import { Designation, DesignationPayload } from "../organization";

export default function DesignationsPage() {
  return (
    <PermissionGuard permission="manage_designations">
      {/* No delete: the CRM would delete every promotion from or to it too */}
      <SettingsPage<Designation, DesignationPayload>
        group="Organization"
        title="Designations"
        description="Job titles, and the departments that use them."
        noun="designation"
        queryKey="designations"
        columns={[{ label: "Departments", cell: (designation) => listNames(designation.departments) }]}
        list={getDesignationsAction}
        save={saveDesignationAction}
        Form={DesignationForm}
      />
    </PermissionGuard>
  );
}

function DesignationForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: Designation | null; onSave: (payload: DesignationPayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [departmentIds, setDepartmentIds] = useState(item?.departments.map(({ id }) => id) ?? []);
  const [isActive, setIsActive] = useState(item?.status ?? true);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim() && departmentIds.length)}
      onSubmit={() =>
        onSave({
          name: name.trim(),
          description: description.trim(),
          department_ids: departmentIds,
          status: isActive,
        })
      }
    >
      <TextField
        id="designation-name"
        label="Name *"
        value={name}
        onChange={setName}
        placeholder="e.g. Sales manager"
        maxLength={255}
        required
      />
      <ChoicesField
        id="designation-departments"
        label="Departments *"
        kind="departments"
        current={item?.departments}
        value={departmentIds}
        onChange={setDepartmentIds}
      />
      <TextField
        id="designation-description"
        label="Description"
        value={description}
        onChange={setDescription}
        multiline
      />
      <CheckField label="Active" checked={isActive} onChange={setIsActive} />
    </DialogForm>
  );
}
