"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/hooks/use-auth";
import { cambodiaDay } from "@/lib/today";
import { FormSelect } from "@/components/form-select";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/shared/date-picker";
import { FileLink } from "@/components/shared/file-preview";
import { FileUpload } from "@/components/shared/file-upload";
import { CheckField, DialogForm, DialogFormProps, NumberField } from "@/components/shared/form-dialog";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { getEmployeeJobAction, getRecordOptionsAction } from "@/app/actions/record-actions";

import {
  EmployeeJob,
  EmployeeRecord,
  RecordLookup,
  RecordPayload,
  RecordType,
  RecordValues,
  fileUrl,
  formatChange,
  formatMoney,
  initialValues,
  isComplete,
  isShown,
  toPayload,
} from "../records";
import { useActiveEmployees } from "./use-active-employees";

interface RecordFormProps extends DialogFormProps {
  type: RecordType;
  /** The record to edit, or null to add one */
  record: EmployeeRecord | null;
  onSave: (payload: RecordPayload, files: FormData) => void;
}

/** Lives inside a FormDialog, so it starts from `record` each time the dialog opens. */
export function RecordForm({ type, record, onSave, submitLabel, ...formProps }: RecordFormProps) {
  const user = useAuth().user?.name ?? "";
  const today = cambodiaDay();
  const [edited, setValues] = useState(() => initialValues(type, record, { today, user }));
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [preparing, setPreparing] = useState(0);
  const [employeeId, setEmployeeId] = useState(record ? String(record.employee_id) : "");

  const { data: employees = [], error: employeesError } = useActiveEmployees(true);
  const ulid = employees.find(({ id }) => String(id) === employeeId)?.ulid;

  // Without access to employees there is no job. HR then chooses the job title by hand.
  const { data: job, isLoading: isJobLoading } = useQuery<EmployeeJob | null>({
    queryKey: ["employee-job", ulid],
    queryFn: async () => (await getEmployeeJobAction(ulid!)).data ?? null,
    enabled: Boolean(ulid) && "new_salary" in edited,
  });

  const values: RecordValues =
    !record && edited.previous_designation_id === "" && job?.designation_id
      ? { ...edited, previous_designation_id: String(job.designation_id) }
      : edited;

  const locked = record ? type.locked?.(record) : undefined;
  const problem = locked ? undefined : type.problem?.(values, record, job ?? undefined);
  const note = type.note?.(values, today);

  const change = (name: string, value: string | boolean) => setValues((prev) => ({ ...prev, [name]: value }));

  const chooseEmployee = (id: string) => {
    setEmployeeId(id);
    // The job title of the one chosen before
    if ("previous_designation_id" in edited) change("previous_designation_id", "");
  };

  const submit = () => {
    const form = new FormData();
    Object.entries(files).forEach(([name, file]) => file && form.append(name, file));
    onSave({ employee_id: Number(employeeId), ...toPayload(type, values, record) }, form);
  };

  const salaryHint =
    job?.base_salary == null
      ? undefined
      : `Now ${formatMoney(job.base_salary)}${
          values.new_salary && !record ? ` (${formatChange(job.base_salary, values.new_salary)})` : ""
        }`;

  return (
    <DialogForm
      {...formProps}
      submitLabel={locked ? undefined : submitLabel}
      canSubmit={Boolean(employeeId) && preparing === 0 && !isJobLoading && !problem && isComplete(type, values)}
      onSubmit={submit}
    >
      {locked && <Alert>{locked}</Alert>}
      <fieldset disabled={Boolean(locked)} className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        {/* A record stays with its employee */}
        {!record && (
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="record-employee">Employee *</Label>
            <SearchableSelect
              id="record-employee"
              options={employees.map(({ id, full_name, employee_id }) => ({
                value: String(id),
                label: `${full_name} (${employee_id})`,
              }))}
              value={employeeId}
              onChange={chooseEmployee}
              placeholder="Choose an employee"
              allowClear={false}
            />
            {employeesError && (
              <p role="alert" className="text-xs text-destructive">
                {`The employees could not be loaded: ${employeesError.message}`}
              </p>
            )}
          </div>
        )}

        {type.fields
          .filter((field) => isShown(field, values))
          .map((field) => {
            const id = `record-${field.name}`;
            const value = values[field.name];

            if (field.type === "check") {
              return (
                <div key={field.name} className="sm:col-span-2">
                  <CheckField
                    label={field.label}
                    checked={Boolean(value)}
                    onChange={(checked) => change(field.name, checked)}
                  />
                </div>
              );
            }

            const label = field.required ? `${field.label} *` : field.label;
            const props = { id, value: String(value), onChange: (next: string) => change(field.name, next) };

            if (field.type === "number") {
              return (
                <NumberField
                  key={field.name}
                  {...props}
                  label={label}
                  hint={field.name === "new_salary" ? salaryHint : undefined}
                  whole={field.whole}
                  // Left out, a NumberField is required
                  required={Boolean(field.required)}
                />
              );
            }

            const url = record && fileUrl(record[field.urlField ?? field.name]);
            if (!url && (field.type === "link" || (field.type === "file" && locked))) return null;

            return (
              <div
                key={field.name}
                className={["textarea", "file", "link"].includes(field.type) ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}
              >
                {field.type === "link" ? <p className="font-medium">{label}</p> : <Label htmlFor={id}>{label}</Label>}
                {field.type === "text" && (
                  <Input {...props} onChange={(e) => props.onChange(e.target.value)} maxLength={150} required={field.required} />
                )}
                {field.type === "textarea" && <Textarea {...props} onChange={(e) => props.onChange(e.target.value)} />}
                {field.type === "date" && <DatePicker {...props} allowClear={!field.required} />}
                {field.type === "select" && (
                  <FormSelect
                    id={id}
                    value={props.value}
                    onValueChange={(next) => next && props.onChange(next)}
                    placeholder="Choose one"
                    // The CRM may hold a value that isn't in the list
                    options={
                      !value || field.options!.some((option) => option.value === value)
                        ? field.options!
                        : [...field.options!, { value: props.value, label: props.value }]
                    }
                  />
                )}
                {field.type === "lookup" && <LookupSelect {...props} lookup={field.lookup!} />}
                {(field.type === "file" || field.type === "link") && url && (
                  <FileLink files={[{ url, name: field.label }]}>View file</FileLink>
                )}
                {field.type === "file" && !locked && (
                  <FileUpload
                    id={id}
                    label={field.label}
                    accept={field.accept ?? ""}
                    value={files[field.name] ?? null}
                    onChange={(file) => setFiles((prev) => ({ ...prev, [field.name]: file }))}
                    onPreparing={(isPreparing) => setPreparing((count) => count + (isPreparing ? 1 : -1))}
                  />
                )}
              </div>
            );
          })}
      </fieldset>

      {problem ? (
        <p role="alert" className="text-destructive">
          {problem}
        </p>
      ) : (
        note && !locked && (
          <p role="status" className="text-muted-foreground">
            {note}
          </p>
        )
      )}
    </DialogForm>
  );
}

function LookupSelect({
  id,
  value,
  onChange,
  lookup,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  lookup: RecordLookup;
}) {
  const { data = [], error } = useQuery({
    queryKey: ["record-options", lookup],
    queryFn: async () => {
      const res = await getRecordOptionsAction(lookup);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  return (
    <>
      <SearchableSelect
        id={id}
        options={data.map((option) => ({ value: String(option.id), label: option.name }))}
        value={value}
        onChange={onChange}
        placeholder="Choose one"
        allowClear={false}
      />
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {`The list could not be loaded: ${error.message}`}
        </p>
      )}
    </>
  );
}
