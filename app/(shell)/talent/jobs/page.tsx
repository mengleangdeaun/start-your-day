"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { JobFilters } from "./job-filters";
import { JobTable } from "./job-table";
import { JobFormDialog, JobFormValues } from "./job-form-dialog";

import {
  getJobPostingsAction,
  createJobPostingAction,
  updateJobPostingAction,
  updateJobPostingStatusAction,
  getJobCategoriesAction,
  getBranchesAction,
} from "@/app/actions/talent-actions";

export default function JobPostingsPage() {
  // Breadcrumbs registration
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Job Postings" },
  ]);

  const queryClient = useQueryClient();

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Dialog Overlay Control States
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<any | null>(null);

  // Queries
  const { data: postingsResult, isLoading: isPostingsLoading } = useQuery({
    queryKey: ["job-postings", search, statusFilter, categoryFilter],
    queryFn: async () => {
      const res = await getJobPostingsAction({
        search,
        status: statusFilter,
        category_id: categoryFilter,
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

  const postings = postingsResult?.data || postingsResult || [];

  // Mutation: Create or Update Job posting
  const saveMutation = useMutation({
    mutationFn: async (values: JobFormValues) => {
      if (editingJob) {
        const res = await updateJobPostingAction(editingJob.id, values);
        if (!res.success) throw new Error(res.error);
        return res.data;
      } else {
        const res = await createJobPostingAction(values);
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
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await updateJobPostingStatusAction(id, status);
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

  const handleOpenCreateDialog = () => {
    setEditingJob(null);
    setDialogOpen(true);
  };

  const handleOpenEditDialog = (job: any) => {
    setEditingJob(job);
    setDialogOpen(true);
  };

  const handleStatusChange = (id: number, status: string) => {
    statusMutation.mutate({ id, status });
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Job Postings"
        description="Create and publish job postings to recruit potential candidates."
        actions={
          <Button onClick={handleOpenCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Create Posting
          </Button>
        }
      />

      {/* Reusable Filters Subcomponent */}
      <div className="table-container p-4" >
      <JobFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        categoryId={categoryFilter}
        onCategoryChange={setCategoryFilter}
        categories={categories}
      />
          <JobTable
            postings={postings}
            isLoading={isPostingsLoading}
            onEdit={handleOpenEditDialog}
            onStatusChange={handleStatusChange}
            isStatusChanging={statusMutation.isPending}
          />
      </div>

      <JobFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingJob={editingJob}
        categories={categories}
        branches={branches}
        onSave={(data) => saveMutation.mutate(data)}
        isSaving={saveMutation.isPending}
      />
    </div>
  );
}
