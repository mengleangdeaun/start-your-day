"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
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

import { QuizTable } from "./components/quiz-table";
import { QuizDialog } from "./components/quiz-dialog";

import { 
  useQuizzes, 
  useCreateQuiz, 
  useUpdateQuiz, 
  useDeleteQuiz 
} from "./hooks/use-quizzes";
import { Quiz, QuizPayload } from "../types/quiz";

export default function QuizzesPage() {
  const router = useRouter();

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Quizzes" },
  ]);

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Modals & Selection State
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  // Queries
  const { data: paginatedData, isLoading, isFetching, refetch } = useQuizzes({
    search,
    page,
    per_page: perPage,
  });

  const quizzes = paginatedData?.data || [];
  const pagination = paginatedData || { current_page: 1, last_page: 1, total: 0 };

  // Mutations
  const createMutation = useCreateQuiz();
  const updateMutation = useUpdateQuiz();
  const deleteMutation = useDeleteQuiz();

  // Handlers
  const handleClearFilters = () => {
    setSearch("");
    setPage(1);
  };

  const handleOpenCreate = () => {
    setSelectedQuiz(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (q: Quiz) => {
    setSelectedQuiz(q);
    setFormOpen(true);
  };

  const handleOpenDelete = (q: Quiz) => {
    setSelectedQuiz(q);
    setDeleteOpen(true);
  };

  const handleConfigure = (q: Quiz) => {
    // Navigate to the dynamic Quiz Builder route
    router.push(`/talent/quizzes/${q.ulid}`);
  };

  const handleSaveForm = (values: QuizPayload) => {
    if (selectedQuiz) {
      updateMutation.mutate(
        { ulid: selectedQuiz.ulid, payload: values },
        { onSuccess: () => setFormOpen(false) }
      );
    } else {
      createMutation.mutate(values, { onSuccess: () => setFormOpen(false) });
    }
  };

  const confirmDelete = () => {
    if (!selectedQuiz) return;
    deleteMutation.mutate(selectedQuiz.ulid, {
      onSuccess: () => setDeleteOpen(false)
    });
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Quizzes"
        description="Manage evaluation testing models for candidate capacity checks."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Add Quiz
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        {/* Table Filters Component */}
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search quizzes by title..."
          hasActiveFilters={search !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        />

        <QuizTable
          quizzes={quizzes}
          isLoading={isLoading}
          isFetching={isFetching}
          onConfigure={handleConfigure}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
        />

        {/* Pagination block */}
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10 mt-4">
            <span className="text-xs text-muted-foreground">
              Showing page <strong className="text-foreground">{pagination.current_page}</strong> of <strong className="text-foreground">{pagination.last_page}</strong> ({pagination.total || 0} quizzes total)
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
                {Array.from({ length: pagination.last_page }).map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      isActive={pagination.current_page === i + 1}
                      onClick={() => setPage(i + 1)}
                      className="cursor-pointer select-none"
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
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

      <QuizDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        quiz={selectedQuiz}
        onSave={handleSaveForm}
        isSaving={createMutation.isPending || updateMutation.isPending}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Quiz Model"
        itemName={selectedQuiz?.title}
        description={
          <>
            Are you sure you want to delete the quiz model <strong className="text-foreground">&quot;{selectedQuiz?.title}&quot;</strong>? 
            This action cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={confirmDelete}
        confirmText="Delete Quiz"
      />
    </div>
  );
}