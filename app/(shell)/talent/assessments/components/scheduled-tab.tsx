"use client";

import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarClock } from "lucide-react";
import { toast } from "sonner";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  stickyActionsClass,
} from "@/components/ui/table";
import { ActionButton } from "@/components/shared/action-button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { cn } from "@/lib/utils";
import {
  cancelScheduledAssessmentAction,
  getScheduledAssessmentsAction,
  getScheduledPeopleAction,
} from "@/app/actions/talent-actions";

import { type ScheduledAssessment, sendsTo } from "../scheduled";
import { DateTime } from "./assessment-table";

const statuses: Record<string, { label: string; variant: "info" | "success" | "secondary" }> = {
  pending: { label: "Waiting", variant: "info" },
  processed: { label: "Sent", variant: "success" },
  cancelled: { label: "Cancelled", variant: "secondary" },
};

/** The assessments that go out later */
export function ScheduledTab({ canAssign, canCancel }: { canAssign: boolean; canCancel: boolean }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // The item stays while its window closes
  const [viewed, setViewed] = useState<ScheduledAssessment | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [cancelled, setCancelled] = useState<ScheduledAssessment | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const filters = { search, status, page, per_page: perPage };
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["scheduled-assessments", filters],
    queryFn: async () => {
      const res = await getScheduledAssessmentsAction(filters);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
  const items = data?.items ?? [];

  const cancel = useMutation({
    mutationFn: async (id: number) => {
      const res = await cancelScheduledAssessmentAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => toast.success("Assessment cancelled"),
    onError: (err) => toast.error(err.message),
    onSettled: () => {
      setCancelOpen(false);
      // Also after a refusal: it may have been sent in the meantime
      return queryClient.invalidateQueries({ queryKey: ["scheduled-assessments"] });
    },
  });

  return (
    <div className="table-container p-4">
      <TableFilters
        search={search}
        onSearchChange={(val) => { setSearch(val); setPage(1); }}
        searchPlaceholder="Search quiz..."
        hasActiveFilters={Boolean(search || status)}
        onClearFilters={() => { setSearch(""); setStatus(""); setPage(1); }}
        perPage={perPage}
        onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
      >
        <div className="w-40">
          <SearchableSelect
            options={[
              { value: "", label: "All statuses" },
              ...Object.entries(statuses).map(([value, { label }]) => ({ value, label })),
            ]}
            value={status}
            onChange={(val) => { setStatus(val); setPage(1); }}
            searchPlaceholder="Search statuses..."
          />
        </div>
      </TableFilters>

      {error ? (
        <Alert variant="destructive">{error.message}</Alert>
      ) : isLoading ? (
        <TableLoading columns={5} rows={5} />
      ) : items.length === 0 ? (
        <TableEmpty
          icon={CalendarClock}
          title="No scheduled assessments"
          description={
            search || status
              ? "Nothing matches your filters."
              : canAssign
                ? 'To plan one, choose "Send later" when you send an assessment.'
                : "You only see the ones for you."
          }
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quiz</TableHead>
              <TableHead>Send to</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => {
              const { name, kind } = sendsTo(item);
              const { label, variant } = statuses[item.status] ?? { label: item.status, variant: "secondary" };
              return (
                <TableRow key={item.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell className="max-w-64">
                    <div className="truncate font-medium" title={item.quiz}>{item.quiz || "—"}</div>
                    <div className="truncate text-xs text-muted-foreground">{item.type}</div>
                  </TableCell>
                  <TableCell className="max-w-56">
                    <div className="truncate" title={name}>{name}</div>
                    {kind && <div className="text-xs text-muted-foreground">{kind}</div>}
                  </TableCell>
                  <TableCell><DateTime value={item.scheduled_at} /></TableCell>
                  <TableCell><Badge variant={variant}>{label}</Badge></TableCell>
                  <TableCell className={stickyActionsClass}>
                    <div className="flex items-center justify-end gap-1">
                      <ActionButton
                        actionType="view"
                        tooltip="View employees"
                        onClick={() => { setViewed(item); setViewOpen(true); }}
                      />
                      {canCancel && item.status === "pending" && (
                        <ActionButton
                          actionType="delete"
                          tooltip="Cancel assessment"
                          onClick={() => { setCancelled(item); setCancelOpen(true); }}
                        />
                      )}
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
        lastPage={data?.last_page ?? 1}
        total={data?.total ?? 0}
        noun="scheduled assessments"
        onPageChange={setPage}
      />

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-lg">
          {viewed && <ScheduledPeople item={viewed} />}
        </DialogContent>
      </Dialog>

      <DeleteModal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel assessment"
        description={
          cancelled && (
            <>
              <strong className="font-medium text-foreground">{cancelled.quiz}</strong> will not be sent to{" "}
              {sendsTo(cancelled).name} on {format(new Date(cancelled.scheduled_at), "MMM d, yyyy")}. This cannot be
              undone.
            </>
          )
        }
        isDeleting={cancel.isPending}
        onConfirm={() => cancelled && cancel.mutate(cancelled.id)}
        confirmText="Cancel assessment"
        closeText="Keep it"
      />
    </div>
  );
}

function ScheduledPeople({ item }: { item: ScheduledAssessment }) {
  const { data: people = [], isLoading, error } = useQuery({
    queryKey: ["scheduled-assessments", "people", item.id],
    queryFn: async () => {
      const res = await getScheduledPeopleAction(item.id);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  return (
    <>
      <DialogHeader className="border-b p-5 pr-12">
        <DialogTitle>{item.quiz || "Scheduled assessment"}</DialogTitle>
        <DialogDescription>
          {statuses[item.status]?.label ?? item.status}, {format(new Date(item.scheduled_at), "MMM d, yyyy, h:mm a")}
        </DialogDescription>
      </DialogHeader>
      <div className="min-h-40 flex-1 overflow-y-auto overscroll-contain px-5">
        {people.length > 0 && item.assign_type !== "individual" && item.status !== "cancelled" && (
          <p className="pt-4 text-muted-foreground">
            {item.status === "pending"
              ? `Everyone who is in this ${item.assign_type} at that time gets it. These people are in it now:`
              : `These people are in the ${item.assign_type} now. It can be different from who got it.`}
          </p>
        )}
        {error ? (
          <Alert variant="destructive" className="my-5">{error.message}</Alert>
        ) : isLoading ? (
          <div className="space-y-3 py-4">
            {[1, 2, 3].map((row) => <Skeleton key={row} className="h-10" />)}
          </div>
        ) : people.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            {item.assign_type === "individual" ? "No employees found." : `Nobody is in this ${item.assign_type} now.`}
          </p>
        ) : (
          <ul className="divide-y">
            {people.map((person) => (
              <li key={person.id} className="flex items-center gap-3 py-2.5">
                <EmployeeAvatar name={person.full_name} src={person.profile_image_url} />
                <div className="min-w-0">
                  <div className="truncate font-medium">{person.full_name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {[person.employee_id, person.department, person.branch].filter(Boolean).join(" · ")}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
