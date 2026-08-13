"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCcw, FolderTree, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ActionButton } from "@/components/shared/action-button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { CategoryDialog } from "./components/category-dialog";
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
  getJobCategoriesAction,
  createJobCategoryAction,
  updateJobCategoryAction,
  deleteJobCategoryAction,
} from "@/app/actions/talent-actions";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";

export default function JobCategoriesPage() {
  return (
    <PermissionGuard permission="view_job_categories">
      <JobCategoriesContent />
    </PermissionGuard>
  );
}

function JobCategoriesContent() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("manage_job_categories");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Settings" },
    { label: "Job Categories" },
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
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);

  // Query: Get all categories
  const { 
    data: categories = [], 
    isLoading, 
    isFetching, 
    error, 
    refetch 
  } = useQuery({
    queryKey: ["job-categories"],
    queryFn: async () => {
      const res = await getJobCategoriesAction();
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
  });

  // Local search handler resetting pagination page
  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handlePerPageChange = (val: number) => {
    setPerPage(val);
    setPage(1);
  };

  // Local filtering logic for search
  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categories;
    const lowerSearch = search.toLowerCase();
    return categories.filter((c: any) => 
      c.name.toLowerCase().includes(lowerSearch) || 
      (c.description && c.description.toLowerCase().includes(lowerSearch)) ||
      String(c.id).includes(lowerSearch)
    );
  }, [categories, search]);

  const totalItems = filteredCategories.length;
  const totalPages = Math.ceil(totalItems / perPage);

  // Client-side pagination slicing
  const paginatedCategories = useMemo(() => {
    const startIndex = (page - 1) * perPage;
    return filteredCategories.slice(startIndex, startIndex + perPage);
  }, [filteredCategories, page, perPage]);

  // Mutation: Create Category
  const createMutation = useMutation({
    mutationFn: async (payload: { name: string; description?: string; is_active: boolean }) => {
      const res = await createJobCategoryAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-categories"] });
      toast.success("Job category created successfully!");
      setCreateOpen(false);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create category");
    },
  });

  // Mutation: Edit Category
  const editMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: number | string; payload: { name: string; description?: string; is_active: boolean } }) => {
      const res = await updateJobCategoryAction(id, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-categories"] });
      toast.success("Job category updated successfully!");
      setEditOpen(false);
      setSelectedCategory(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update category");
    },
  });

  // Mutation: Delete Category
  const deleteMutation = useMutation({
    mutationFn: async (id: number | string) => {
      const res = await deleteJobCategoryAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-categories"] });
      toast.success("Job category deleted successfully!");
      setDeleteOpen(false);
      setSelectedCategory(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete category");
    },
  });

  const handleCreateSubmit = (payload: { name: string; description?: string; is_active: boolean }) => {
    createMutation.mutate(payload);
  };

  const handleEditSubmit = (payload: { name: string; description?: string; is_active: boolean }) => {
    if (!selectedCategory) return;
    editMutation.mutate({ id: selectedCategory.ulid || selectedCategory.id, payload });
  };

  const handleDeleteSubmit = () => {
    if (!selectedCategory) return;
    deleteMutation.mutate(selectedCategory.ulid || selectedCategory.id);
  };

  const openEditDialog = (category: any) => {
    setSelectedCategory(category);
    setEditOpen(true);
  };

  const openDeleteDialog = (category: any) => {
    setSelectedCategory(category);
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
        title="Job Categories"
        description="Manage categories for classification of jobs and vacancies."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Category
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
          searchPlaceholder="Search categories by name or description..."
          hasActiveFilters={search !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={handlePerPageChange}
        />

        {/* Content Area */}
        {isLoading && categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span>Loading categories...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-destructive">
            Error: {error.message || "Failed to load categories."}
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground flex flex-col items-center justify-center gap-3">
            <FolderTree className="h-10 w-10 opacity-30" />
            <span>No categories found matching your search.</span>
          </div>
        ) : (
          <div className="relative">
            {/* Running Light for background fetching indication */}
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
                  <TableHead className="w-1/4">Category Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-24">Status</TableHead>
                  <TableHead className="w-28 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCategories.map((category: any, index: number) => {
                  const absoluteIndex = (page - 1) * perPage + index;
                  const isActive = category.is_active !== false;
                  return (
                    <TableRow key={category.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
                      <TableCell className="font-mono text-muted-foreground">{absoluteIndex + 1}</TableCell>
                      <TableCell className="font-medium text-foreground">{category.name}</TableCell>
                      <TableCell className="text-muted-foreground">{category.description || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={isActive ? "success" : "destructive"}>
                          {isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <ActionButton
                            actionType="edit"
                            tooltip="Edit category"
                            onClick={() => openEditDialog(category)}
                          />
                          <ActionButton
                            actionType="delete"
                            tooltip="Delete category"
                            onClick={() => openDeleteDialog(category)}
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
                  <strong className="text-foreground">{totalPages}</strong> ({totalItems} categories total)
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

      {/* CREATE CATEGORY DIALOG */}
      <CategoryDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        category={null}
        onSave={handleCreateSubmit}
        isSaving={createMutation.isPending}
      />

      {/* EDIT CATEGORY DIALOG */}
      <CategoryDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        category={selectedCategory}
        onSave={handleEditSubmit}
        isSaving={editMutation.isPending}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Job Category"
        itemName={selectedCategory?.name}
        description={
          <>
            Are you sure you want to delete Category{" "}
            <strong className="text-foreground">"{selectedCategory?.name}"</strong>? 
            This action cannot be undone and may affect active job postings linked to it.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteSubmit}
        confirmText="Delete Category"
      />
    </div>
  );
}