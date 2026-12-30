"use client";

import React, { useState } from "react";
import { CheckField, DialogForm, DialogFormProps, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getDocumentTypesAction, saveDocumentTypeAction } from "@/app/actions/settings-actions";

import { DocumentType, DocumentTypePayload } from "../settings";

export default function DocumentTypesPage() {
  return (
    <PermissionGuard permission="manage_document_types">
      {/* No delete: files employees already have would lose their type */}
      <SettingsPage<DocumentType, DocumentTypePayload>
        title="Document Types"
        description="Papers kept for each employee, such as an ID card or a contract."
        noun="document type"
        queryKey="document-types"
        columns={[{ label: "Needed", cell: (type) => (type.is_required ? "For every employee" : "Optional") }]}
        list={getDocumentTypesAction}
        save={saveDocumentTypeAction}
        Form={DocumentTypeForm}
      />
    </PermissionGuard>
  );
}

function DocumentTypeForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: DocumentType | null; onSave: (payload: DocumentTypePayload) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [isRequired, setIsRequired] = useState(item?.is_required ?? false);
  const [isActive, setIsActive] = useState(item?.status ?? true);

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(name.trim())}
      onSubmit={() =>
        onSave({
          name: name.trim(),
          description: description.trim(),
          // The CRM keeps asking for a required document, even when its type is inactive
          is_required: isRequired && isActive,
          status: isActive,
        })
      }
    >
      <TextField
        id="document-type-name"
        label="Name *"
        value={name}
        onChange={setName}
        placeholder="e.g. ID card"
        maxLength={255}
        required
      />
      <TextField
        id="document-type-description"
        label="Description"
        value={description}
        onChange={setDescription}
        multiline
      />
      <CheckField label="Active" checked={isActive} onChange={setIsActive} />
      {isActive && (
        <CheckField label="Every employee needs it" checked={isRequired} onChange={setIsRequired} />
      )}
      {isActive && isRequired && !item?.is_required && (
        <p role="status" className="text-xs text-warning">
          Employees without this document can&apos;t be saved in the CRM until it is added.
        </p>
      )}
    </DialogForm>
  );
}
