"use client";

import React, { useState } from "react";
import { ChoicesField } from "@/components/shared/choice-field";
import { CheckField, DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getDepartmentsAction, saveDepartmentAction } from "@/app/actions/organization-actions";
import { listNames } from "@/lib/list-names";

import { Department, DepartmentPayload } from "../organization";

export default function DepartmentsPage() {
  return (
    <PermissionGuard permission="manage_departments">
      {/* No delete: the CRM would delete the budgets and assessments of the department too */}
      <SettingsPage<Department, DepartmentPayload>
        group="Organization"
        title="Departments"
        description="Teams such as Sales or Accounting, and the branches that have them."
        noun="department"
        queryKey="departments"
        columns={[{ label: "Branches", cell: (department) => listNames(department.branches) }]}
        list={getDepartmentsAction}
        save={saveDepartmentAction}
        Form={DepartmentForm}
      />
    </PermissionGuard>
  );
}

function DepartmentForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: Department | null; onSave: (payload: DepartmentPayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [branchIds, setBranchIds] = useState(item?.branches.map(({ id }) => id) ?? []);
  const [isActive, setIsActive] = useState(item?.status ?? true);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim() && branchIds.length)}
      onSubmit={() =>
        onSave({
          name: name.trim(),
          description: description.trim(),
          branch_ids: branchIds,
          status: isActive,
        })
      }
    >
      <TextField
        id="department-name"
        label="Name *"
        value={name}
        onChange={setName}
        placeholder="e.g. Accounting"
        maxLength={255}
        required
      />
      <ChoicesField
        id="department-branches"
        label="Branches *"
        kind="branches"
        current={item?.branches}
        value={branchIds}
        onChange={setBranchIds}
      />
      <TextField
        id="department-description"
        label="Description"
        value={description}
        onChange={setDescription}
        multiline
      />
      <CheckField label="Active" checked={isActive} onChange={setIsActive} />
    </DialogForm>
  );
}
