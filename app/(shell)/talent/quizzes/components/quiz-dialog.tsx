import React from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { FormSelect } from "@/components/form-select";
import { useQuizTypes } from "../hooks/use-quizzes";
import { Quiz, QuizPayload, difficultyOptions } from "../../types/quiz";

const quizSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string(),
  timer_type: z.enum(["overall", "per_question"]),
  duration_minutes: z.string(),
  passing_percentage: z.string().min(1, "Pass mark is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  is_active: z.boolean(),
  quiz_type_id: z.string(),
});

type QuizFormValues = z.infer<typeof quizSchema>;

interface QuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quiz: Quiz | null;
  onSave: (values: QuizPayload) => void;
  isSaving: boolean;
}

export function QuizDialog({ open, onOpenChange, quiz, onSave, isSaving }: QuizDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>{quiz ? "Edit quiz" : "Add quiz"}</DialogTitle>
          <DialogDescription>
            {quiz ? quiz.title : "You can add the questions after you create the quiz."}
          </DialogDescription>
        </DialogHeader>
        <QuizForm
          quiz={quiz}
          onSave={onSave}
          onCancel={() => onOpenChange(false)}
          isSaving={isSaving}
        />
      </DialogContent>
    </Dialog>
  );
}

/** Lives inside the dialog, so it starts from `quiz` each time the dialog opens. */
function QuizForm({
  quiz,
  onSave,
  onCancel,
  isSaving,
}: Pick<QuizDialogProps, "quiz" | "onSave" | "isSaving"> & { onCancel: () => void }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<QuizFormValues>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: quiz?.title ?? "",
      description: quiz?.description ?? "",
      timer_type: quiz?.timer_type ?? "overall",
      // Not rounded: a limit of 90 seconds is 1.5 minutes
      duration_minutes: quiz?.duration ? String(quiz.duration / 60) : "",
      passing_percentage: String(quiz?.passing_percentage ?? 60),
      difficulty: quiz?.difficulty ?? "medium",
      is_active: quiz?.is_active !== false,
      quiz_type_id: quiz?.quiz_type_id ? String(quiz.quiz_type_id) : "",
    },
  });
  const timerType = useWatch({ control, name: "timer_type" });

  const { data: quizTypes = [] } = useQuizTypes();
  const quizTypeOptions = quizTypes
    .filter((type) => type.is_active !== false || type.id === quiz?.quiz_type_id)
    .map((type) => ({ value: String(type.id), label: type.name }));

  const onSubmit = (data: QuizFormValues) => {
    onSave({
      title: data.title,
      description: data.description,
      timer_type: data.timer_type,
      duration: Math.round(Number(data.duration_minutes) * 60) || null,
      passing_percentage: parseInt(data.passing_percentage, 10),
      difficulty: data.difficulty,
      is_active: data.is_active,
      quiz_type_id: data.quiz_type_id === "" ? null : Number(data.quiz_type_id),
    });
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
        <div className="space-y-1.5">
          <Label htmlFor="quiz-title">Title *</Label>
          <Input
            id="quiz-title"
            {...register("title")}
            placeholder="e.g. Frontend basics"
            aria-invalid={!!errors.title}
          />
          {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="quiz-description">Description</Label>
          <Textarea
            id="quiz-description"
            {...register("description")}
            placeholder="What the quiz is about"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Quiz type</Label>
            <Controller
              name="quiz_type_id"
              control={control}
              render={({ field }) => (
                <FormSelect
                  value={field.value}
                  onValueChange={(val) => field.onChange(val ?? "")}
                  placeholder={quiz?.quiz_type?.name}
                  options={[{ value: "", label: "No type" }, ...quizTypeOptions]}
                />
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Difficulty</Label>
            <Controller
              name="difficulty"
              control={control}
              render={({ field }) => (
                <FormSelect
                  value={field.value}
                  onValueChange={field.onChange}
                  options={difficultyOptions}
                />
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Timer</Label>
            <Controller
              name="timer_type"
              control={control}
              render={({ field }) => (
                <FormSelect
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    { value: "overall", label: "Whole quiz" },
                    { value: "per_question", label: "Per question" },
                  ]}
                />
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="quiz-duration">
              {timerType === "overall" ? "Minutes for the quiz" : "Minutes per question"}
            </Label>
            <Input
              id="quiz-duration"
              type="number"
              min="0"
              step="any"
              {...register("duration_minutes")}
              placeholder="No limit"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="quiz-pass-mark">Pass mark (%) *</Label>
            <Input
              id="quiz-pass-mark"
              type="number"
              min="0"
              max="100"
              {...register("passing_percentage")}
              aria-invalid={!!errors.passing_percentage}
            />
            {errors.passing_percentage && (
              <p className="text-xs text-destructive">{errors.passing_percentage.message}</p>
            )}
          </div>
        </div>

        <Controller
          name="is_active"
          control={control}
          render={({ field }) => (
            <label className="flex min-h-9 cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11">
              <Checkbox checked={field.value} onCheckedChange={field.onChange} />
              <span>
                <span className="font-medium">Active</span>
                <span className="block text-xs text-muted-foreground">
                  Can be sent to candidates and employees
                </span>
              </span>
            </label>
          )}
        />
      </div>

      <DialogFooter className="border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="animate-spin" />}
          {quiz ? "Save changes" : "Add quiz"}
        </Button>
      </DialogFooter>
    </form>
  );
}
