"use client";

import React, { useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TableFilters } from "@/components/shared/table-filters";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import { PaginationPages } from "@/components/shared/pagination-pages";

import { QuestionBankTable } from "./components/question-bank-table";
import { GoogleFormImportDialog } from "./components/google-form-import-dialog";
import { QuestionBankDialog } from "./components/question-bank-dialog";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { 
  useQuestionBank, 
  useQuestionBankMetadata, 
  useDeleteBankQuestion 
} from "./hooks/use-question-bank";
import { BankQuestion } from "../types/quiz";

export default function QuestionBankPage() {
  return (
    <PermissionGuard permission="view_question_bank">
      <QuestionBankPageContent />
    </PermissionGuard>
  );
}

function QuestionBankPageContent() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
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
  const { data: paginatedData, isLoading, isFetching, refetch } = useQuestionBank({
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
        description="Manage a centralized repository of evaluation questions and categories."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
                      <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setImportOpen(true)} 
            className="h-8 font-medium"
          >
            Import from Google Forms
          </Button>
            <Button onClick={() => { setSelectedQuestion(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        {/* Unified Table Filters */}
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
            <div className="w-[160px]">
              <Select value={category} onValueChange={(val) => { setCategory(val || ""); setPage(1); }}>
                <SelectTrigger className="h-9 w-full">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="">All Categories</SelectItem>
                  {categories.map((cat: string) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {tagsList.length > 0 && (
            <div className="w-[160px]">
              <Select value={tag} onValueChange={(val) => { setTag(val || ""); setPage(1); }}>
                <SelectTrigger className="h-9 w-full">
                  <SelectValue placeholder="All Tags" />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="">All Tags</SelectItem>
                  {tagsList.map((t: string) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="w-[150px]">
            <Select value={difficulty} onValueChange={(val) => { setDifficulty(val || ""); setPage(1); }}>
              <SelectTrigger className="h-9 w-full">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="">All Difficulties</SelectItem>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>


        </TableFilters>

        <QuestionBankTable
          questions={questions}
          isLoading={isLoading}
          isFetching={isFetching}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
        />

        {/* Pagination Controls */}
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10 mt-4">
            <span className="text-xs text-muted-foreground">
              Showing page <strong className="text-foreground">{pagination.current_page}</strong> of <strong className="text-foreground">{pagination.last_page}</strong> ({pagination.total || 0} questions total)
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
                <PaginationPages
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  onPageChange={setPage}
                />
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