"use client";

import React, { useState } from "react";
import { Loader2, X, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormSelect } from "@/components/form-select";
import { useCreateBankQuestion, useUpdateBankQuestion } from "../hooks/use-question-bank";
import {
  BankQuestion,
  BankQuestionPayload,
  Option,
  QuestionType,
  DifficultyLevel,
  difficultyOptions,
  questionTypeOptions,
  withOneCorrect,
} from "../../types/quiz";

interface QuestionBankDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: BankQuestion | null;
}

export function QuestionBankDialog({ open, onOpenChange, question }: QuestionBankDialogProps) {
  const createMutation = useCreateBankQuestion();
  const updateMutation = useUpdateBankQuestion();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleSave = (payload: BankQuestionPayload) => {
    const onSuccess = () => onOpenChange(false);
    if (question) {
      updateMutation.mutate({ ulid: question.ulid, payload }, { onSuccess });
    } else {
      createMutation.mutate(payload, { onSuccess });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !isSaving && onOpenChange(val)}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-2xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>{question ? "Edit question" : "Add question"}</DialogTitle>
          <DialogDescription>
            {question
              ? "Quizzes that already use this question do not change."
              : "The question can be used in any quiz."}
          </DialogDescription>
        </DialogHeader>
        <QuestionForm
          question={question}
          onSave={handleSave}
          onCancel={() => onOpenChange(false)}
          isSaving={isSaving}
        />
      </DialogContent>
    </Dialog>
  );
}

const emptyOptions = (): Option[] => [
  { option_text: "", is_correct: true },
  { option_text: "", is_correct: false },
];

/** Lives inside the dialog, so it starts from `question` each time the dialog opens. */
function QuestionForm({
  question,
  onSave,
  onCancel,
  isSaving,
}: {
  question: BankQuestion | null;
  onSave: (payload: BankQuestionPayload) => void;
  onCancel: () => void;
  isSaving: boolean;
}) {
  const [questionText, setQuestionText] = useState(question?.question_text ?? "");
  const [questionType, setQuestionType] = useState<QuestionType>(
    question?.question_type ?? "single_choice"
  );
  const [category, setCategory] = useState(question?.category ?? "");
  const [tags, setTags] = useState<string[]>(question?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(question?.difficulty ?? "medium");
  const [points, setPoints] = useState(String(question?.points ?? 1));
  const [options, setOptions] = useState<Option[]>(
    question?.options?.length ? question.options : emptyOptions()
  );

  const withTypedTag = () => {
    const tag = tagInput.trim();
    return tag && !tags.includes(tag) ? [...tags, tag] : tags;
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      setTags(withTypedTag());
      setTagInput("");
    }
  };

  const handleTypeChange = (type: QuestionType) => {
    setQuestionType(type);
    if (type === "single_choice") setOptions(withOneCorrect);
  };

  const updateOption = (index: number, patch: Partial<Option>) => {
    setOptions((prev) => prev.map((opt, i) => (i === index ? { ...opt, ...patch } : opt)));
  };

  const handleCorrectChange = (index: number, checked: boolean) => {
    if (questionType === "single_choice") {
      setOptions((prev) => prev.map((opt, i) => ({ ...opt, is_correct: checked && i === index })));
    } else {
      updateOption(index, { is_correct: checked });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!questionText.trim()) {
      toast.error("Question text is required.");
      return;
    }

    if (questionType !== "text") {
      if (options.some((opt) => !opt.option_text.trim())) {
        toast.error("All options must have text.");
        return;
      }
      if (!options.some((opt) => opt.is_correct)) {
        toast.error("Mark at least one option as correct.");
        return;
      }
    }

    onSave({
      question_text: questionText,
      question_type: questionType,
      category: category.trim(),
      tags: withTypedTag(),
      difficulty,
      points: parseInt(points, 10) || 0,
      options:
        questionType === "text"
          ? []
          : options.map(({ id, ulid, option_text, is_correct }) => ({
              id,
              ulid,
              option_text,
              is_correct,
            })),
    });
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
        <div className="space-y-1.5">
          <Label htmlFor="question-text">Question *</Label>
          <Textarea
            id="question-text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Type</Label>
            <FormSelect
              value={questionType}
              onValueChange={(val) => handleTypeChange(val as QuestionType)}
              options={questionTypeOptions}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="question-category">Category</Label>
            <Input
              id="question-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Customer service"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Difficulty</Label>
            <FormSelect
              value={difficulty}
              onValueChange={(val) => setDifficulty(val as DifficultyLevel)}
              options={difficultyOptions}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="question-points">Points *</Label>
            <Input
              id="question-points"
              type="number"
              min="0"
              required
              value={points}
              onChange={(e) => setPoints(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="question-tags">Tags</Label>
          <Input
            id="question-tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Type a tag, then press Enter"
          />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="pr-1">
                  {tag}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((t) => t !== tag))}
                    aria-label={`Remove tag ${tag}`}
                    className="rounded-full p-0.5 hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {questionType !== "text" && (
          <fieldset className="space-y-2">
            <legend className="font-medium">Options *</legend>
            <p className="text-xs text-muted-foreground">
              {questionType === "single_choice"
                ? "Tick the correct option."
                : "Tick every correct option."}
            </p>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <Checkbox
                  checked={opt.is_correct}
                  onCheckedChange={(checked) => handleCorrectChange(idx, checked)}
                  aria-label={`Option ${idx + 1} is correct`}
                  className={questionType === "single_choice" ? "rounded-full" : undefined}
                />
                <Input
                  value={opt.option_text}
                  onChange={(e) => updateOption(idx, { option_text: e.target.value })}
                  placeholder={`Option ${idx + 1}`}
                  aria-label={`Option ${idx + 1}`}
                  className="flex-1"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={options.length <= 2}
                  onClick={() => setOptions(options.filter((_, i) => i !== idx))}
                  aria-label={`Remove option ${idx + 1}`}
                  className="text-muted-foreground"
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOptions([...options, { option_text: "", is_correct: false }])}
            >
              <Plus />
              Add option
            </Button>
          </fieldset>
        )}
      </div>

      <DialogFooter className="border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="animate-spin" />}
          {question ? "Save changes" : "Add question"}
        </Button>
      </DialogFooter>
    </form>
  );
}
