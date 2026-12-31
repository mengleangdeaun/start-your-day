"use client";

import { useState } from "react";

import { FILE_ACCEPT, MAX_TOTAL_SIZE } from "@/lib/files";
import { FormSelect } from "@/components/form-select";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FileList } from "@/components/shared/file-list";
import { FileUpload } from "@/components/shared/file-upload";
import { FieldNote } from "@/components/shared/form-dialog";

import type { EmployeeDocument, EmployeeFormData, NewDocument } from "../employee-form";

interface EmployeeDocumentsProps {
  types: EmployeeFormData["documentTypes"];
  /** Required ones that are not here yet */
  missing: { id: number; name: string }[];
  error?: string;
  kept: EmployeeDocument[];
  added: NewDocument[];
  removedCount: number;
  onAdd: (typeId: number, file: File) => void;
  onRemoveAdded: (url: string) => void;
  onRemoveKept: (id: number) => void;
  onUndo: () => void;
  onPreparing: (isPreparing: boolean) => void;
}

export function EmployeeDocuments({
  types,
  missing,
  error,
  kept,
  added,
  removedCount,
  onAdd,
  onRemoveAdded,
  onRemoveKept,
  onUndo,
  onPreparing,
}: EmployeeDocumentsProps) {
  const [chosen, setChosen] = useState("");
  // The next required one, until another is chosen
  const typeId = chosen || String(missing[0]?.id ?? "");
  const nameOf = (id: number) => types.find((type) => type.id === id)?.name ?? "Document";

  return (
    <div className="col-span-full space-y-5">
      <FileList
        files={[
          ...kept.map(({ type, name, url }) => ({ url, name: [type, name].filter(Boolean).join(" · ") })),
          ...added.map(({ type_id, file, url }) => ({
            url,
            name: `${nameOf(type_id)} · ${file.name}`,
            type: file.type,
            size: file.size,
          })),
        ]}
        onRemove={(index) =>
          index < kept.length ? onRemoveKept(kept[index].id) : onRemoveAdded(added[index - kept.length].url)
        }
      />
      {removedCount > 0 && (
        <Alert className="flex flex-wrap items-center justify-between gap-2">
          {`${removedCount === 1 ? "1 document" : `${removedCount} documents`} will be gone for good when you save.`}
          <Button type="button" variant="outline" size="sm" onClick={onUndo}>
            Undo
          </Button>
        </Alert>
      )}
      <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 @lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="space-y-1.5">
          <Label htmlFor="documents">Add a document</Label>
          <FormSelect
            id="documents"
            error={Boolean(error)}
            options={types.map(({ id, name, is_required }) => ({ value: id, label: is_required ? `${name} *` : name }))}
            value={typeId}
            onValueChange={(id) => id && setChosen(id)}
            placeholder="Choose what it is"
          />
          <FieldNote
            id="documents"
            error={error}
            hint={missing.length > 0 ? `Still needed: ${missing.map(({ name }) => name).join(", ")}.` : undefined}
          />
        </div>
        {typeId && (
          <div className="space-y-1.5">
            <Label htmlFor="document-file">File</Label>
            <FileUpload
              id="document-file"
              label={`${nameOf(Number(typeId))} file`}
              accept={FILE_ACCEPT}
              maxSize={MAX_TOTAL_SIZE}
              value={null}
              onChange={(file) => {
                if (!file) return;
                onAdd(Number(typeId), file);
                setChosen("");
              }}
              onPreparing={onPreparing}
            />
          </div>
        )}
      </div>
    </div>
  );
}
