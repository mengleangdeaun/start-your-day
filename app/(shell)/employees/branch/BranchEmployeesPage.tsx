"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { RefreshCcw, Users } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useChoices } from "@/components/shared/choice-field";
import { DeleteModal } from "@/components/shared/delete-modal";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { getBranchEmployeesAction, updateBranchEmployeeAction } from "@/app/actions/employee-actions";

import { type BranchEmployee, type SwitchField, findEmployees, roleOptions, switches } from "./branch-employees";

/** Other lists that show or offer the same people */
const employeeLists = [
  ["branch-employees"],
  ["employees"],
  ["employee"],
  ["employee-form"],
  ["active-employees-compact"],
  ["choices", "employees"],
];

/** On a phone the switches are beside the first columns: without the name you could switch the wrong person */
const stickyNameClass = "max-lg:sticky max-lg:left-0 max-lg:z-1 max-lg:bg-card";

interface Change {
  employee: BranchEmployee;
  field: SwitchField;
  isOn: boolean;
}

export default function BranchEmployeesPage() {
  return (
    <PermissionGuard permission={["manage_branch_employees", "view_employees"]}>
      <BranchEmployeesContent />
    </PermissionGuard>
  );
}

function BranchEmployeesContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Employee Records" }, { label: "Branch Employees" }]);

  const canManage = useAuth().hasPermission("manage_branch_employees");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [leaving, setLeaving] = useState<BranchEmployee | null>(null);
  const [isQuestionOpen, setIsQuestionOpen] = useState(false);

  const { data: branches = [] } = useChoices("branches");
  const { data = [], isLoading, isFetching, error, refetch } = useQuery<BranchEmployee[]>({
    queryKey: ["branch-employees", branch],
    queryFn: async () => {
      const res = await getBranchEmployeesAction(branch);
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });

  // The CRM sends the whole list
  const found = findEmployees(data, search, role);
  const technicians = data.filter(({ is_technician }) => is_technician).length;
  const qcPeople = data.filter(({ is_qc_person }) => is_qc_person).length;
  const lastPage = Math.max(1, Math.ceil(found.length / perPage));
  // A person leaves the list of technicians when the switch is turned off
  const currentPage = Math.min(page, lastPage);
  const firstIndex = (currentPage - 1) * perPage;

  const show = ({ employee, field, isOn }: Change) =>
    queryClient.setQueriesData<BranchEmployee[]>({ queryKey: ["branch-employees"] }, (list) =>
      list?.map((item) => (item.ulid === employee.ulid ? { ...item, [field]: isOn } : item))
    );

  const { mutate: save } = useMutation({
    mutationKey: ["branch-employees"],
    mutationFn: async ({ employee, field, isOn }: Change) => {
      const res = await updateBranchEmployeeAction(employee.ulid, { [field]: isOn });
      if (!res.success) throw new Error(res.error);
    },
    // The switch moves at once, and goes back when it could not be saved
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: ["branch-employees"] });
      show(change);
    },
    onSuccess: (_, { employee, field, isOn }) => {
      const { on, off } = switches.find((item) => item.field === field)!;
      toast.success(`${employee.full_name} ${isOn ? on : off}`);
    },
    onError: (_, change) => {
      show({ ...change, isOn: !change.isOn });
      // The reason is technical, such as "No query results for model"
      toast.error(`The change for ${change.employee.full_name} was not saved`, {
        description: "Refresh the page and try again.",
      });
    },
    onSettled: () => {
      // While another switch is being saved, the CRM still has its old value
      if (queryClient.isMutating({ mutationKey: ["branch-employees"] }) > 1) return;
      employeeLists.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
    },
  });

  const change = (next: Change) => {
    if (next.field === "is_active" && !next.isOn) {
      setLeaving(next.employee);
      setIsQuestionOpen(true);
    } else {
      save(next);
    }
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Branch Employees"
        description="Technicians can be chosen on job cards. QC people check finished jobs."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
            Refresh
          </Button>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search name, ID or job..."
          hasActiveFilters={Boolean(search || branch || role)}
          onClearFilters={() => { setSearch(""); setBranch(""); setRole(""); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <div className="w-44">
            <SearchableSelect
              options={[
                { value: "", label: "All branches" },
                ...branches.map(({ id, name }) => ({ value: String(id), label: name })),
              ]}
              value={branch}
              onChange={(value) => { setBranch(value); setPage(1); }}
              placeholder="All branches"
            />
          </div>
          <div className="w-40">
            <SearchableSelect
              options={roleOptions}
              value={role}
              onChange={(value) => { setRole(value); setPage(1); }}
              placeholder="Everyone"
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={7} rows={5} />
        ) : found.length === 0 ? (
          <TableEmpty
            icon={Users}
            title="No employees found"
            description={search || role ? "Try another search or filter." : undefined}
          />
        ) : (
          <>
            <p className="pb-3 text-sm text-muted-foreground tabular-nums">
              {technicians} {technicians === 1 ? "technician" : "technicians"}, {qcPeople} QC{" "}
              {qcPeople === 1 ? "person" : "people"}
              {branch ? " in this branch" : ""}
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead className={stickyNameClass}>Employee</TableHead>
                  <TableHead>Job</TableHead>
                  {switches.map(({ field, label }) => (
                    <TableHead key={field}>{label}</TableHead>
                  ))}
                  <TableHead>Last change</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {found.slice(firstIndex, firstIndex + perPage).map((employee, index) => (
                  <TableRow key={employee.ulid} className="tabular-nums">
                    <TableCell className="text-muted-foreground">{firstIndex + index + 1}</TableCell>
                    <EmployeeCell employee={employee} className={cn(stickyNameClass, "max-lg:max-w-44")} />
                    <TableCell>
                      <div>{employee.designation || "—"}</div>
                      <div className="text-xs text-muted-foreground">{employee.department}</div>
                    </TableCell>
                    {switches.map(({ field, label }) => (
                      <TableCell key={field}>
                        {canManage ? (
                          <Switch
                            className="align-middle"
                            aria-label={`${label}: ${employee.full_name}`}
                            checked={employee[field]}
                            onCheckedChange={(isOn) => change({ employee, field, isOn })}
                          />
                        ) : employee[field] ? (
                          "Yes"
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </TableCell>
                    ))}
                    <TableCell>
                      {employee.changed_on ? format(parseISO(employee.changed_on), "MMM d, yyyy") : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}

        <TablePagination
          currentPage={currentPage}
          lastPage={lastPage}
          total={found.length}
          noun="employees"
          onPageChange={setPage}
        />
      </div>

      <DeleteModal
        open={isQuestionOpen}
        onOpenChange={setIsQuestionOpen}
        title="Turn off this employee?"
        description={
          <>
            <strong className="font-medium text-foreground">{leaving?.full_name}</strong> can no longer use the employee
            app or clock in. You can turn them on again here.
          </>
        }
        confirmText="Turn off"
        onConfirm={() => {
          if (leaving) save({ employee: leaving, field: "is_active", isOn: false });
          setIsQuestionOpen(false);
        }}
      />
    </div>
  );
}
