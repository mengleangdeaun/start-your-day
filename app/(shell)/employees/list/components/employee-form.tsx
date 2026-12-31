"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";

import type { Choice, ChoiceKind } from "@/app/actions/choice-actions";
import { PHOTO_ACCEPT } from "@/lib/files";
import { getToday } from "@/lib/today";
import { useLeaveQuestion } from "@/hooks/use-leave-question";
import { FormSelect } from "@/components/form-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ChoiceField, useChoices } from "@/components/shared/choice-field";
import { DatePicker } from "@/components/shared/date-picker";
import { DeleteModal } from "@/components/shared/delete-modal";
import { FileUpload } from "@/components/shared/file-upload";
import { CheckField, FieldNote, TextField } from "@/components/shared/form-dialog";

import {
  type ChoiceName,
  type EmployeeChanges,
  type EmployeeFormData,
  type EmployeeValues,
  type NewDocument,
  type Problems,
  type TextName,
  formProblems,
  getChanges,
  missingTypes,
  newEmployee,
  textLimits,
  withRequired,
} from "../employee-form";
import { employmentTypes, genders } from "../employees";
import { EmployeeDocuments } from "./employee-documents";

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

interface EmployeeFormProps {
  data: EmployeeFormData;
  isSaving: boolean;
  /** What the CRM did not accept in the last save */
  refused?: Problems;
  onSave: (changes: EmployeeChanges, removedDocumentIds: number[], files: FormData) => void;
  onCancel: () => void;
}

