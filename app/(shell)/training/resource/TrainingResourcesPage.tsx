"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TablePagination } from "@/components/shared/table-pagination";

import { TrainingFilters, emptyFilters } from "./components/training-filters";
import { TrainingTable } from "./components/training-table";
import { TrainingForm } from "./components/training-form";
import { TrainingViewer } from "./components/training-viewer";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";
import { 
  useTrainingResources, 
  useCreateTrainingResource, 
  useUpdateTrainingResource, 
  useDeleteTrainingResource 
} from "./hooks/use-training";
import { TrainingResource, TrainingPayload } from "./types";
import { getDepartmentsAction } from "@/app/actions/training-actions";

export default function TrainingResourcesPage() {
  return (
    <PermissionGuard permission={["view_training_resources", "manage_training_resources"]}>
      <TrainingResourcesPageContent />
    </PermissionGuard>
  );
}

function TrainingResourcesPageContent() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Training & Development" },
    { label: "Training Resources" },
  ]);

  const canManage = useAuth().hasPermission("manage_training_resources");

  // Filters & Pagination State
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Modals & Selection State
  const [formOpen, setFormOpen] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<TrainingResource | null>(null);

  // Queries
  const { data: paginatedData, isLoading, isFetching, error, refetch } = useTrainingResources({
    ...filters,
    page,
    per_page: perPage,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments-list"],
    queryFn: async () => {
      const res = await getDepartmentsAction();
      if (!res.success) return [];
      return res.data;
    },
  });

  // Mutations
  const createMutation = useCreateTrainingResource();
  const updateMutation = useUpdateTrainingResource();
  const deleteMutation = useDeleteTrainingResource();

  const resources = paginatedData?.data || [];
  const pagination = paginatedData || { current_page: 1, last_page: 1, total: 0 };

  // Handlers
  const handleClearFilters = () => {
    setFilters(emptyFilters);
    setPage(1);
  };

  const handleOpenCreate = () => {
    setSelectedResource(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (resource: TrainingResource) => {
    setSelectedResource(resource);
    setFormOpen(true);
  };

  const handleOpenView = (resource: TrainingResource) => {
    setSelectedResource(resource);
    setViewerOpen(true);
  };

  const handleOpenDelete = (resource: TrainingResource) => {
    setSelectedResource(resource);
    setDeleteOpen(true);
  };

  const handleSaveForm = (values: TrainingPayload) => {
    if (selectedResource) {
      updateMutation.mutate(
        { ulid: selectedResource.ulid, data: values },
        { onSuccess: () => setFormOpen(false) }
      );
    } else {
      createMutation.mutate(values, { onSuccess: () => setFormOpen(false) });
    }
  };

  const handleDeleteConfirm = () => {
    if (!selectedResource) return;
    deleteMutation.mutate(selectedResource.ulid, {
      onSuccess: () => setDeleteOpen(false),
    });
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Training Resources"
        description="Guides, presentations and videos for employees."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
            {canManage && (
              <Button onClick={handleOpenCreate}>
                <Plus />
                Add material
              </Button>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <TrainingFilters
          filters={filters}
          onFilterChange={(change) => {
            setFilters((prev) => ({ ...prev, ...change }));
            setPage(1);
          }}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
          departments={departments}
        />

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : (
          <TrainingTable
            resources={resources}
            isLoading={isLoading}
            isFetching={isFetching}
            canManage={canManage}
            onView={handleOpenView}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        )}

        <TablePagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          total={pagination.total}
          noun="materials"
          onPageChange={setPage}
        />
      </div>

      {/* CREATE / EDIT FORM DIALOG */}
      <TrainingForm
        open={formOpen}
        onOpenChange={setFormOpen}
        editingResource={selectedResource}
        departments={departments}
        onSave={handleSaveForm}
        isSaving={createMutation.isPending || updateMutation.isPending}
      />

      {/* MATERIAL VIEWER DRAWER */}
      <TrainingViewer
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        resource={selectedResource}
      />

      {/* DELETE CONFIRMATION MODAL */}
      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete material"
        description={
          <>
            Are you sure you want to delete{" "}
            <strong className="font-medium text-foreground">{selectedResource?.title}</strong>?{" "}
            It will no longer be accessible to employees.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete material"
      />
    </div>
  );
}
