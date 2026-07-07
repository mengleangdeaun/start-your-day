import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { FormSelect } from "@/components/form-select";
import { Quiz, QuizPayload } from "../../types/quiz";

const quizSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  timer_type: z.enum(["overall", "per_question"]),
  duration_minutes: z.string().optional(),
  passing_percentage: z.string().min(1, "Passing score is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  is_active: z.boolean(),
});

type QuizFormValues = z.infer<typeof quizSchema>;

interface QuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quiz: Quiz | null;
  onSave: (values: QuizPayload) => void;
  isSaving: boolean;
}

export function QuizDialog({
  open,
  onOpenChange,
  quiz,
  onSave,
  isSaving,
}: QuizDialogProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<QuizFormValues>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: "",
      description: "",
      timer_type: "overall",
      duration_minutes: "",
      passing_percentage: "60",
      difficulty: "medium",
      is_active: true,
    },
  });

  useEffect(() => {
    if (open) {
      if (quiz) {
        reset({
          title: quiz.title || "",
          description: quiz.description || "",
          timer_type: quiz.timer_type || "overall",
          duration_minutes: quiz.duration ? Math.floor(quiz.duration / 60).toString() : "",
          passing_percentage: quiz.passing_percentage?.toString() || "60",
          difficulty: quiz.difficulty || "medium",
          is_active: quiz.is_active !== false,
        });
      } else {
        reset({
          title: "",
          description: "",
          timer_type: "overall",
          duration_minutes: "",
          passing_percentage: "60",
          difficulty: "medium",
          is_active: true,
        });
      }
    }
  }, [quiz, open, reset]);

  const onSubmit = (data: QuizFormValues) => {
    const durationSeconds = data.duration_minutes ? parseInt(data.duration_minutes, 10) * 60 : null;
    
    onSave({
      title: data.title,
      description: data.description || "",
      timer_type: data.timer_type,
      duration: durationSeconds,
      passing_percentage: data.passing_percentage ? parseInt(data.passing_percentage, 10) : null,
      difficulty: data.difficulty,
      is_active: data.is_active,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b border-border/50 shrink-0 bg-muted/10">
          <DialogTitle>{quiz ? "Edit Quiz Model" : "New Quiz Model"}</DialogTitle>
          <DialogDescription className="mt-1">
            Configure evaluation testing models for candidate capacity checks.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
          <ScrollArea className="max-h-[60vh] px-6 py-4">
            <div className="space-y-5 pr-2">
              
              <div className="space-y-1.5">
                <Label htmlFor="title">Quiz Title <span className="text-destructive">*</span></Label>
                <Input
                  id="title"
                  {...register("title")}
                  placeholder="e.g. Frontend React Core Assessment"
                  className={errors.title ? "border-destructive" : ""}
                />
                {errors.title && <span className="text-xs text-destructive">{errors.title.message}</span>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  {...register("description")}
                  placeholder="Provide summary details for candidates taking this assessment..."
                  className="min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Timer Mode</Label>
                  <Controller
                    name="timer_type"
                    control={control}
                    render={({ field }) => (
                      <FormSelect 
                        value={field.value} 
                        onValueChange={field.onChange} 
                        options={[
                          { value: "overall", label: "Overall Quiz" },
                          { value: "per_question", label: "Per Question" }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="duration_minutes">Time Limit (minutes)</Label>
                  <Input
                    id="duration_minutes"
                    type="number"
                    min="1"
                    {...register("duration_minutes")}
                    placeholder="e.g. 15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Difficulty</Label>
                  <Controller
                    name="difficulty"
                    control={control}
                    render={({ field }) => (
                      <FormSelect 
                        value={field.value} 
                        onValueChange={field.onChange} 
                        options={[
                          { value: "easy", label: "Easy" },
                          { value: "medium", label: "Medium" },
                          { value: "hard", label: "Hard" }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="passing_percentage">Passing Score (%) <span className="text-destructive">*</span></Label>
                  <Input
                    id="passing_percentage"
                    type="number"
                    min="1"
                    max="100"
                    {...register("passing_percentage")}
                    placeholder="e.g. 60"
                    className={errors.passing_percentage ? "border-destructive" : ""}
                  />
                  {errors.passing_percentage && <span className="text-xs text-destructive">{errors.passing_percentage.message}</span>}
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-muted/20 border border-border/50 rounded-xl">
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="is_active_check"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Label htmlFor="is_active_check" className="cursor-pointer select-none">
                  Active Status (Available to candidates)
                </Label>
              </div>

            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t border-border/50 shrink-0 gap-2 bg-background">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {quiz ? "Update Quiz" : "Create Quiz"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}