export function EmployeeForm({ data, isSaving, refused, onSave, onCancel }: EmployeeFormProps) {
  // Kept as it was when the form opened: changes are counted from there
  const [{ employee, documentTypes }] = useState(data);
  const [before] = useState(() => employee?.values ?? newEmployee());
  const [values, setValues] = useState(before);
  const set = (change: Partial<EmployeeValues>) => setValues((prev) => ({ ...prev, ...change }));

  const [photo, setPhoto] = useState<File | null>(null);
  const [added, setAdded] = useState<NewDocument[]>([]);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [preparing, setPreparing] = useState(0);
  const onPreparing = (isPreparing: boolean) => setPreparing((count) => count + (isPreparing ? 1 : -1));

  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  const { data: departments = [] } = useChoices("departments");
  const { data: designations = [] } = useChoices("designations");
  const isInBranch = ({ branch_ids }: Choice) => !values.branch_id || Boolean(branch_ids?.includes(values.branch_id));
  const isInDepartment = ({ department_ids }: Choice) =>
    !values.department_id || Boolean(department_ids?.includes(values.department_id));

  const kept = (employee?.documents ?? []).filter(({ id }) => !removedIds.includes(id));
  const missing = missingTypes(documentTypes, [...kept, ...added]);
  const documentsChanged = added.length > 0 || removedIds.length > 0;
  const changes = getChanges(values, before);
  const hasChanges = Object.keys(changes).length > 0 || Boolean(photo) || documentsChanged;

  const { leave, ask, stay } = useLeaveQuestion(hasChanges && !isSaving);

  const form = useRef<HTMLFormElement>(null);
  const [sent, setSent] = useState<EmployeeValues>();
  const [hasTried, setHasTried] = useState(false);
  const own = formProblems(values, {
    isNew: !employee,
    missing,
    mustHaveDocuments: !employee || documentsChanged,
    files: [...(photo ? [photo] : []), ...added.map(({ file }) => file)],
  });
  // What the CRM refused stays marked until it is changed
  const isUnchanged = ([name]: [string, unknown]) =>
    name in values && values[name as TextName] === sent?.[name as TextName];
  const problems: Problems = { ...Object.fromEntries(Object.entries(refused ?? {}).filter(isUnchanged)), ...own };
  const problemCount = Object.keys(problems).length;
  const shown = hasTried ? problems : {};

  const goToFirst = (names: Problems) => {
    const field = [...form.current!.elements].find(({ id }) => id in names);
    const closed = field?.closest("details");
    if (closed) closed.open = true;
    field?.scrollIntoView({ block: "center" });
    (field as HTMLElement | undefined)?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (refused) goToFirst(refused);
  }, [refused]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasTried(true);
    if (Object.keys(own).length > 0) return goToFirst(own);

    const files = new FormData();
    if (photo) files.append("photo", photo);
    added.forEach(({ type_id, file }) => {
      files.append("document", file);
      files.append("document_type", String(type_id));
    });
    setSent(values);
    // For a new employee also what was filled in from the start, such as Active
    onSave(withRequired(employee ? changes : values, values), removedIds, files);
  };

  const text = (
    name: TextName,
    label: string,
    more: Partial<React.ComponentProps<typeof TextField>> = {}
  ) => (
    <TextField
      id={name}
      label={more.required ? `${label} *` : label}
      value={values[name]}
      onChange={(value) => set({ [name]: value })}
      maxLength={textLimits[name]}
      error={shown[name]}
      // Browsers would offer the details of the person at the computer
      autoComplete="off"
      {...more}
    />
  );

  const choice = (
    name: ChoiceName,
    label: string,
    kind: ChoiceKind,
    more: Partial<React.ComponentProps<typeof ChoiceField>> = {}
  ) => {
    const now = employee?.current[name];
    return (
      <ChoiceField
        id={name}
        label={label}
        kind={kind}
        // Only while it is chosen: another branch may not have the department from before
        current={now && now.id === values[name] ? [now] : undefined}
        value={values[name]}
        onChange={(id) => set({ [name]: id })}
        error={shown[name]}
        {...more}
      />
    );
  };

  const day = (name: "date_of_birth" | "date_of_joining", label: string, maxDate?: Date) => (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <DatePicker
        id={name}
        value={values[name]}
        onChange={(value) => set({ [name]: value })}
        maxDate={maxDate}
        chooseYear
        allowClear
      />
    </div>
  );

  // An empty list needs more than "Choose one", also after a try to save
  const explain = (name: ChoiceName, text: string) => (shown[name] ? { error: text } : { hint: text });

  const chooseBranch = (branch_id: number | null) => {
    const hasDepartment = departments.some(
      ({ id, branch_ids }) => id === values.department_id && branch_ids?.includes(branch_id!)
    );
    set(hasDepartment ? { branch_id } : { branch_id, department_id: null, designation_id: null });
  };

  const isFilled = (...names: TextName[]) => names.some((name) => before[name]);

  return (
    // The browser would show one mistake at a time
    <form ref={form} noValidate onSubmit={submit} className="@container">
      <fieldset
        // Fields that are being sent must not change
        disabled={isSaving}
        // scroll-mb: the keyboard must not stop at a field that is under the bar
        className="grid min-w-0 grid-cols-1 items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem] @4xl:grid-rows-[auto_1fr] [&_:is(button,input,summary,[role=checkbox])]:scroll-mb-24"
      >
        <div className="min-w-0 space-y-4">
          <Section title="Personal details">
            {text("full_name", "Full name", { required: true })}
            {text("employee_id", "Employee ID", { required: true })}
            {text("phone", "Phone", { type: "tel" })}
            <div className="space-y-1.5">
              <Label htmlFor="gender">Gender</Label>
              <FormSelect
                id="gender"
                options={toOptions(genders)}
                value={values.gender}
                onValueChange={(gender) => gender && set({ gender })}
                placeholder="Choose one"
              />
            </div>
            {day("date_of_birth", "Date of birth", getToday().to)}
            <div className="self-end">
              <CheckField
                label="Hide birthday"
                hint="Also hides the work anniversary."
                checked={values.hide_celebration}
                onChange={(hide_celebration) => set({ hide_celebration })}
              />
            </div>
          </Section>

          <Section title="Job">
            {choice("branch_id", "Branch *", "branches", { onChange: chooseBranch, allowClear: false })}
            {choice("department_id", "Department *", "departments", {
              only: isInBranch,
              ...(departments.length > 0 &&
                !departments.some(isInBranch) &&
                explain("department_id", "This branch has no departments yet. Add them on the Departments page.")),
              onChange: (department_id) => set({ department_id, designation_id: null }),
              allowClear: false,
              ...(!values.branch_id && { disabled: true, placeholder: "Choose a branch first", error: undefined }),
            })}
            {choice("designation_id", "Designation *", "designations", {
              only: isInDepartment,
              ...(designations.length > 0 &&
                !designations.some(isInDepartment) &&
                explain("designation_id", "This department has no designations yet. Add them on the Designations page.")),
              allowClear: false,
              ...(!values.department_id && { disabled: true, placeholder: "Choose a department first", error: undefined }),
            })}
            {choice("line_manager_id", "Manager", "employees", { hint: "Approves their leave.", allowClear: true })}
            <div className="space-y-1.5">
              <Label htmlFor="employment_type">Employment type *</Label>
              <FormSelect
                id="employment_type"
                options={toOptions(employmentTypes)}
                value={values.employment_type}
                onValueChange={(employment_type) => employment_type && set({ employment_type })}
                placeholder="Choose one"
                error={Boolean(shown.employment_type)}
              />
              <FieldNote id="employment_type" error={shown.employment_type} />
            </div>
            {day("date_of_joining", "Joined")}
            {choice("working_shift_id", "Working shift", "working-shifts", { allowClear: true })}
            {choice("attendance_policy_id", "Attendance policy", "attendance-policies", { allowClear: true })}
          </Section>
        </div>

        <div className="min-w-0 space-y-4 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1">
          <Card>
            <CardContent>
              <FileUpload
                id="photo"
                label="Photo"
                accept={PHOTO_ACCEPT}
                value={photo}
                onChange={setPhoto}
                onPreparing={onPreparing}
                person={{ name: values.full_name, photo: employee?.photo }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Employee app</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {text("email", "Email *", { type: "email", hint: "Used to sign in." })}
              <TextField
                id="password"
                label={employee ? "New password" : "Password *"}
                type="password"
                value={values.password}
                onChange={(password) => set({ password })}
                required={!employee}
                autoComplete="new-password"
                hint={employee ? "Leave empty to keep the current one." : "At least 6 letters or numbers."}
                error={shown.password}
              />
              {text("employee_code", "Employee code", { hint: "For the QR code. Usually the employee ID." })}
              <CheckField
                label="Active"
                hint="Can sign in to the employee app."
                checked={values.is_active}
                onChange={(is_active) => set({ is_active })}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Roles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <CheckField
                label="Technician"
                hint="Can be chosen for workshop jobs."
                checked={values.is_technician}
                onChange={(is_technician) => set({ is_technician })}
              />
              <CheckField
                label="Quality checker"
                hint="Can be chosen to check finished work."
                checked={values.is_qc_person}
                onChange={(is_qc_person) => set({ is_qc_person })}
              />
              <CheckField
                label="Top management"
                hint="Sees all branches."
                checked={values.is_top_management}
                onChange={(is_top_management) => set({ is_top_management })}
              />
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 divide-y rounded-xl bg-card">
          <MoreSection
            title="Address"
            description="Street, city and province"
            startsOpen={isFilled("address_line_1", "address_line_2", "city", "state", "country", "postal_code")}
          >
            {text("address_line_1", "Address")}
            {text("address_line_2", "Address, second line")}
            {text("city", "City")}
            {text("state", "Province")}
            {text("country", "Country")}
            {text("postal_code", "Postal code")}
          </MoreSection>

          <MoreSection
            title="Emergency contact"
            description="Who to call"
            startsOpen={isFilled("emergency_contact_name", "emergency_contact_relationship", "emergency_contact_phone")}
          >
            {text("emergency_contact_name", "Name")}
            {text("emergency_contact_relationship", "Relationship")}
            {text("emergency_contact_phone", "Phone", { type: "tel" })}
          </MoreSection>

          <MoreSection
            title="Pay and bank"
            description="Salary, bank account and tax ID"
            startsOpen={isFilled("base_salary", "bank_name", "account_holder_name", "account_number", "tax_payer_id")}
          >
            {text("bank_name", "Bank")}
            {text("account_holder_name", "Name on the account")}
            {text("account_number", "Account number")}
            {text("base_salary", "Base salary", { inputMode: "decimal" })}
            {text("tax_payer_id", "Tax ID")}
          </MoreSection>

          <MoreSection
            title="Documents"
            description="ID card, certificates and other files"
            startsOpen={Boolean(employee?.documents.length) || documentTypes.some((type) => type.is_required)}
          >
            <EmployeeDocuments
              types={documentTypes}
              missing={missing}
              error={shown.documents}
              kept={kept}
              added={added}
              removedCount={removedIds.length}
              onAdd={(type_id, file) => {
                const url = URL.createObjectURL(file);
                urls.add(url);
                setAdded((prev) => [...prev, { type_id, file, url }]);
              }}
              onRemoveAdded={(url) => setAdded((prev) => prev.filter((document) => document.url !== url))}
              onRemoveKept={(id) => setRemovedIds((prev) => [...prev, id])}
              onUndo={() => setRemovedIds([])}
              onPreparing={onPreparing}
            />
          </MoreSection>
        </div>
      </fieldset>

      {/* As wide as the page, and always in view at its bottom */}
      <div className="sticky -bottom-4 z-10 -mx-4 mt-4 -mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t bg-background px-4 py-3 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6">
        <div role="status" className="text-sm text-muted-foreground">
          {problemCount > 0 && (hasTried || !employee) ? (
            <Button
              type="button"
              variant="link"
              className={hasTried ? "px-0 text-destructive underline" : "px-0 text-muted-foreground underline"}
              onClick={() => goToFirst(problems)}
            >
              {`${problemCount} ${problemCount === 1 ? "field" : "fields"} ${hasTried ? "to fix" : "still needed"}`}
            </Button>
          ) : hasChanges ? (
            employee ? "Changes not saved yet" : "Ready to add"
          ) : (
            "No changes yet"
          )}
        </div>
        <div className="ml-auto flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => (hasChanges ? ask(onCancel) : onCancel())}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving || preparing > 0 || Boolean(employee && !hasChanges)}>
            {isSaving && <Loader2 className="animate-spin" />}
            {employee ? "Save changes" : "Add employee"}
          </Button>
        </div>
      </div>

      <DeleteModal
        open={Boolean(leave)}
        onOpenChange={(open) => !open && stay()}
        onConfirm={() => {
          stay();
          leave?.();
        }}
        title="Leave without saving?"
        description="What you filled in or changed will be lost."
        confirmText="Leave"
      />
    </form>
  );
}

const fieldsClass = "grid grid-cols-1 items-start gap-x-4 gap-y-5 @lg:grid-cols-2 @4xl:grid-cols-3";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="@container">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className={fieldsClass}>{children}</CardContent>
    </Card>
  );
}

/** Details that can wait. Closed while there is nothing in it. */
function MoreSection({ title, description, startsOpen, children }: {
  title: string;
  description: string;
  startsOpen: boolean;
  children: React.ReactNode;
}) {
  const [open] = useState(startsOpen);
  return (
    <details open={open} className="group @container text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold">{title}</span>
          <span className="block text-xs text-muted-foreground">{description}</span>
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground group-open:rotate-180" />
      </summary>
      <div className={`px-5 pt-1 pb-5 ${fieldsClass}`}>{children}</div>
    </details>
  );
}
