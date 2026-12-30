"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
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
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { deleteFeedbackAction, getFeedbacksAction } from "@/app/actions/feedback-actions";
import { formatMoment } from "../leave/leave";

const typeOptions = [
  { value: "", label: "All feedback" },
  { value: "positive", label: "Good" },
  { value: "negative", label: "To improve" },
];

// The CRM decides this
const perPage = 10;

export default function FeedbacksPage() {
  return (
    <PermissionGuard permission="manage_company_feedbacks">
      <FeedbacksContent />
    </PermissionGuard>
  );
}

function FeedbacksContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Company" }, { label: "Feedbacks" }]);

  const queryClient = useQueryClient();
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["feedbacks", type, page],
    queryFn: async () => {
      const res = await getFeedbacksAction({ type, page });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const feedbacks = data?.items ?? [];
  // Deleting the last one of a page leaves that page empty
  if (data && page > data.last_page) setPage(data.last_page);

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteFeedbackAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Feedback deleted");
      setIsDeleteOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["feedbacks"] }),
  });

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Feedbacks"
        description="What employees say about the company in their app, without their names."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
            Refresh
          </Button>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          hasActiveFilters={Boolean(type)}
          onClearFilters={() => { setType(""); setPage(1); }}
        >
          <div className="w-40">
            <SearchableSelect
              options={typeOptions}
              value={type}
              onChange={(value) => { setType(value); setPage(1); }}
              placeholder="All feedback"
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={5} rows={5} />
        ) : feedbacks.length === 0 ? (
          <TableEmpty icon={MessageSquare} title="No feedback found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Feedback</TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>Sent</TableHead>
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feedbacks.map((feedback, index) => {
                const number = (page - 1) * perPage + index + 1;
                return (
                  <TableRow key={feedback.id} className={cn("align-top tabular-nums", isFetching && "opacity-70")}>
                    <TableCell className="text-muted-foreground">{number}</TableCell>
                    <TableCell className="min-w-64 max-w-xl space-y-2 whitespace-pre-wrap wrap-break-word">
                      <p>{feedback.message}</p>
                      {feedback.recommendation && (
                        <p className="text-muted-foreground">
                          <span className="font-medium">Their idea:</span> {feedback.recommendation}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={feedback.type === "positive" ? "success" : "warning"}>
                        {feedback.type === "positive" ? "Good" : "To improve"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatMoment(feedback.created_at)}</TableCell>
                    <TableCell className={stickyActionsClass}>
                      <div className="flex justify-end">
                        <ActionButton
                          actionType="delete"
                          aria-label={`Delete feedback ${number}`}
                          onClick={() => { setSelectedId(feedback.id); setIsDeleteOpen(true); }}
                        />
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
          noun="feedbacks"
          onPageChange={setPage}
        />
      </div>

      <DeleteModal
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete feedback"
        description="This feedback will be gone for good."
        isDeleting={remove.isPending}
        onConfirm={() => selectedId && remove.mutate(selectedId)}
      />
    </div>
  );
}
