"use client";

import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/form-select";
import { ChoiceField } from "@/components/shared/choice-field";
import { DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import {
  deleteBusinessUnitAction,
  getBusinessUnitsAction,
  saveBusinessUnitAction,
} from "@/app/actions/organization-actions";
import { listNames } from "@/lib/list-names";

import { BusinessUnit, BusinessUnitPayload, SaleType, saleTypes } from "../organization";

const ownBranches = "Sales of its own branches";
const saleOptions = [
  { value: "own", label: ownBranches },
  ...Object.entries(saleTypes).map(([value, label]) => ({ value, label })),
];

export default function BusinessUnitsPage() {
  return (
    <PermissionGuard permission="manage_branches">
      <SettingsPage<BusinessUnit, BusinessUnitPayload>
        group="Organization"
        title="Business Units"
        description="Groups of branches in the weekly sales report. Choose the unit of a branch on the Branches page."
        noun="business unit"
        queryKey="business-units"
        columns={[
          { label: "Section", cell: (unit) => unit.section?.name ?? "—" },
          { label: "Branches", cell: (unit) => listNames(unit.branches) },
          { label: "Counts", cell: (unit) => (unit.sale_type ? saleTypes[unit.sale_type] : ownBranches) },
        ]}
        list={getBusinessUnitsAction}
        save={saveBusinessUnitAction}
        remove={deleteBusinessUnitAction}
        deleteNote="Its branches stay, without a business unit."
        Form={BusinessUnitForm}
      />
    </PermissionGuard>
  );
}

function BusinessUnitForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: BusinessUnit | null; onSave: (payload: BusinessUnitPayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [sectionId, setSectionId] = useState<number | null>(item?.section_id ?? null);
  const [saleType, setSaleType] = useState<SaleType | null>(item?.sale_type ?? null);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim() && sectionId)}
      onSubmit={() => sectionId && onSave({ name: name.trim(), section_id: sectionId, sale_type: saleType })}
    >
      <TextField id="unit-name" label="Name *" value={name} onChange={setName} maxLength={100} required />
      <ChoiceField
        id="unit-section"
        label="Section *"
        kind="sections"
        current={item?.section ? [item.section] : undefined}
        value={sectionId}
        onChange={setSectionId}
        allowClear={false}
      />
      <div className="space-y-1.5">
        <Label htmlFor="unit-sales">Sales it counts</Label>
        <FormSelect
          id="unit-sales"
          value={saleType ?? "own"}
          onValueChange={(value) => setSaleType(value === "own" ? null : (value as SaleType))}
          options={saleOptions}
        />
      </div>
    </DialogForm>
  );
}
