"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DeleteModal } from "@/components/shared/delete-modal";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import { PaginationPages } from "@/components/shared/pagination-pages";

import { JobTable } from "./job-table";
import { JobFormDialog, JobFormValues } from "./job-form-dialog";

import {
  getJobPostingsAction,
  createJobPostingAction,
  updateJobPostingAction,
  updateJobPostingStatusAction,
  getJobCategoriesAction,
  getBranchesAction,
  getDepartmentsAction,
  deleteJobPostingAction,
} from "@/app/actions/talent-actions";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";

export default function JobPostingsPage() {
  return (
    <PermissionGuard permission="view_job_postings">
      <JobPostingsContent />
    </PermissionGuard>
  );
}

function JobPostingsContent() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("manage_job_postings");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Job Postings" },
  ]);

  const queryClient = useQueryClient();

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Dialog Overlay Control States
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<any | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // Queries
  const { data: postingsResult, isLoading: isPostingsLoading, isFetching: isPostingsFetching, refetch } = useQuery({
    queryKey: ["job-postings", search, statusFilter, categoryFilter, page, perPage],
    queryFn: async () => {
      const res = await getJobPostingsAction({
        search,
        status: statusFilter,
        job_category_id: categoryFilter,
        page,
        per_page: perPage,
      });
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["job-categories"],
    queryFn: async () => {
      const res = await getJobCategoriesAction();
      if (!res.success) return [];
      return res.data || [];
    },
  });

  const { data: branches = [] } = useQuery({
    queryKey: ["branches"],
    queryFn: async () => {
      const res = await getBranchesAction();
      if (!res.success) return [];
      return res.data || [];
    },
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await getDepartmentsAction();
      if (!res.success) return [];
      return res.data || [];
    },
  });

  const postings = postingsResult?.data || [];
  const pagination = postingsResult || { current_page: 1, last_page: 1, total: 0 };

  // Mutation: Create or Update Job posting
  const saveMutation = useMutation({
    mutationFn: async (values: JobFormValues) => {
      const payload = {
        ...values,
        branch_id: values.branch_id || null,
        department_id: values.department_id || null,
        quiz_id: values.quiz_id === "none" || !values.quiz_id ? null : Number(values.quiz_id),
        salary_min: values.salary_min || null,
        salary_max: values.salary_max || null,
        expiry_date: values.expiry_date || null,
      };
      if (editingJob) {
        const res = await updateJobPostingAction(editingJob.ulid, payload as any);
        if (!res.success) throw new Error(res.error);
        return res.data;
      } else {
        const res = await createJobPostingAction(payload as any);
        if (!res.success) throw new Error(res.error);
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-postings"] });
      toast.success(editingJob ? "Job posting updated!" : "Job posting created!");
      setDialogOpen(false);
      setEditingJob(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save job posting");
    },
  });

  // Mutation: Update status of job posting
  const statusMutation = useMutation({
    mutationFn: async ({ ulid, status }: { ulid: string; status: string }) => {
      const res = await updateJobPostingStatusAction(ulid, status);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-postings"] });
      toast.success("Job status updated!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update status");
    },
  });

  // Mutation: Delete job posting
  const deleteMutation = useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteJobPostingAction(ulid);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-postings"] });
      toast.success("Job posting deleted successfully!");
      setDeleteOpen(false);
      setSelectedJob(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete job posting");
    },
  });

  const handleOpenDeleteDialog = (job: any) => {
    setSelectedJob(job);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (selectedJob) {
      deleteMutation.mutate(selectedJob.ulid);
    }
  };

  const handleOpenCreateDialog = () => {
    setEditingJob(null);
    setDialogOpen(true);
  };

  const handleOpenEditDialog = (job: any) => {
    setEditingJob(job);
    setDialogOpen(true);
  };

  const handleStatusChange = (ulid: string, status: string) => {
    statusMutation.mutate({ ulid, status });
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setCategoryFilter("");
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Job Postings"
        description="Create and publish job postings to recruit potential candidates."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isPostingsFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isPostingsFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            {canManage && (
              <Button onClick={handleOpenCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Create Posting
              </Button>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        {/* Table Filters Component */}
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search job postings by title..."
          hasActiveFilters={search !== "" || statusFilter !== "" || categoryFilter !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        >
          {categories.length > 0 && (
            <div className="w-[180px]">
              <SearchableSelect
                options={categories.map((c: any) => ({
                  value: String(c.id),
                  label: c.name,
                }))}
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setPage(1);
                }}
                placeholder="All Categories"
                searchPlaceholder="Search categories..."
              />
            </div>
          )}

          <div className="w-[160px]">
            <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val || ""); setPage(1); }}>
              <SelectTrigger className="h-9 w-full">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TableFilters>

        {/* Listing Grid */}
        <JobTable
          postings={postings}
          isLoading={isPostingsLoading}
          isFetching={isPostingsFetching}
          onEdit={handleOpenEditDialog}
          onDelete={handleOpenDeleteDialog}
          onStatusChange={handleStatusChange}
          isStatusChanging={statusMutation.isPending}
        />

        {/* Unified Pagination block */}
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10 mt-4">
            <span className="text-xs text-muted-foreground">
              Showing page <strong className="text-foreground">{pagination.current_page}</strong> of <strong className="text-foreground">{pagination.last_page}</strong> ({pagination.total || 0} job postings total)
            </span>
            <Pagination className="w-fit mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={pagination.current_page === 1}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
                <PaginationPages
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  onPageChange={setPage}
                />
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                    disabled={pagination.current_page === pagination.last_page}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      <JobFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingJob={editingJob}
        categories={categories}
        branches={branches}
        departments={departments}
        onSave={(data) => saveMutation.mutate(data)}
        isSaving={saveMutation.isPending}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Job Posting"
        itemName={selectedJob?.title}
        description={
          <>
            Are you sure you want to delete Job Posting{" "}
            <strong className="text-foreground">"{selectedJob?.title}"</strong>? 
            This action cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Posting"
      />
    </div>
  );
}