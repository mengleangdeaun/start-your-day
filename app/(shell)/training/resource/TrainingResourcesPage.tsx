"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";

import { TrainingFilters } from "./components/training-filters";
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
    <PermissionGuard permission="view_training_resources">
      <TrainingResourcesPageContent />
    </PermissionGuard>
  );
}

function TrainingResourcesPageContent() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Learning" },
    { label: "Training Resources" },
  ]);

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");

  // Modals & Selection State
  const [formOpen, setFormOpen] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<TrainingResource | null>(null);

  // Queries
  const { data: paginatedData, isLoading, isFetching, refetch } = useTrainingResources({
    search,
    status: statusFilter,
    resource_type: typeFilter,
    department_id: departmentFilter,
  });

  // Mocking departments query (replace with actual getDepartments action if available)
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

  // Handlers
  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setTypeFilter("");
    setDepartmentFilter("");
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
      onSuccess: () => {
        setDeleteOpen(false);
        setSelectedResource(null);
      },
    });
  };

  const { hasPermission } = useAuth();
  const canManage = hasPermission("manage_training_resources");

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Training Resources"
        description="Manage and distribute learning materials, guides, and presentations."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            {canManage && (
              <Button onClick={handleOpenCreate}>
                <Plus className="h-4 w-4 mr-2" />
                Add Material
              </Button>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <div className="pb-0">
          <TrainingFilters
            search={search}
            onSearchChange={setSearch}
            status={statusFilter}
            onStatusChange={setStatusFilter}
            resourceType={typeFilter}
            onResourceTypeChange={setTypeFilter}
            departmentId={departmentFilter}
            onDepartmentChange={setDepartmentFilter}
            departments={departments}
            onClearFilters={handleClearFilters}
          />
        </div>

        <TrainingTable
          resources={resources}
          isLoading={isLoading}
          isFetching={isFetching}
          onView={handleOpenView}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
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
        title="Delete Training Material"
        itemName={selectedResource?.title}
        description={
          <>
            Are you sure you want to delete <strong className="text-foreground">"{selectedResource?.title}"</strong>? 
            It will no longer be accessible to employees.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Material"
      />
    </div>
  );
}