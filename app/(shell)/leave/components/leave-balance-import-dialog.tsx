"use client";

import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { downloadCsv } from "@/lib/download-csv";
import { parseCsv } from "@/lib/parse-csv";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/form-select";
import { DialogForm, FormDialog } from "@/components/shared/form-dialog";
import { importLeaveBalancesAction } from "@/app/actions/leave-actions";
import { LeaveBalanceImport, LeaveBalanceImportResult } from "../leave";
import { LeaveTypeField } from "./leave-type-field";

const MAX_ROWS = 1000; // as the CRM allows

interface LeaveBalanceImportDialogProps {
  defaultYear: number;
  yearOptions: { value: string; label: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeaveBalanceImportDialog({ open, onOpenChange, ...formProps }: LeaveBalanceImportDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Import balances"
      description="The days left of many employees, for one leave type in one year."
    >
      <ImportForm onClose={() => onOpenChange(false)} {...formProps} />
    </FormDialog>
  );
}

/** Lives inside the dialog, so it starts empty each time the dialog opens. */
function ImportForm({
  defaultYear,
  yearOptions,
  onClose,
}: Pick<LeaveBalanceImportDialogProps, "defaultYear" | "yearOptions"> & { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [typeId, setTypeId] = useState("");
  const [year, setYear] = useState(String(defaultYear));
  const [rows, setRows] = useState<LeaveBalanceImport["rows"]>([]);
  const [fileError, setFileError] = useState("");
  const [result, setResult] = useState<LeaveBalanceImportResult | null>(null);

  const chooseFile = async (file: File | undefined) => {
    const found = file ? parseCsv(await file.text()) : [];
    const isTooLong = found.length > MAX_ROWS;
    setResult(null);
    setRows(isTooLong ? [] : found);
    setFileError(
      isTooLong
        ? `A file can have up to ${MAX_ROWS.toLocaleString("en-US")} rows.`
        : file && found.length === 0
          ? "This file has no rows. Use the sample file."
          : ""
    );
  };

  const save = useMutation({
    mutationFn: async (payload: LeaveBalanceImport) => {
      const res = await importLeaveBalancesAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data as LeaveBalanceImportResult;
    },
    onSuccess: (data) => {
      if (data.imported > 0) toast.success(`Balances saved for ${year}: ${data.imported}`);
      if (data.failed === 0) onClose();
      // Stays open to show the rows that were refused
      else setResult(data);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["leave-balances"] }),
  });

  return (
    <DialogForm
      submitLabel={rows.length > 0 ? `Import ${rows.length} rows` : "Import"}
      onCancel={onClose}
      isSaving={save.isPending}
      canSubmit={Boolean(typeId) && rows.length > 0 && !result}
      onSubmit={() => save.mutate({ leave_type_id: Number(typeId), year: Number(year), rows })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <LeaveTypeField id="import-type" value={typeId} onChange={setTypeId} />
        <div className="space-y-1.5">
          <Label htmlFor="import-year">Year *</Label>
          <FormSelect
            id="import-year"
            value={year}
            onValueChange={(value) => value && setYear(value)}
            options={yearOptions}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="import-file">CSV file *</Label>
        {/* Not FileUpload: that one is for photos and PDF. Emptied on click, so a corrected file can be chosen again. */}
        <Input
          id="import-file"
          type="file"
          accept=".csv"
          disabled={save.isPending}
          aria-invalid={Boolean(fileError) || undefined}
          aria-describedby="import-file-help"
          onClick={(e) => {
            e.currentTarget.value = "";
          }}
          onChange={(e) => chooseFile(e.target.files?.[0])}
        />
        {fileError && (
          <p role="alert" className="text-xs text-destructive">
            {fileError}
          </p>
        )}
        <p id="import-file-help" className="text-xs text-muted-foreground">
          Three columns: employee_id, name, balance. The balance is the days left and replaces the days left now.
          Days already taken stay. In Excel, save as &ldquo;CSV UTF-8&rdquo;, so Khmer names stay correct.
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            downloadCsv(
              "leave_balance_sample.csv",
              "employee_id,name,balance\nS001,Sok Sabay,18\nS002,Sao Thida,12.5"
            )
          }
        >
          <Download />
          Download a sample file
        </Button>
      </div>

      {result && (
        <Alert variant="destructive">
          <p className="font-medium">
            {result.failed} {result.failed === 1 ? "row was" : "rows were"} not imported. Correct the file and choose
            it again.
          </p>
          <ul className="mt-1 max-h-48 space-y-1 overflow-y-auto tabular-nums">
            {result.errors.map((error) => (
              <li key={error.row}>
                Employee {error.row} in the file{error.employee_id && ` (${error.employee_id})`}: {error.message}
              </li>
            ))}
          </ul>
        </Alert>
      )}
    </DialogForm>
  );
}
