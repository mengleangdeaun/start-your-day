"use client";

import React, { useState } from "react";
import { ChoicesField, useChoices } from "@/components/shared/choice-field";
import { CheckField, DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getSectionsAction, saveSectionAction } from "@/app/actions/organization-actions";
import { listNames } from "@/lib/list-names";

import { Section, SectionPayload } from "../organization";

export default function SectionsPage() {
  return (
    <PermissionGuard permission="manage_departments">
      {/* No delete: business units would keep pointing at a section that is gone */}
      <SettingsPage<Section, SectionPayload>
        group="Organization"
        title="Sections"
        description="Parts of the company. Each branch is in one section."
        noun="section"
        queryKey="sections"
        columns={[
          { label: "Code", cell: (section) => section.code || "—" },
          { label: "Branches", cell: (section) => listNames(section.branches) },
        ]}
        list={getSectionsAction}
        save={saveSectionAction}
        Form={SectionForm}
      />
    </PermissionGuard>
  );
}

function SectionForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: Section | null; onSave: (payload: SectionPayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [code, setCode] = useState(item?.code ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [branchIds, setBranchIds] = useState(item?.branches.map(({ id }) => id) ?? []);
  const [isActive, setIsActive] = useState(item?.status ?? true);

  const { data: branches = [] } = useChoices("branches");
  const moved = branches.filter(
    ({ id, section_id }) => branchIds.includes(id) && section_id && section_id !== item?.id
  );

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim())}
      onSubmit={() =>
        onSave({
          name: name.trim(),
          code: code.trim(),
          description: description.trim(),
          branch_ids: branchIds,
          status: isActive,
        })
      }
    >
      <TextField id="section-name" label="Name *" value={name} onChange={setName} maxLength={255} required />
      <TextField id="section-code" label="Code" value={code} onChange={setCode} maxLength={50} />
      <ChoicesField
        id="section-branches"
        label="Branches"
        kind="branches"
        current={item?.branches}
        value={branchIds}
        onChange={setBranchIds}
      />
      {moved.length > 0 && (
        <p role="status" className="text-xs text-warning">
          {`${listNames(moved)} will leave the section ${moved.length === 1 ? "it is" : "they are"} in now.`}
        </p>
      )}
      <TextField
        id="section-description"
        label="Description"
        value={description}
        onChange={setDescription}
        multiline
      />
      <CheckField label="Active" checked={isActive} onChange={setIsActive} />
    </DialogForm>
  );
}
