"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";

import { QuizFilters } from "./components/quiz-filters";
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

  // Filters State
  const [search, setSearch] = useState("");

  // Modals & Selection State
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  // Queries
  const { data: paginatedData, isLoading, isFetching, refetch } = useQuizzes({ search });

  const quizzes = paginatedData?.data || [];

  // Mutations
  const createMutation = useCreateQuiz();
  const updateMutation = useUpdateQuiz();
  const deleteMutation = useDeleteQuiz();

  // Handlers
  const handleClearFilters = () => {
    setSearch("");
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
    // Navigate to the dynamic Quiz Builder route (Phase 5)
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
        <div className="pb-4 border-b border-border/50 mb-4">
          <QuizFilters
            search={search}
            onSearchChange={setSearch}
            onClearFilters={handleClearFilters}
          />
        </div>

        <QuizTable
          quizzes={quizzes}
          isLoading={isLoading}
          isFetching={isFetching}
          onConfigure={handleConfigure}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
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