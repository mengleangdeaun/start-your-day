"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCcw, FolderTree, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ActionButton } from "@/components/shared/action-button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TableFilters } from "@/components/shared/table-filters";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  getAssessmentTypesAction,
  createAssessmentTypeAction,
  updateAssessmentTypeAction,
  deleteAssessmentTypeAction,
} from "@/app/actions/talent-actions";
import { AssessmentType } from "../types/quiz";

export default function AssessmentTypesPage() {
  // Set breadcrumbs in topbar
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Settings" },
    { label: "Assessment Types" },
  ]);

  const queryClient = useQueryClient();

  // Modal open states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Form & Pagination states
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [typeName, setTypeName] = useState("");
  const [typeDescription, setTypeDescription] = useState("");
  const [typeActive, setTypeActive] = useState(true);
  const [selectedType, setSelectedType] = useState<AssessmentType | null>(null);

  // Query: Get all assessment types
  const { 
    data: assessmentTypes = [], 
    isLoading, 
    isFetching, 
    error, 
    refetch 
  } = useQuery({
    queryKey: ["assessment-types"],
    queryFn: async () => {
      const res = await getAssessmentTypesAction({ all: true });
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
  });

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handlePerPageChange = (val: number) => {
    setPerPage(val);
    setPage(1);
  };

  // Local filtering logic for search
  const filteredAssessmentTypes = useMemo(() => {
    if (!search.trim()) return assessmentTypes;
    const lowerSearch = search.toLowerCase();
    return assessmentTypes.filter((t: AssessmentType) => 
      t.name.toLowerCase().includes(lowerSearch) || 
      (t.description && t.description.toLowerCase().includes(lowerSearch)) ||
      t.ulid.toLowerCase().includes(lowerSearch)
    );
  }, [assessmentTypes, search]);

  const totalItems = filteredAssessmentTypes.length;
  const totalPages = Math.ceil(totalItems / perPage);

  // Client-side pagination slicing
  const paginatedAssessmentTypes = useMemo(() => {
    const startIndex = (page - 1) * perPage;
    return filteredAssessmentTypes.slice(startIndex, startIndex + perPage);
  }, [filteredAssessmentTypes, page, perPage]);

  // Mutation: Create Assessment Type
  const createMutation = useMutation({
    mutationFn: async (payload: { name: string; description?: string; is_active: boolean }) => {
      const res = await createAssessmentTypeAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessment-types"] });
      toast.success("Assessment type created successfully!");
      setCreateOpen(false);
      setTypeName("");
      setTypeDescription("");
      setTypeActive(true);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create assessment type");
    },
  });

  // Mutation: Edit Assessment Type
  const editMutation = useMutation({
    mutationFn: async ({ ulid, payload }: { ulid: string; payload: { name: string; description?: string; is_active: boolean } }) => {
      const res = await updateAssessmentTypeAction(ulid, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessment-types"] });
      toast.success("Assessment type updated successfully!");
      setEditOpen(false);
      setSelectedType(null);
      setTypeName("");
      setTypeDescription("");
      setTypeActive(true);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update assessment type");
    },
  });

  // Mutation: Delete Assessment Type
  const deleteMutation = useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteAssessmentTypeAction(ulid);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessment-types"] });
      toast.success("Assessment type deleted successfully!");
      setDeleteOpen(false);
      setSelectedType(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete assessment type. Make sure it is not linked to any active assessments.");
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeName.trim()) return;
    createMutation.mutate({
      name: typeName.trim(),
      description: typeDescription.trim() || undefined,
      is_active: typeActive,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType || !typeName.trim()) return;
    editMutation.mutate({
      ulid: selectedType.ulid,
      payload: {
        name: typeName.trim(),
        description: typeDescription.trim() || undefined,
        is_active: typeActive,
      },
    });
  };

  const handleDeleteSubmit = () => {
    if (!selectedType) return;
    deleteMutation.mutate(selectedType.ulid);
  };

  const openEditDialog = (type: AssessmentType) => {
    setSelectedType(type);
    setTypeName(type.name);
    setTypeDescription(type.description || "");
    setTypeActive(type.is_active !== false);
    setEditOpen(true);
  };

  const openDeleteDialog = (type: AssessmentType) => {
    setSelectedType(type);
    setDeleteOpen(true);
  };

  const handleClearFilters = () => {
    setSearch("");
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-0">
      {/* Page Header */}
      <PageHeaderComposed
        title="Assessment Types"
        description="Configure categories for employee assessments (e.g. 3-Month Probation Review, Compliancy Check)."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Assessment Type
            </Button>
          </>
        }
      />

      {/* Main Listing Table Container */}
      <div className="table-container p-4">
        {/* Reusable Filters row */}
        <TableFilters
          search={search}
          onSearchChange={handleSearchChange}
          searchPlaceholder="Search assessment types by name or details..."
          hasActiveFilters={search !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={handlePerPageChange}
        />

        {/* Content Area */}
        {isLoading && assessmentTypes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span>Loading assessment types settings...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-destructive">
            Error: {error.message || "Failed to load assessment types."}
          </div>
        ) : filteredAssessmentTypes.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground flex flex-col items-center justify-center gap-3">
            <FolderTree className="h-10 w-10 opacity-30" />
            <span>No assessment types matching your search criteria.</span>
          </div>
        ) : (
          <div className="relative">
            {/* Running Light */}
            {isFetching && !isLoading && (
              <>
                <style>{`
                  @keyframes running-light {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(300%); }
                  }
                `}</style>
                <div className="absolute inset-x-0 -top-[1px] z-50 h-[2px] overflow-hidden bg-primary/10 rounded-t-lg">
                  <div
                    className="h-full w-1/3 bg-primary"
                    style={{ animation: "running-light 1.2s infinite ease-in-out" }}
                  />
                </div>
              </>
            )}

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">#</TableHead>
                  <TableHead className="w-1/4">Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-24">Status</TableHead>
                  <TableHead className="w-28 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAssessmentTypes.map((type: AssessmentType, index: number) => {
                  const absoluteIndex = (page - 1) * perPage + index;
                  const isActive = type.is_active !== false;
                  return (
                    <TableRow key={type.ulid} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
                      <TableCell className="font-mono text-muted-foreground">{absoluteIndex + 1}</TableCell>
                      <TableCell className="font-semibold text-foreground">{type.name}</TableCell>
                      <TableCell className="text-muted-foreground">{type.description || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={isActive ? "success" : "destructive"}>
                          {isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <ActionButton
                            actionType="edit"
                            tooltip="Edit Assessment Type"
                            onClick={() => openEditDialog(type)}
                          />
                          <ActionButton
                            actionType="delete"
                            tooltip="Delete Assessment Type"
                            onClick={() => openDeleteDialog(type)}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border/40 px-4 py-3 shrink-0 bg-muted/5 mt-4">
                <span className="text-xs text-muted-foreground">
                  Showing page <strong className="text-foreground">{page}</strong> of{" "}
                  <strong className="text-foreground">{totalPages}</strong> ({totalItems} assessment types total)
                </span>
                <Pagination className="w-fit mx-0">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="cursor-pointer select-none"
                      />
                    </PaginationItem>
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <PaginationItem key={i}>
                        <PaginationLink
                          isActive={page === i + 1}
                          onClick={() => setPage(i + 1)}
                          className="cursor-pointer select-none"
                        >
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="cursor-pointer select-none"
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE ASSESSMENT TYPE DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Assessment Type Category</DialogTitle>
            <DialogDescription>
              Define a new category tag for assessments (e.g. 3-Month Probation Review, Compliancy Check).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="type-name">Type Name <span className="text-destructive">*</span></Label>
              <Input
                id="type-name"
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                placeholder="e.g. Monthly Review, Annual Audit"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type-description">Description</Label>
              <Textarea
                id="type-description"
                value={typeDescription}
                onChange={(e) => setTypeDescription(e.target.value)}
                placeholder="Brief summary explaining what this classification represents..."
              />
            </div>
            <div className="flex items-center gap-3 p-4 bg-muted/20 border">
              <Checkbox
                id="is_active_create_check"
                checked={typeActive}
                onCheckedChange={(checked) => setTypeActive(!!checked)}
              />
              <Label htmlFor="is_active_create_check" className="cursor-pointer select-none">
                Active Status (Available for new employee assessments)
              </Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Add Assessment Type
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT ASSESSMENT TYPE DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Assessment Type Category</DialogTitle>
            <DialogDescription>
              Modify name or description metadata for the selected assessment type.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-type-name">Type Name <span className="text-destructive">*</span></Label>
              <Input
                id="edit-type-name"
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-type-description">Description</Label>
              <Textarea
                id="edit-type-description"
                value={typeDescription}
                onChange={(e) => setTypeDescription(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3 p-4 bg-muted/20 border">
              <Checkbox
                id="is_active_edit_check"
                checked={typeActive}
                onCheckedChange={(checked) => setTypeActive(!!checked)}
              />
              <Label htmlFor="is_active_edit_check" className="cursor-pointer select-none">
                Active Status (Available for new employee assessments)
              </Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
                disabled={editMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={editMutation.isPending}>
                {editMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Assessment Type Category"
        itemName={selectedType?.name}
        description={
          <>
            Are you sure you want to delete Assessment Type Category{" "}
            <strong className="text-foreground">"{selectedType?.name}"</strong>? 
            This action cannot be undone and will fail if any active employee assessments are linked to this type.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteSubmit}
        confirmText="Delete Assessment Type"
      />
    </div>
  );
}
