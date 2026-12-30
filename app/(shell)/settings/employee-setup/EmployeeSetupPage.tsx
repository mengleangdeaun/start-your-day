"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileDown, Loader2, RefreshCcw, Users } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { ActionButton } from "@/components/shared/action-button";
import { ChoiceField } from "@/components/shared/choice-field";
import { DeleteModal } from "@/components/shared/delete-modal";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import {
  CheckField,
  DialogForm,
  DialogFormProps,
  FormDialog,
  TextField,
} from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import {
  forgetPhoneAction,
  getEmployeeSetupsAction,
  saveEmployeeSetupAction,
} from "@/app/actions/employee-setup-actions";

import { EmployeeSetup, EmployeeSetupPayload } from "./employee-setup";
import { downloadLoginPdf, LoginCode } from "./login-code";

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "", label: "Any status" },
];

const sortOptions = [
  { value: "full_name asc", label: "Name A–Z" },
  { value: "full_name desc", label: "Name Z–A" },
  { value: "employee_id asc", label: "Employee ID" },
  { value: "created_at desc", label: "Newest first" },
];

export default function EmployeeSetupPage() {
  return (
    <PermissionGuard permission="manage_employee_config">
      <EmployeeSetupContent />
    </PermissionGuard>
  );
}

function EmployeeSetupContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "HR Settings" }, { label: "Employee Setup" }]);

  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [employeeUlid, setEmployeeUlid] = useState("");
  const [status, setStatus] = useState("active");
  const [sort, setSort] = useState(sortOptions[0].value);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selected, setSelected] = useState<EmployeeSetup | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPhoneOpen, setIsPhoneOpen] = useState(false);
  const [isCodeOpen, setIsCodeOpen] = useState(false);
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["employee-setup", search, employeeUlid, status, sort, page, perPage],
    queryFn: async () => {
      const [sort_by, sort_direction] = sort.split(" ");
      const res = await getEmployeeSetupsAction({
        search,
        employee_id: employeeUlid,
        status,
        sort_by,
        sort_direction,
        page,
        per_page: perPage,
      });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const employees = data?.items ?? [];
  // Making the last person of a page inactive leaves that page empty
  if (data && page > data.last_page) setPage(data.last_page);

  const save = useMutation({
    mutationFn: async ({ ulid, changes }: { ulid: string; changes: Partial<EmployeeSetupPayload> }) => {
      const res = await saveEmployeeSetupAction(ulid, changes);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Changes saved");
      setIsFormOpen(false);
      // Someone may be active or inactive now
      queryClient.invalidateQueries({ queryKey: ["choices", "employees"] });
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["employee-setup"] }),
  });

  const forgetPhone = useMutation({
    mutationFn: async (ulid: string) => {
      const res = await forgetPhoneAction(ulid);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Phone removed");
      setIsPhoneOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["employee-setup"] }),
  });

  // Only people that are on the screen, so that no one is forgotten on another page
  const chosen = employees.filter(({ ulid }) => ticked.has(ulid));
  const tick = (ulids: string[], on: boolean) =>
    setTicked((prev) => {
      const next = new Set(prev);
      for (const ulid of ulids) if (on) next.add(ulid); else next.delete(ulid);
      return next;
    });

  const downloadAll = useMutation({
    mutationFn: async () => {
      for (const [index, employee] of chosen.entries()) {
        toast.loading(`Making PDF ${index + 1} of ${chosen.length}...`, { id: "login-pdfs" });
        await downloadLoginPdf(employee);
        // If a later one fails, only the missing ones are still ticked
        tick([employee.ulid], false);
        // Browsers drop downloads that come too fast
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
      return chosen.length;
    },
    onSuccess: (count) =>
      toast.success(count === 1 ? "1 PDF downloaded" : `${count} PDFs downloaded`, { id: "login-pdfs" }),
    onError: (err) => toast.error(err.message, { id: "login-pdfs" }),
  });

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Employee Setup"
        description="The shift, attendance policy, manager, phone and login QR code of each employee."
        actions={
          <>
            {(chosen.length > 0 || downloadAll.isPending) && (
              <Button onClick={() => downloadAll.mutate()} disabled={downloadAll.isPending}>
                {downloadAll.isPending ? <Loader2 className="animate-spin" /> : <FileDown />}
                Login PDFs ({chosen.length})
              </Button>
            )}
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search by employee name or ID..."
          hasActiveFilters={Boolean(search || employeeUlid) || status !== "active"}
          onClearFilters={() => { setSearch(""); setEmployeeUlid(""); setStatus("active"); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <EmployeeFilter
            by="ulid"
            value={employeeUlid}
            onChange={(value) => { setEmployeeUlid(value); setPage(1); }}
          />
          <div className="w-40">
            <SearchableSelect
              options={statusOptions}
              value={status}
              onChange={(value) => { setStatus(value); setPage(1); }}
              placeholder="Any status"
            />
          </div>
          <div className="w-40">
            <SearchableSelect
              options={sortOptions}
              value={sort}
              onChange={(value) => { setSort(value); setPage(1); }}
              allowClear={false}
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={10} rows={5} />
        ) : employees.length === 0 ? (
          <TableEmpty icon={Users} title="No employees found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Tick everyone on this page"
                    checked={chosen.length === employees.length}
                    indeterminate={chosen.length > 0 && chosen.length < employees.length}
                    disabled={downloadAll.isPending}
                    onCheckedChange={(on) => tick(employees.map(({ ulid }) => ulid), on)}
                  />
                </TableHead>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Policy</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee, index) => (
                <TableRow key={employee.ulid} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell>
                    <Checkbox
                      aria-label={`Tick ${employee.full_name}`}
                      checked={ticked.has(employee.ulid)}
                      disabled={downloadAll.isPending}
                      onCheckedChange={(on) => tick([employee.ulid], on)}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{(page - 1) * perPage + index + 1}</TableCell>
                  <EmployeeCell employee={employee} />
                  <TableCell>
                    <div>{employee.branch || "—"}</div>
                    <div className="text-xs text-muted-foreground">
                      {[employee.department, employee.designation].filter(Boolean).join(" · ")}
                    </div>
                  </TableCell>
                  <TableCell>{employee.shift?.name ?? "—"}</TableCell>
                  <TableCell>{employee.policy?.name ?? "—"}</TableCell>
                  <TableCell>
                    <div>{employee.manager?.name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{employee.manager_code}</div>
                  </TableCell>
                  <TableCell>{employee.has_phone ? "Set" : "—"}</TableCell>
                  <TableCell>
                    <Badge variant={employee.is_active ? "success" : "secondary"}>
                      {employee.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className={stickyActionsClass}>
                    <div className="flex justify-end gap-1">
                      {employee.has_phone && (
                        <ActionButton
                          actionType="phone"
                          tooltip="Remove phone"
                          aria-label={`Remove phone of ${employee.full_name}`}
                          onClick={() => { setSelected(employee); setIsPhoneOpen(true); }}
                        />
                      )}
                      <ActionButton
                        actionType="qr"
                        tooltip="Login QR code"
                        aria-label={`Login QR code of ${employee.full_name}`}
                        onClick={() => { setSelected(employee); setIsCodeOpen(true); }}
                      />
                      <ActionButton
                        actionType="edit"
                        aria-label={`Edit ${employee.full_name}`}
                        onClick={() => { setSelected(employee); setIsFormOpen(true); }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={page}
          lastPage={data?.last_page ?? 1}
          total={data?.total ?? 0}
          noun="employees"
          onPageChange={setPage}
        />
      </div>

      <FormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        title="Edit employee setup"
        description={[selected?.full_name, selected?.employee_id].filter(Boolean).join(" · ")}
      >
        {selected && (
          <EmployeeSetupForm
            employee={selected}
            onSave={(changes) => save.mutate({ ulid: selected.ulid, changes })}
            submitLabel="Save changes"
            onCancel={() => setIsFormOpen(false)}
            isSaving={save.isPending}
          />
        )}
      </FormDialog>

      <FormDialog
        open={isCodeOpen}
        onOpenChange={setIsCodeOpen}
        title="Login QR code"
        description={[selected?.full_name, selected?.employee_id].filter(Boolean).join(" · ")}
      >
        {selected && <LoginCode employee={selected} />}
      </FormDialog>

      <DeleteModal
        open={isPhoneOpen}
        onOpenChange={setIsPhoneOpen}
        title="Remove phone"
        description={
          <>
            Use this when{" "}
            <strong className="font-medium text-foreground">{selected?.full_name}</strong> has a new phone. The next
            phone they clock in with becomes theirs.
          </>
        }
        isDeleting={forgetPhone.isPending}
        onConfirm={() => selected && forgetPhone.mutate(selected.ulid)}
        confirmText="Remove phone"
      />
    </div>
  );
}

function EmployeeSetupForm({
  employee,
  onSave,
  ...formProps
}: DialogFormProps & { employee: EmployeeSetup; onSave: (changes: Partial<EmployeeSetupPayload>) => void }) {
  const before: EmployeeSetupPayload = {
    working_shift_id: employee.shift?.id ?? null,
    attendance_policy_id: employee.policy?.id ?? null,
    line_manager_id: employee.manager?.id ?? null,
    telegram_user_id: employee.telegram_user_id,
    is_active: employee.is_active,
  };
  const [form, setForm] = useState(before);
  const change = (part: Partial<EmployeeSetupPayload>) => setForm((prev) => ({ ...prev, ...part }));

  // Only what changed is sent, so that it can't undo what someone else changed meanwhile
  const changes = Object.fromEntries(
    Object.entries(form).filter(([key, value]) => value !== before[key as keyof EmployeeSetupPayload])
  ) as Partial<EmployeeSetupPayload>;

  return (
    <DialogForm {...formProps} canSubmit={Object.keys(changes).length > 0} onSubmit={() => onSave(changes)}>
      <ChoiceField
        id="setup-shift"
        label="Working shift"
        kind="working-shifts"
        current={employee.shift ? [employee.shift] : undefined}
        value={form.working_shift_id}
        onChange={(working_shift_id) => change({ working_shift_id })}
        allowClear
      />
      <ChoiceField
        id="setup-policy"
        label="Attendance policy"
        kind="attendance-policies"
        hint="A new policy can take 10 minutes to work."
        current={employee.policy ? [employee.policy] : undefined}
        value={form.attendance_policy_id}
        onChange={(attendance_policy_id) => change({ attendance_policy_id })}
        allowClear
      />
      <ChoiceField
        id="setup-manager"
        label="Manager"
        kind="employees"
        hint="Approves the leave of this employee."
        current={employee.manager ? [employee.manager] : undefined}
        value={form.line_manager_id}
        onChange={(line_manager_id) => change({ line_manager_id })}
        allowClear
      />
      <TextField
        id="setup-telegram"
        label="Telegram user ID"
        value={form.telegram_user_id}
        onChange={(telegram_user_id) => change({ telegram_user_id })}
        placeholder="e.g. 123456789"
        hint="For signing in with Telegram and getting attendance reports."
        maxLength={255}
      />
      <CheckField label="Active" checked={form.is_active} onChange={(is_active) => change({ is_active })} />
    </DialogForm>
  );
}
