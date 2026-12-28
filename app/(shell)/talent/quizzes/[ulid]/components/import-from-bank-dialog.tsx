"use client";

import React, { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { Database, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { cn } from "@/lib/utils";
import { DifficultyBadge } from "../../../components/difficulty-badge";
import {
  useQuestionBank,
  useQuestionBankMetadata,
} from "../../../question-bank/hooks/use-question-bank";
import {
  BankQuestion,
  Question,
  difficultyOptions,
  questionTypeLabels,
  toFilterOptions,
} from "../../../types/quiz";

interface ImportFromBankDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (questions: Question[]) => void;
}

export function ImportFromBankDialog({ open, onOpenChange, onImport }: ImportFromBankDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90svh] flex-col gap-0 p-0 sm:max-w-3xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>Add from question bank</DialogTitle>
          <DialogDescription>
            The quiz gets its own copy. Later changes in the bank do not affect it.
          </DialogDescription>
        </DialogHeader>
        <BankPicker
          onCancel={() => onOpenChange(false)}
          onImport={(questions) => {
            onImport(questions);
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

const emptyFilters = { search: "", category: "", tag: "", difficulty: "" };

/** Lives inside the dialog, so filters and selection start empty each time the dialog opens. */
function BankPicker({
  onCancel,
  onImport,
}: {
  onCancel: () => void;
  onImport: (questions: Question[]) => void;
}) {
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Record<string, BankQuestion>>({});

  const { data: metadata } = useQuestionBankMetadata();
  const { data, isLoading, isFetching, error } = useQuestionBank(
    { ...filters, page, per_page: 10 },
    { placeholderData: keepPreviousData }
  );

  const questions: BankQuestion[] = data?.data || [];
  const lastPage = data?.last_page || 1;
  const chosen = Object.values(selected);
  const allOnPage = questions.length > 0 && questions.every((q) => selected[q.ulid]);

  const changeFilter = (patch: Partial<typeof emptyFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const select = (items: BankQuestion[], checked: boolean) => {
    setSelected((prev) => {
      const next = { ...prev };
      for (const q of items) {
        if (checked) next[q.ulid] = q;
        else delete next[q.ulid];
      }
      return next;
    });
  };

  const handleImport = () => {
    onImport(
      chosen.map((q) => ({
        question_text: q.question_text,
        question_type: q.question_type,
        points: q.points,
        options: (q.options || []).map(({ option_text, is_correct }) => ({
          option_text,
          is_correct,
        })),
      }))
    );
  };

  return (
    <>
      <div data-base-ui-swipe-ignore className="px-5 pt-5">
        <TableFilters
          search={filters.search}
          onSearchChange={(search) => changeFilter({ search })}
          searchPlaceholder="Search questions..."
          hasActiveFilters={Object.values(filters).some(Boolean)}
          onClearFilters={() => changeFilter(emptyFilters)}
        >
          <div className="w-40">
            <SearchableSelect
              options={toFilterOptions("All categories", metadata?.categories || [])}
              value={filters.category}
              onChange={(category) => changeFilter({ category })}
              searchPlaceholder="Search categories..."
            />
          </div>
          <div className="w-32">
            <SearchableSelect
              options={toFilterOptions("All tags", metadata?.tags || [])}
              value={filters.tag}
              onChange={(tag) => changeFilter({ tag })}
              searchPlaceholder="Search tags..."
            />
          </div>
          <div className="w-36">
            <SearchableSelect
              options={[{ value: "", label: "All difficulties" }, ...difficultyOptions]}
              value={filters.difficulty}
              onChange={(difficulty) => changeFilter({ difficulty })}
              searchPlaceholder="Search..."
            />
          </div>
        </TableFilters>
      </div>

      <div data-base-ui-swipe-ignore className={cn("min-h-0 flex-1 overflow-y-auto px-3 pb-3", isFetching && "opacity-70")}>
        {isLoading ? (
          <Loader2 className="mx-auto my-16 size-6 animate-spin text-muted-foreground" />
        ) : error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : questions.length === 0 ? (
          <TableEmpty
            icon={Database}
            title="No questions found"
            description="No questions match your filters."
          />
        ) : (
          <>
            <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-accent pointer-coarse:min-h-11">
              <Checkbox
                checked={allOnPage}
                onCheckedChange={(checked) => select(questions, checked)}
              />
              <span className="font-medium">Select all on this page</span>
            </label>
            {questions.map((q) => (
              <label
                key={q.ulid}
                className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 hover:bg-accent"
              >
                <Checkbox
                  checked={!!selected[q.ulid]}
                  onCheckedChange={(checked) => select([q], checked)}
                  className="mt-0.5"
                />
                <span className="min-w-0 flex-1">
                  <span className="block wrap-break-word whitespace-pre-line">
                    {q.question_text}
                  </span>
                  <span className="block text-xs text-muted-foreground tabular-nums">
                    {[
                      questionTypeLabels[q.question_type],
                      `${q.points} ${q.points === 1 ? "point" : "points"}`,
                      q.category,
                      ...(q.tags || []),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <DifficultyBadge difficulty={q.difficulty} />
              </label>
            ))}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
        <div className="flex items-center gap-1 text-muted-foreground">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>
          <span className="tabular-nums">
            Page {page} of {lastPage}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={page >= lastPage}
            onClick={() => setPage(page + 1)}
            aria-label="Next page"
          >
            <ChevronRight />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" disabled={chosen.length === 0} onClick={handleImport}>
            Add {chosen.length || ""} {chosen.length === 1 ? "question" : "questions"}
          </Button>
        </div>
      </div>
    </>
  );
}
