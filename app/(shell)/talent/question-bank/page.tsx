"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";

import { QuestionBankFilters } from "./components/question-bank-filters";
import { QuestionBankTable } from "./components/question-bank-table";
import { GoogleFormImportDialog } from "./components/google-form-import-dialog";
import { QuestionBankDialog } from "./components/question-bank-dialog"; // You can build this standard form next

import { 
  useQuestionBank, 
  useQuestionBankMetadata, 
  useDeleteBankQuestion 
} from "./hooks/use-question-bank"; // Import from the combined hooks file we created
import { BankQuestion } from "../types/quiz";

export default function QuestionBankPage() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Question Bank" },
  ]);

  // Filters State
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [difficulty, setDifficulty] = useState("");

  // Modals & Selection State
  const [importOpen, setImportOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<BankQuestion | null>(null);

  // Queries
  const { data: paginatedData, isLoading, isFetching, refetch } = useQuestionBank({
    search,
    category,
    tag,
    difficulty,
  });

  const { data: metadata } = useQuestionBankMetadata();
  const categories = metadata?.categories || [];
  const tagsList = metadata?.tags || [];

  const questions = paginatedData?.data || [];

  const deleteMutation = useDeleteBankQuestion();

  // Handlers
  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setTag("");
    setDifficulty("");
  };

  const handleOpenEdit = (q: BankQuestion) => {
    setSelectedQuestion(q);
    setFormOpen(true); // You will implement QuestionBankDialog to use this
  };

  const handleOpenDelete = (q: BankQuestion) => {
    setSelectedQuestion(q);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedQuestion) return;
    deleteMutation.mutate(selectedQuestion.ulid, {
      onSuccess: () => setDeleteOpen(false)
    });
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Question Bank"
        description="Manage a centralized repository of evaluation questions and categories."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={() => { setSelectedQuestion(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        <div className="pb-4 border-b border-border/50 mb-4">
          <QuestionBankFilters
            search={search}
            onSearchChange={setSearch}
            category={category}
            onCategoryChange={setCategory}
            tag={tag}
            onTagChange={setTag}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            categories={categories}
            tagsList={tagsList}
            onClearFilters={handleClearFilters}
            onOpenImport={() => setImportOpen(true)}
          />
        </div>

        <QuestionBankTable
          questions={questions}
          isLoading={isLoading}
          isFetching={isFetching}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
        />
      </div>

      <GoogleFormImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
      />
      <QuestionBankDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        question={selectedQuestion}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Question"
        description="Are you sure you want to delete this question from the Question Bank? This will NOT affect active quizzes where this question has already been imported."
        isDeleting={deleteMutation.isPending}
        onConfirm={confirmDelete}
        confirmText="Delete Question"
      />
    </div>
  );
}