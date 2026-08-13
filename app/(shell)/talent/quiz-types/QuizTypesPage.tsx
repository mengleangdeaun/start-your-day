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
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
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
  getQuizTypesAction,
  createQuizTypeAction,
  updateQuizTypeAction,
  deleteQuizTypeAction,
} from "@/app/actions/quiz-actions";
import { QuizType } from "../types/quiz";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";

export default function QuizTypesPage() {
  return (
    <PermissionGuard permission="view_quizzes">
      <QuizTypesContent />
    </PermissionGuard>
  );
}

function QuizTypesContent() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("manage_quizzes");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Settings" },
    { label: "Quiz Types" },
  ]);

  const queryClient = useQueryClient();

  // Modal open states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Form & Pagination states
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [typeName, setTypeName] = useState("");
  const [typeDescription, setTypeDescription] = useState("");
  const [typeActive, setTypeActive] = useState(true);
  const [selectedType, setSelectedType] = useState<QuizType | null>(null);

  // Query: Get all quiz types
  const { 
    data: quizTypes = [], 
    isLoading, 
    isFetching, 
    error, 
    refetch 
  } = useQuery({
    queryKey: ["quiz-types"],
    queryFn: async () => {
      const res = await getQuizTypesAction({ all: true });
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
  const filteredQuizTypes = useMemo(() => {
    if (!search.trim()) return quizTypes;
    const lowerSearch = search.toLowerCase();
    return quizTypes.filter((t: QuizType) => 
      t.name.toLowerCase().includes(lowerSearch) || 
      (t.description && t.description.toLowerCase().includes(lowerSearch)) ||
      t.ulid.toLowerCase().includes(lowerSearch)
    );
  }, [quizTypes, search]);

  const totalItems = filteredQuizTypes.length;
  const totalPages = Math.ceil(totalItems / perPage);

  // Client-side pagination slicing
  const paginatedQuizTypes = useMemo(() => {
    const startIndex = (page - 1) * perPage;
    return filteredQuizTypes.slice(startIndex, startIndex + perPage);
  }, [filteredQuizTypes, page, perPage]);

  // Mutation: Create Quiz Type
  const createMutation = useMutation({
    mutationFn: async (payload: { name: string; description?: string; is_active: boolean }) => {
      const res = await createQuizTypeAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz-types"] });
      toast.success("Quiz type created successfully!");
      setDialogOpen(false);
      setTypeName("");
      setTypeDescription("");
      setTypeActive(true);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create quiz type");
    },
  });

  // Mutation: Edit Quiz Type
  const editMutation = useMutation({
    mutationFn: async ({ ulid, payload }: { ulid: string; payload: { name: string; description?: string; is_active: boolean } }) => {
      const res = await updateQuizTypeAction(ulid, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz-types"] });
      toast.success("Quiz type updated successfully!");
      setDialogOpen(false);
      setSelectedType(null);
      setTypeName("");
      setTypeDescription("");
      setTypeActive(true);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update quiz type");
    },
  });

  // Mutation: Delete Quiz Type
  const deleteMutation = useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteQuizTypeAction(ulid);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz-types"] });
      toast.success("Quiz type deleted successfully!");
      setDeleteOpen(false);
      setSelectedType(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete quiz type. Make sure it is not linked to any active quizzes.");
    },
  });

  const isPending = createMutation.isPending || editMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeName.trim()) return;
    if (selectedType) {
      editMutation.mutate({
        ulid: selectedType.ulid,
        payload: {
          name: typeName.trim(),
          description: typeDescription.trim() || undefined,
          is_active: typeActive,
        },
      });
    } else {
      createMutation.mutate({
        name: typeName.trim(),
        description: typeDescription.trim() || undefined,
        is_active: typeActive,
      });
    }
  };

  const handleDeleteSubmit = () => {
    if (!selectedType) return;
    deleteMutation.mutate(selectedType.ulid);
  };

  const openCreateDialog = () => {
    setSelectedType(null);
    setTypeName("");
    setTypeDescription("");
    setTypeActive(true);
    setDialogOpen(true);
  };

  const openEditDialog = (type: QuizType) => {
    setSelectedType(type);
    setTypeName(type.name);
    setTypeDescription(type.description || "");
    setTypeActive(type.is_active !== false);
    setDialogOpen(true);
  };

  const openDeleteDialog = (type: QuizType) => {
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
        title="Quiz Types Settings"
        description="Configure taxonomy classifications (e.g. Compliance, Technical, Onboarding) for quizzes."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Quiz Type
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
          searchPlaceholder="Search quiz types by name or details..."
          hasActiveFilters={search !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={handlePerPageChange}
        />

        {/* Content Area */}
        {isLoading && quizTypes.length === 0 ? (
          <TableLoading columns={5} rows={5} />
        ) : error ? (
          <div className="text-center py-12 text-destructive">
            Error: {error.message || "Failed to load quiz types."}
          </div>
        ) : filteredQuizTypes.length === 0 ? (
          <TableEmpty
            icon={FolderTree}
            title="No quiz types found"
            description="No quiz types matching your search criteria."
          />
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
                {paginatedQuizTypes.map((type: QuizType, index: number) => {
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
                            tooltip="Edit Quiz Type"
                            onClick={() => openEditDialog(type)}
                          />
                          <ActionButton
                            actionType="delete"
                            tooltip="Delete Quiz Type"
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
                  <strong className="text-foreground">{totalPages}</strong> ({totalItems} quiz types total)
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

      {/* CREATE / EDIT QUIZ TYPE DIALOG */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setSelectedType(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedType ? "Edit Quiz Type Category" : "Add Quiz Type Category"}
            </DialogTitle>
            <DialogDescription>
              {selectedType
                ? "Modify name or description metadata for the selected quiz type."
                : "Define a new category tag for quizzes (e.g. Compliance Exams, Code Auditing, etc.)."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type-name">
                Type Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="type-name"
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                placeholder="e.g. Compliance, Onboarding"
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
                id="is_active_check"
                checked={typeActive}
                onCheckedChange={(checked) => setTypeActive(!!checked)}
              />
              <Label htmlFor="is_active_check" className="cursor-pointer select-none">
                Active Status (Available for new quizzes)
              </Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {selectedType ? "Save Changes" : "Add Quiz Type"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Quiz Type Category"
        itemName={selectedType?.name}
        description={
          <>
            Are you sure you want to delete Quiz Type Category{" "}
            <strong className="text-foreground">"{selectedType?.name}"</strong>? 
            This action cannot be undone and will fail if any existing quizzes are linked to this type.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteSubmit}
        confirmText="Delete Quiz Type"
      />
    </div>
  );
}
