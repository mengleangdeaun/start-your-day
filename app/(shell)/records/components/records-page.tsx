"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cambodiaDay } from "@/lib/today";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { DeleteModal } from "@/components/shared/delete-modal";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { FormDialog } from "@/components/shared/form-dialog";
import { EmployeeSelect } from "@/components/shared/employee-filter";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { updateBranchEmployeeAction } from "@/app/actions/employee-actions";
import {
  applySalaryMovementAction,
  deleteRecordAction,
  getRecordsAction,
  saveRecordAction,
} from "@/app/actions/record-actions";

import { EmployeeRecord, RecordPayload, RecordSlug, RecordType, formatMoney, getRecordType } from "../records";
import { RecordForm } from "./record-form";
import { useActiveEmployees } from "./use-active-employees";

export function RecordsPage({ slug }: { slug: RecordSlug }) {
  const type = getRecordType(slug);
  return (
    <PermissionGuard permission={type.permission}>
      <RecordsContent slug={slug} type={type} />
    </PermissionGuard>
  );
}

const employeeNumber = ({ employee }: EmployeeRecord) => employee?.employee_id || employee?.employee_code || "";

function RecordsContent({ slug, type }: { slug: RecordSlug; type: RecordType }) {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Employee Records" }, { label: type.title }]);

  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const today = cambodiaDay();
  const nounPlural = type.title.toLowerCase();
  const { badge, followUp } = type;

  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [badgeFilter, setBadgeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [selected, setSelected] = useState<EmployeeRecord | null>(null);
  const [openDialog, setOpenDialog] = useState<"form" | "delete" | "followUp" | null>(null);
  const open = (dialog: typeof openDialog, record: EmployeeRecord | null) => {
    setSelected(record);
    setOpenDialog(dialog);
  };

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["records", slug],
    queryFn: async () => {
      const res = await getRecordsAction(slug);
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });

  // Who is still active, and the address to deactivate them
  const canDeactivate = followUp?.action === "deactivate" && hasPermission("manage_branch_employees");
  const { data: activeEmployees = [] } = useActiveEmployees(canDeactivate);
  const findActive = (record: EmployeeRecord) => activeEmployees.find(({ id }) => id === record.employee_id);

  const needsFollowUp = (record: EmployeeRecord) =>
    Boolean(followUp?.isDue(record, today)) &&
    (followUp?.action === "apply" || (canDeactivate && Boolean(findActive(record))));

  // From the records themselves, so that people who left are in it too
  const employeeOptions = [
    ...new Map(
      (data ?? []).map((record) => [
        String(record.employee_id),
        [record.employee?.full_name || "Unknown employee", employeeNumber(record)].filter(Boolean).join(" · "),
      ])
    ),
  ]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const term = search.trim().toLowerCase();
  const records = (data ?? []).filter(
    (record) =>
      (!employeeId || String(record.employee_id) === employeeId) &&
      (!badgeFilter || record[badge!.field] === badgeFilter) &&
      `${record.employee?.full_name} ${employeeNumber(record)}`.toLowerCase().includes(term)
  );
  const lastPage = Math.max(1, Math.ceil(records.length / perPage));
  // Deleting the last record of a page leaves that page empty
  if (page > lastPage && data) setPage(lastPage);
  const firstIndex = (page - 1) * perPage;

  // A promotion also makes a salary movement, and both can change the employee
  const refresh = () =>
    Promise.all(
      [["records"], ["active-employees-compact"], ["employee-job"], ["choices", "employees"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey })
      )
    );

  const mutation = useMutation({
    mutationFn: async ({ run }: { run: () => Promise<{ success: boolean; error?: string }>; done: string }) => {
      const res = await run();
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: async (_, { done }) => {
      // Before the dialog closes, or it could be opened again with the old values
      await refresh();
      toast.success(done);
      setOpenDialog(null);
    },
    onError: (err) => {
      toast.error(err.message);
      refresh();
    },
  });

  const save = (payload: RecordPayload, files: FormData) =>
    mutation.mutate({
      run: () => saveRecordAction(slug, payload, selected?.id, files),
      done: selected ? "Changes saved" : `New ${type.noun} added`,
    });

  const confirmFollowUp = () => {
    if (!selected) return;
    if (followUp?.action === "apply") {
      mutation.mutate({ run: () => applySalaryMovementAction(selected.id), done: "Salary applied" });
    } else {
      const employee = findActive(selected);
      if (employee) mutation.mutate({ run: () => updateBranchEmployeeAction(employee.ulid, { is_active: false }), done: "Employee deactivated" });
    }
  };

  const name = (
    <strong className="font-medium text-foreground">{selected?.employee?.full_name || "this employee"}</strong>
  );

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title={type.title}
        description={type.description}
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
            <Button onClick={() => open("form", null)}>
              <Plus />
              {`Add ${type.noun}`}
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search by employee name or ID..."
          hasActiveFilters={Boolean(search || employeeId || badgeFilter)}
          onClearFilters={() => { setSearch(""); setEmployeeId(""); setBadgeFilter(""); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <EmployeeSelect
            options={employeeOptions}
            value={employeeId}
            onChange={(value) => { setEmployeeId(value); setPage(1); }}
          />
          {badge && (
            <div className="w-40">
              <SearchableSelect
                options={[
                  { value: "", label: `Any ${badge.label.toLowerCase()}` },
                  ...Object.entries(badge.styles).map(([value, { label }]) => ({ value, label })),
                ]}
                value={badgeFilter}
                onChange={(value) => { setBadgeFilter(value); setPage(1); }}
              />
            </div>
          )}
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={type.columns.length + 4} rows={5} />
        ) : records.length === 0 ? (
          <TableEmpty
            title={`No ${nounPlural} found`}
            description={term || employeeId || badgeFilter ? "Try another search or filter." : undefined}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                {type.columns.map(({ label }) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
                {badge && <TableHead>{badge.label}</TableHead>}
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.slice(firstIndex, firstIndex + perPage).map((record, index) => {
                const style = badge?.styles[String(record[badge.field])];
                return (
                  <TableRow key={record.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                    <TableCell className="text-muted-foreground">{firstIndex + index + 1}</TableCell>
                    <EmployeeCell
                      employee={record.employee && { ...record.employee, employee_id: employeeNumber(record) }}
                    />
                    {type.columns.map(({ label, cell }) => {
                      const [main, detail] = cell(record);
                      return (
                        <TableCell key={label} className="max-w-64">
                          <div className="truncate" title={main}>{main}</div>
                          {detail && (
                            <div className="truncate text-xs text-muted-foreground" title={detail}>{detail}</div>
                          )}
                        </TableCell>
                      );
                    })}
                    {badge && (
                      <TableCell>
                        {style && <Badge variant={style.variant}>{style.label}</Badge>}
                      </TableCell>
                    )}
                    <TableCell className={stickyActionsClass}>
                      <div className="flex items-center justify-end">
                        {needsFollowUp(record) && (
                          <Button variant="outline" size="sm" className="mr-1" onClick={() => open("followUp", record)}>
                            {followUp?.action === "apply" ? "Apply" : "Deactivate"}
                          </Button>
                        )}
                        <ActionButton
                          actionType={type.locked?.(record) ? "view" : "edit"}
                          onClick={() => open("form", record)}
                        />
                        <ActionButton actionType="delete" onClick={() => open("delete", record)} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={page}
          lastPage={lastPage}
          total={records.length}
          noun={nounPlural}
          onPageChange={setPage}
        />
      </div>

      <FormDialog
        open={openDialog === "form"}
        onOpenChange={(isOpen) => setOpenDialog(isOpen ? "form" : null)}
        title={`${!selected ? "Add" : type.locked?.(selected) ? "View" : "Edit"} ${type.noun}`}
        description={selected ? selected.employee?.full_name || "Unknown employee" : type.description}
      >
        <RecordForm
          type={type}
          record={selected}
          onSave={save}
          submitLabel={selected ? "Save changes" : `Add ${type.noun}`}
          onCancel={() => setOpenDialog(null)}
          isSaving={mutation.isPending}
        />
      </FormDialog>

      <DeleteModal
        open={openDialog === "delete"}
        onOpenChange={(isOpen) => setOpenDialog(isOpen ? "delete" : null)}
        title={`Delete ${type.noun}`}
        description={
          <>
            {`Are you sure you want to delete this ${type.noun} of `}
            {name}
            {`? ${type.deleteNote ? `${type.deleteNote} ` : ""}This action cannot be undone.`}
          </>
        }
        isDeleting={mutation.isPending}
        onConfirm={() =>
          selected &&
          mutation.mutate({ run: () => deleteRecordAction(slug, selected.id), done: "Deleted" })
        }
        confirmText={`Delete ${type.noun}`}
      />

      <DeleteModal
        open={openDialog === "followUp"}
        onOpenChange={(isOpen) => setOpenDialog(isOpen ? "followUp" : null)}
        title={followUp?.action === "apply" ? "Apply the new salary" : "Deactivate employee"}
        description={
          followUp?.action === "apply" ? (
            <>
              {"The salary of "}
              {name}
              {` becomes ${formatMoney(selected?.new_salary)}. It was ${formatMoney(selected?.previous_salary)} when this was added.`}
            </>
          ) : (
            <>
              {name}
              {" becomes inactive in the CRM and is no longer in the lists of active employees. You can undo this in the CRM."}
            </>
          )
        }
        isDeleting={mutation.isPending}
        onConfirm={confirmFollowUp}
        confirmText={followUp?.action === "apply" ? "Apply salary" : "Deactivate"}
      />
    </div>
  );
}
