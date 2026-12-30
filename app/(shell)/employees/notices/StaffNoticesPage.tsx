"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Download, Loader2, NotebookPen, Plus } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { downloadCsv } from "@/lib/download-csv";
import { cambodiaDay } from "@/lib/today";
import { cn } from "@/lib/utils";
import { FormSelect } from "@/components/form-select";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
import { ChoiceField, useChoices } from "@/components/shared/choice-field";
import { DatePicker } from "@/components/shared/date-picker";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { DeleteModal } from "@/components/shared/delete-modal";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { DialogForm, DialogFormProps, FormDialog, TextField } from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import {
  addNoticeAction,
  deleteNoticeAction,
  exportNoticesAction,
  getNoticesAction,
} from "@/app/actions/notice-actions";

import { NoticeType, StaffNotice, StaffNoticePayload, noticeTypeOptions, noticeTypes } from "./notices";

const toDay = (date?: Date) => (date ? format(date, "yyyy-MM-dd") : "");

export default function StaffNoticesPage() {
  return (
    <PermissionGuard permission={["view_employees", "manage_employees"]}>
      <StaffNoticesContent />
    </PermissionGuard>
  );
}

function StaffNoticesContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Employee Records" }, { label: "Staff Notices" }]);

  const canManage = useAuth().hasPermission("manage_employees");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [type, setType] = useState("");
  const [branchId, setBranchId] = useState("");
  const [dates, setDates] = useState<DateRange>();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selected, setSelected] = useState<StaffNotice | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const filters = {
    search,
    employee_id: employeeId,
    type,
    branch_id: branchId,
    start_date: toDay(dates?.from),
    // The CRM ignores a period without an end
    end_date: toDay(dates?.to ?? dates?.from),
  };
  const { data: branches = [] } = useChoices("branches");
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["staff-notices", filters, page, perPage],
    queryFn: async () => {
      const res = await getNoticesAction({ ...filters, page, per_page: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const notices = data?.items ?? [];
  // Deleting the last notice of a page leaves that page empty
  if (data && page > data.last_page) setPage(data.last_page);

  const add = useMutation({
    mutationFn: async (payload: StaffNoticePayload) => {
      const res = await addNoticeAction(payload);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Notice added");
      setIsFormOpen(false);
      queryClient.invalidateQueries({ queryKey: ["staff-notices"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteNoticeAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Notice deleted");
      setIsDeleteOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["staff-notices"] }),
  });

  const exportCsv = useMutation({
    mutationFn: async () => {
      const res = await exportNoticesAction(filters);
      if (!res.success) throw new Error(res.error);
      downloadCsv(`staff_notices_${cambodiaDay()}.csv`, res.csvText ?? "");
    },
    onSuccess: () => toast.success("Notices exported"),
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Staff Notices"
        description="Good work, problems and progress of employees. The employees don't see them."
        actions={
          <>
            <Button variant="outline" onClick={() => exportCsv.mutate()} disabled={exportCsv.isPending}>
              {exportCsv.isPending ? <Loader2 className="animate-spin" /> : <Download />}
              Export CSV
            </Button>
            {canManage && (
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus />
                Add notice
              </Button>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search by employee name or ID..."
          hasActiveFilters={Boolean(search || employeeId || type || branchId || dates?.from)}
          onClearFilters={() => { setSearch(""); setEmployeeId(""); setType(""); setBranchId(""); setDates(undefined); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <EmployeeFilter value={employeeId} onChange={(value) => { setEmployeeId(value); setPage(1); }} />
          <div className="w-36">
            <SearchableSelect
              options={[{ value: "", label: "All kinds" }, ...noticeTypeOptions]}
              value={type}
              onChange={(value) => { setType(value); setPage(1); }}
              placeholder="All kinds"
            />
          </div>
          <div className="w-44">
            <SearchableSelect
              options={[
                { value: "", label: "All branches" },
                ...branches.map(({ id, name }) => ({ value: String(id), label: name })),
              ]}
              value={branchId}
              onChange={(value) => { setBranchId(value); setPage(1); }}
              placeholder="All branches"
            />
          </div>
          <DateRangePicker
            value={dates}
            onChange={(range) => { setDates(range); setPage(1); }}
            placeholder="All dates"
            className="w-64"
          />
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={canManage ? 6 : 5} rows={5} />
        ) : notices.length === 0 ? (
          <TableEmpty icon={NotebookPen} title="No notices found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>Notice</TableHead>
                <TableHead>Date</TableHead>
                {canManage && (
                  <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {notices.map((notice, index) => (
                <TableRow key={notice.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell className="text-muted-foreground">{(page - 1) * perPage + index + 1}</TableCell>
                  <EmployeeCell employee={notice.employee} />
                  <TableCell>
                    <Badge variant={noticeTypes[notice.type]?.variant ?? "secondary"}>
                      {noticeTypes[notice.type]?.label ?? notice.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="min-w-64 max-w-xl whitespace-pre-wrap wrap-break-word">
                    {notice.comment}
                  </TableCell>
                  <TableCell>
                    <div>{format(parseISO(notice.notice_date), "MMM d, yyyy")}</div>
                    {notice.creator && (
                      <div className="text-xs text-muted-foreground">By {notice.creator}</div>
                    )}
                  </TableCell>
                  {canManage && (
                    <TableCell className={stickyActionsClass}>
                      <div className="flex justify-end">
                        <ActionButton
                          actionType="delete"
                          aria-label={`Delete notice of ${notice.employee?.full_name ?? "unknown employee"}`}
                          onClick={() => { setSelected(notice); setIsDeleteOpen(true); }}
                        />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={page}
          lastPage={data?.last_page ?? 1}
          total={data?.total ?? 0}
          noun="notices"
          onPageChange={setPage}
        />
      </div>

      <FormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        title="Add notice"
        description="The top managers get it in Telegram. The employee is not told."
      >
        <NoticeForm
          onSave={(payload) => add.mutate(payload)}
          submitLabel="Add notice"
          onCancel={() => setIsFormOpen(false)}
          isSaving={add.isPending}
        />
      </FormDialog>

      <DeleteModal
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete notice"
        description={
          <>
            This notice about{" "}
            <strong className="font-medium text-foreground">
              {selected?.employee?.full_name ?? "an unknown employee"}
            </strong>{" "}
            will be gone for good. The Telegram message stays.
          </>
        }
        isDeleting={remove.isPending}
        onConfirm={() => selected && remove.mutate(selected.id)}
      />
    </div>
  );
}

function NoticeForm({ onSave, ...formProps }: DialogFormProps & { onSave: (payload: StaffNoticePayload) => void }) {
  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [type, setType] = useState<NoticeType>("positive");
  const [day, setDay] = useState(cambodiaDay());
  const [comment, setComment] = useState("");

  return (
    <DialogForm
      {...formProps}
      canSubmit={Boolean(employeeId && day && comment.trim())}
      onSubmit={() =>
        employeeId && onSave({ employee_id: employeeId, type, notice_date: day, comment: comment.trim() })
      }
    >
      <ChoiceField
        id="notice-employee"
        label="Employee *"
        kind="employees"
        value={employeeId}
        onChange={setEmployeeId}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="notice-type">Kind *</Label>
          <FormSelect
            id="notice-type"
            value={type}
            onValueChange={(value) => value && setType(value as NoticeType)}
            options={noticeTypeOptions}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="notice-date">Date *</Label>
          <DatePicker id="notice-date" value={day} onChange={setDay} />
        </div>
      </div>
      <TextField id="notice-comment" label="Notice *" value={comment} onChange={setComment} multiline required />
    </DialogForm>
  );
}
