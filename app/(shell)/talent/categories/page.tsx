"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCcw, FolderTree, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ActionButton } from "@/components/shared/action-button";
import { DeleteModal } from "@/components/shared/delete-modal";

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
  getJobCategoriesAction,
  createJobCategoryAction,
  updateJobCategoryAction,
  deleteJobCategoryAction,
} from "@/app/actions/talent-actions";

export default function JobCategoriesPage() {
  // Set breadcrumbs in topbar
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Job Categories" },
  ]);

  const queryClient = useQueryClient();

  // Modal open states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Form states
  const [search, setSearch] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<{ id: number; name: string } | null>(null);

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

  // Local filtering logic for search
  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categories;
    const lowerSearch = search.toLowerCase();
    return categories.filter((c: any) => 
      c.name.toLowerCase().includes(lowerSearch) || 
      String(c.id).includes(lowerSearch)
    );
  }, [categories, search]);

  // Mutation: Create Category
  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await createJobCategoryAction(name);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-categories"] });
      toast.success("Job category created!");
      setCreateOpen(false);
      setCategoryName("");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create category");
    },
  });

  // Mutation: Edit Category
  const editMutation = useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const res = await updateJobCategoryAction(id, name);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-categories"] });
      toast.success("Job category updated!");
      setEditOpen(false);
      setSelectedCategory(null);
      setCategoryName("");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update category");
    },
  });

  // Mutation: Delete Category
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteJobCategoryAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-categories"] });
      toast.success("Job category deleted!");
      setDeleteOpen(false);
      setSelectedCategory(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete category");
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    createMutation.mutate(categoryName.trim());
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !categoryName.trim()) return;
    editMutation.mutate({ id: selectedCategory.id, name: categoryName.trim() });
  };

  const handleDeleteSubmit = () => {
    if (!selectedCategory) return;
    deleteMutation.mutate(selectedCategory.id);
  };

  const openEditDialog = (category: { id: number; name: string }) => {
    setSelectedCategory(category);
    setCategoryName(category.name);
    setEditOpen(true);
  };

  const openDeleteDialog = (category: { id: number; name: string }) => {
    setSelectedCategory(category);
    setDeleteOpen(true);
  };

  const handleClearFilter = () => {
    setSearch("");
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
        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3 pb-4">
          <div className="flex-1 min-w-[200px] max-w-sm">
            <Input
              placeholder="Search categories by name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {search !== "" && (
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilter}
                className="h-9 px-3 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4 mr-1.5" />
                Clear Filter
              </Button>
            </div>
          )}
        </div>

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
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>Category Name</TableHead>
                  <TableHead className="w-28 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.map((category: any) => (
                  <TableRow key={category.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
                    <TableCell className="font-mono text-muted-foreground">{category.id}</TableCell>
                    <TableCell className="font-medium text-foreground">{category.name}</TableCell>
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
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* CREATE CATEGORY DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Job Category</DialogTitle>
            <DialogDescription>
              Create a new category name for organizing employment openings.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="category-name">Category Name</Label>
              <Input
                id="category-name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g. Sales, Marketing, Software Engineering"
                required
              />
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
                Add Category
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT CATEGORY DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Job Category</DialogTitle>
            <DialogDescription>
              Modify the name of the selected job category.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category-name">Category Name</Label>
              <Input
                id="edit-category-name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                required
              />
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