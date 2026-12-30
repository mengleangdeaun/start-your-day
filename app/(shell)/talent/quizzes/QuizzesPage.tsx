"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TableFilters } from "@/components/shared/table-filters";
import { TablePagination } from "@/components/shared/table-pagination";
import { Alert } from "@/components/ui/alert";

import { QuizTable } from "./components/quiz-table";
import { QuizDialog } from "./components/quiz-dialog";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";
import { 
  useQuizzes, 
  useCreateQuiz, 
  useUpdateQuiz, 
  useDeleteQuiz 
} from "./hooks/use-quizzes";
import { Quiz, QuizPayload } from "../types/quiz";

export default function QuizzesPage() {
  return (
    <PermissionGuard permission={["view_quizzes", "manage_quizzes"]}>
      <QuizzesPageContent />
    </PermissionGuard>
  );
}

function QuizzesPageContent() {
  const router = useRouter();
  const canManage = useAuth().hasPermission("manage_quizzes");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Training & Development" },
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
  const { data: paginatedData, isLoading, isFetching, error, refetch } = useQuizzes({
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
        description="Tests for job candidates and employees."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
            {canManage && (
              <Button onClick={handleOpenCreate}>
                <Plus />
                Add quiz
              </Button>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search quizzes by title..."
          hasActiveFilters={search !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        />

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : (
          <QuizTable
            quizzes={quizzes}
            isLoading={isLoading}
            isFetching={isFetching}
            canManage={canManage}
            onConfigure={handleConfigure}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        )}

        <TablePagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          total={pagination.total}
          noun="quizzes"
          onPageChange={setPage}
        />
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
        title="Delete quiz"
        description={
          <>
            Are you sure you want to delete{" "}
            <strong className="font-medium text-foreground">{selectedQuiz?.title}</strong>? This
            cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={confirmDelete}
        confirmText="Delete quiz"
      />
    </div>
  );
}