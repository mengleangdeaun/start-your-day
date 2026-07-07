"use client";

import React, { useEffect, useState } from "react";
import { ClipboardList, Loader2, X, Plus, Trash2, Check } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FormSelect } from "@/components/form-select";
import { useCreateBankQuestion, useUpdateBankQuestion } from "../hooks/use-question-bank";
import { 
  BankQuestion, 
  BankQuestionPayload, 
  Option, 
  QuestionType, 
  DifficultyLevel 
} from "../../types/quiz";

interface QuestionBankDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: BankQuestion | null;
}

export function QuestionBankDialog({
  open,
  onOpenChange,
  question,
}: QuestionBankDialogProps) {
  const createMutation = useCreateBankQuestion();
  const updateMutation = useUpdateBankQuestion();

  // Form fields state
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState<QuestionType>("single_choice");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [points, setPoints] = useState("1");
  const [options, setOptions] = useState<Option[]>([]);

  const isSaving = createMutation.isPending || updateMutation.isPending;

  // Reset or populate fields when modal opens or question changes
  useEffect(() => {
    if (open) {
      if (question) {
        setQuestionText(question.question_text || "");
        setQuestionType(question.question_type || "single_choice");
        setCategory(question.category || "");
        setTags(question.tags || []);
        setDifficulty(question.difficulty || "medium");
        setPoints(question.points?.toString() || "1");
        setOptions(
          (question.options || []).map((o) => ({
            id: o.id,
            ulid: o.ulid,
            option_text: o.option_text,
            is_correct: o.is_correct,
          }))
        );
      } else {
        setQuestionText("");
        setQuestionType("single_choice");
        setCategory("");
        setTags([]);
        setDifficulty("medium");
        setPoints("1");
        setOptions([
          { option_text: "", is_correct: true },
          { option_text: "", is_correct: false },
        ]);
      }
      setTagInput("");
    }
  }, [question, open]);

  // Handle adding a tag on Enter or comma
  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const value = tagInput.trim().replace(/,$/, "");
      if (value && !tags.includes(value)) {
        setTags([...tags, value]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Option manipulation
  const handleAddOption = () => {
    setOptions([...options, { option_text: "", is_correct: false }]);
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionTextChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index].option_text = val;
    setOptions(updated);
  };

  const handleOptionCorrectChange = (index: number, checked: boolean) => {
    const updated = [...options];
    if (questionType === "single_choice") {
      // In single choice, selecting one unchecks all others
      updated.forEach((opt, i) => {
        opt.is_correct = i === index ? checked : false;
      });
    } else {
      updated[index].is_correct = checked;
    }
    setOptions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!questionText.trim()) {
      toast.error("Question text is required.");
      return;
    }

    const pts = parseInt(points, 10);
    if (isNaN(pts) || pts < 0) {
      toast.error("Points must be a valid non-negative integer.");
      return;
    }

    // Validate choices if not text type
    if (questionType !== "text") {
      if (options.length < 2) {
        toast.error("At least two options are required.");
        return;
      }
      if (options.some((opt) => !opt.option_text.trim())) {
        toast.error("All options must have text.");
        return;
      }
      if (!options.some((opt) => opt.is_correct)) {
        toast.error("At least one option must be marked as correct.");
        return;
      }
    }

    const payload: BankQuestionPayload = {
      question_text: questionText,
      question_type: questionType,
      category: category.trim() || "",
      tags,
      difficulty,
      points: pts,
      options:
        questionType === "text"
          ? []
          : options.map((opt) => ({
              id: opt.id,
              ulid: opt.ulid,
              option_text: opt.option_text,
              is_correct: opt.is_correct,
            })),
    };

    if (question) {
      updateMutation.mutate(
        { ulid: question.ulid, payload },
        {
          onSuccess: () => onOpenChange(false),
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => onOpenChange(false),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !isSaving && onOpenChange(val)}>
      <DialogContent className="sm:max-w-2xl flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b border-border/50 bg-muted/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>
                {question ? "Edit Question" : "New Bank Question"}
              </DialogTitle>
              <DialogDescription className="mt-1">
                Configure central assessment questions for recruitment evaluations.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <ScrollArea className="max-h-[65vh] px-6 py-4">
            <div className="space-y-5 pr-2">
              
              {/* Question Text */}
              <div className="space-y-1.5">
                <Label htmlFor="question_text">
                  Question Text <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="question_text"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="e.g. What is the average time complexity of search in a binary search tree?"
                  required
                  rows={3}
                  className="text-sm leading-relaxed"
                />
              </div>

              {/* Type & Category Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Question Type</Label>
                  <FormSelect
                    value={questionType}
                    onValueChange={(val) => setQuestionType(val as QuestionType)}
                    options={[
                      { value: "single_choice", label: "Single Choice" },
                      { value: "multiple_choice", label: "Multiple Choice" },
                      { value: "text", label: "Text Answer" },
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Algorithms, React"
                  />
                </div>
              </div>

              {/* Difficulty & Points Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Difficulty</Label>
                  <FormSelect
                    value={difficulty}
                    onValueChange={(val) => setDifficulty(val as DifficultyLevel)}
                    options={[
                      { value: "easy", label: "Easy" },
                      { value: "medium", label: "Medium" },
                      { value: "hard", label: "Hard" },
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="points">
                    Points <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="points"
                    type="number"
                    min="0"
                    required
                    value={points}
                    onChange={(e) => setPoints(e.target.value)}
                    placeholder="e.g. 1"
                  />
                </div>
              </div>

              {/* Tags Builder */}
              <div className="space-y-1.5">
                <Label htmlFor="tags-input">Tags</Label>
                <div className="flex flex-col gap-2">
                  <Input
                    id="tags-input"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="Type tag and press Enter or comma to add"
                  />
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 p-2.5 bg-muted/20 border border-border/50">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="hover:text-blue-800 dark:hover:text-blue-200 transition-colors ml-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Options Section */}
              {questionType !== "text" && (
                <div className="space-y-3 pt-3 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Options / Choices
                    </Label>
                    <Button
                      type="button"
                      onClick={handleAddOption}
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1 text-xs text-primary border-primary/20 hover:border-primary"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Option
                    </Button>
                  </div>

                  <div className="space-y-2.5">
                    {options.map((opt, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3"
                      >
                        {/* Correct Checkmark Toggler */}
                        <button
                          type="button"
                          onClick={() => handleOptionCorrectChange(idx, !opt.is_correct)}
                          className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all shrink-0 ${
                            opt.is_correct
                              ? "bg-green-500 border-green-500 text-white shadow-xs shadow-green-500/30"
                              : "border-input bg-background hover:bg-muted"
                          }`}
                          title={opt.is_correct ? "Correct Answer" : "Mark as Correct"}
                        >
                          {opt.is_correct && <Check className="h-3.5 w-3.5 stroke-3" />}
                        </button>

                        {/* Text Input */}
                        <Input
                          value={opt.option_text}
                          onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                          placeholder={`Option ${idx + 1}`}
                          className="flex-1 bg-background text-sm"
                          required
                        />

                        {/* Delete Button */}
                        <Button
                          type="button"
                          disabled={options.length <= 2}
                          onClick={() => handleRemoveOption(idx)}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t border-border shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {question ? "Update Question" : "Create Question"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}