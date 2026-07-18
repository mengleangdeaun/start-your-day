"use client";

import React, { useState, useEffect } from "react";
import { Database, Search, X, Download, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { FormSelect } from "@/components/form-select";
import { useQuestionBank, useQuestionBankMetadata } from "../../../question-bank/hooks/use-question-bank";
import { BankQuestion, Question } from "../../../types/quiz";

interface ImportFromBankDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (questions: Question[]) => void;
}

export function ImportFromBankDialog({ open, onOpenChange, onImport }: ImportFromBankDialogProps) {
  // Filter states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected questions map: ulid -> BankQuestion
  const [selectedQuestions, setSelectedQuestions] = useState<Record<string, BankQuestion>>({});

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, tag, difficulty]);

  // Clear selections when dialog opens/closes
  useEffect(() => {
    if (open) {
      setSelectedQuestions({});
    }
  }, [open]);

  // Metadata for dropdowns
  const { data: metadata } = useQuestionBankMetadata();
  const categories = metadata?.categories || [];
  const tagsList = metadata?.tags || [];

  // Query question bank
  const { data, isLoading } = useQuestionBank({
    search,
    category,
    tag,
    difficulty,
    page: currentPage,
    per_page: itemsPerPage,
  });

  const questions = data?.data || [];
  const totalItems = data?.total || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handleToggleSelect = (q: BankQuestion) => {
    const updated = { ...selectedQuestions };
    if (updated[q.ulid]) {
      delete updated[q.ulid];
    } else {
      updated[q.ulid] = q;
    }
    setSelectedQuestions(updated);
  };

  const handleToggleAllOnPage = () => {
    const allCheckedOnPage = questions.length > 0 && questions.every((q: any) => selectedQuestions[q.ulid]);
    const updated = { ...selectedQuestions };

    if (allCheckedOnPage) {
      questions.forEach((q: any) => delete updated[q.ulid]);
    } else {
      questions.forEach((q: any) => (updated[q.ulid] = q));
    }
    setSelectedQuestions(updated);
  };

  const handleImportSubmit = () => {
    const list = Object.values(selectedQuestions);
    if (list.length === 0) return;

    // Clone bank questions into the Quiz Question format
    const formatted: Question[] = list.map((q) => ({
      question_text: q.question_text,
      question_type: q.question_type,
      points: q.points,
      options: (q.options || []).map((opt) => ({
        option_text: opt.option_text,
        is_correct: opt.is_correct,
      })),
    }));

    onImport(formatted);
    onOpenChange(false);
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case "easy": return <span className="text-green-600 bg-green-500/10 px-2 py-0.5  text-[10px] font-bold uppercase tracking-wider">Easy</span>;
      case "medium": return <span className="text-amber-600 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">Medium</span>;
      case "hard": return <span className="text-destructive bg-destructive/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">Hard</span>;
      default: return diff;
    }
  };

  const selectedCount = Object.keys(selectedQuestions).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl flex flex-col p-0 overflow-hidden h-[85vh]">
        
        {/* Header */}
        <DialogHeader className="px-6 py-5 border-b border-border/50 bg-muted/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Import from Question Bank</DialogTitle>
              <DialogDescription className="mt-1">
                Browse and select cloned questions from the global repository.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Filter Toolbar */}
        <div className="px-6 py-3 bg-muted/20 border-b border-border/50 shrink-0">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 bg-background text-xs"
              />
            </div>

            <FormSelect
              value={category}
              onValueChange={(val) => setCategory(val || "")}
              options={[
                { value: "", label: "All Categories" },
                ...categories.map((c: any) => ({ value: c, label: c })),
              ]}
            />

            <FormSelect
              value={tag}
              onValueChange={(val) => setTag(val || "")}
              options={[
                { value: "", label: "All Tags" },
                ...tagsList.map((t: any) => ({ value: t, label: t })),
              ]}
            />

            <FormSelect
              value={difficulty}
              onValueChange={(val) => setDifficulty(val || "")}
              options={[
                { value: "", label: "All Difficulties" },
                { value: "easy", label: "Easy" },
                { value: "medium", label: "Medium" },
                { value: "hard", label: "Hard" },
              ]}
            />
          </div>
        </div>

        {/* Scrollable Questions List */}
        <div className="flex-1 overflow-hidden bg-background">
          <ScrollArea className="h-full p-6">
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
              </div>
            ) : questions.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground text-sm">
                No questions match your filter criteria.
              </div>
            ) : (
              <div className="space-y-3 pr-3">
                
                {/* Table Header Row */}
                <div className="flex items-center gap-4 px-3 py-2 bg-muted/40 rounded-lg text-muted-foreground font-bold text-[11px] uppercase tracking-wider">
                  <Checkbox
                    checked={questions.length > 0 && questions.every((q: any) => selectedQuestions[q.ulid])}
                    onCheckedChange={handleToggleAllOnPage}
                  />
                  <span className="flex-1">Question / Choices</span>
                  <span className="w-20 text-center">Difficulty</span>
                  <span className="w-16 text-center">Points</span>
                </div>

                {questions.map((q: any) => {
                  const isChecked = !!selectedQuestions[q.ulid];
                  return (
                    <div
                      key={q.ulid}
                      onClick={() => handleToggleSelect(q)}
                      className={`flex items-start gap-4 p-3 border cursor-pointer transition-all ${
                        isChecked
                          ? "border-primary/50 bg-primary/5 dark:bg-primary/10 shadow-xs"
                          : "border-border/60 hover:bg-muted/30"
                      }`}
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => {}}
                        className="mt-0.5 shrink-0"
                      />
                      
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="font-semibold text-xs text-foreground whitespace-pre-wrap leading-relaxed">
                          {q.question_text}
                        </div>
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {q.category && (
                            <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-muted text-muted-foreground border">
                              {q.category}
                            </span>
                          )}
                          {q.tags && q.tags.map((tg: any) => (
                            <span key={tg} className="px-1.5 py-0.5 text-[9px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400">
                              {tg}
                            </span>
                          ))}
                          <span className="text-[10px] text-muted-foreground">
                            {q.question_type === "text" ? "Text Response" : `${q.options?.length || 0} choices`}
                          </span>
                        </div>
                      </div>

                      <div className="w-20 shrink-0 flex justify-center self-center">
                        {getDifficultyBadge(q.difficulty)}
                      </div>

                      <div className="w-16 shrink-0 text-center font-bold text-foreground self-center">
                        {q.points}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Footer */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 bg-background border-t border-border/50">
          
          {/* Pagination Controls */}
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={currentPage === 1 || isLoading}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs text-muted-foreground font-mono font-medium mx-2">
              {totalPages > 0 ? `${currentPage} / ${totalPages}` : "0 / 0"}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={currentPage === totalPages || totalPages === 0 || isLoading}
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Import Action */}
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={selectedCount === 0}
              onClick={handleImportSubmit}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Import Selection ({selectedCount})
            </Button>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}