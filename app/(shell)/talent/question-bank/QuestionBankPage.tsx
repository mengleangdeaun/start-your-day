"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw, Upload } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TableFilters } from "@/components/shared/table-filters";
import { TablePagination } from "@/components/shared/table-pagination";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { Alert } from "@/components/ui/alert";

import { QuestionBankTable } from "./components/question-bank-table";
import { BankImportDialog } from "./components/bank-import-dialog";
import { QuestionBankDialog } from "./components/question-bank-dialog";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";
import { 
  useQuestionBank, 
  useQuestionBankMetadata, 
  useDeleteBankQuestion 
} from "./hooks/use-question-bank";
import { BankQuestion, difficultyOptions, toFilterOptions } from "../types/quiz";

export default function QuestionBankPage() {
  return (
    <PermissionGuard permission={["view_question_bank", "manage_question_bank"]}>
      <QuestionBankPageContent />
    </PermissionGuard>
  );
}

function QuestionBankPageContent() {
  const canManage = useAuth().hasPermission("manage_question_bank");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Training & Development" },
    { label: "Question Bank" },
  ]);

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Modals & Selection State
  const [importOpen, setImportOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<BankQuestion | null>(null);

  // Queries
  const { data: paginatedData, isLoading, isFetching, error, refetch } = useQuestionBank({
    search,
    category,
    tag,
    difficulty,
    page,
    per_page: perPage,
  });

  const { data: metadata } = useQuestionBankMetadata();
  const categories = metadata?.categories || [];
  const tagsList = metadata?.tags || [];

  const questions = paginatedData?.data || [];
  const pagination = paginatedData || { current_page: 1, last_page: 1, total: 0 };

  const deleteMutation = useDeleteBankQuestion();

  // Handlers
  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setTag("");
    setDifficulty("");
    setPage(1);
  };

  const handleOpenEdit = (q: BankQuestion) => {
    setSelectedQuestion(q);
    setFormOpen(true);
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
        description="Questions you can reuse in any quiz."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
            {canManage && (
              <>
                <Button variant="outline" onClick={() => setImportOpen(true)}>
                  <Upload />
                  Import from Google Forms
                </Button>
                <Button onClick={() => { setSelectedQuestion(null); setFormOpen(true); }}>
                  <Plus />
                  Add question
                </Button>
              </>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search questions..."
          hasActiveFilters={search !== "" || category !== "" || tag !== "" || difficulty !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        >
          {categories.length > 0 && (
            <div className="w-44">
              <SearchableSelect
                options={toFilterOptions("All categories", categories)}
                value={category}
                onChange={(val) => { setCategory(val); setPage(1); }}
                searchPlaceholder="Search categories..."
              />
            </div>
          )}

          {tagsList.length > 0 && (
            <div className="w-40">
              <SearchableSelect
                options={toFilterOptions("All tags", tagsList)}
                value={tag}
                onChange={(val) => { setTag(val); setPage(1); }}
                searchPlaceholder="Search tags..."
              />
            </div>
          )}

          <div className="w-40">
            <SearchableSelect
              options={[{ value: "", label: "All difficulties" }, ...difficultyOptions]}
              value={difficulty}
              onChange={(val) => { setDifficulty(val); setPage(1); }}
              searchPlaceholder="Search difficulties..."
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : (
          <QuestionBankTable
            questions={questions}
            isLoading={isLoading}
            isFetching={isFetching}
            canManage={canManage}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        )}

        <TablePagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          total={pagination.total}
          noun="questions"
          onPageChange={setPage}
        />
      </div>

      <BankImportDialog open={importOpen} onOpenChange={setImportOpen} />
      <QuestionBankDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        question={selectedQuestion}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete question"
        description={
          <>
            Are you sure you want to delete{" "}
            <strong className="font-medium text-foreground">{selectedQuestion?.question_text}</strong>
            ? Quizzes that already use it keep their own copy.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={confirmDelete}
        confirmText="Delete question"
      />
    </div>
  );
}