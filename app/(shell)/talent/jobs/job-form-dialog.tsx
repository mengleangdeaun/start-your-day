import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomQuillEditor as RichTextEditor } from "@/components/ui/rich-text-editor";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { getQuizzesAction } from "@/app/actions/quiz-actions";

const jobPostingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  job_category_id: z.string().min(1, "Please select a category"),
  branch_id: z.string().optional(),
  employment_type: z.string().min(1, "Please select an employment type"),
  salary_min: z.string().optional(),
  salary_max: z.string().optional(),
  status: z.string(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  requirements: z.string().optional(),
  quiz_id: z.string().optional(),
});

export type JobFormValues = z.infer<typeof jobPostingSchema>;

interface JobFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingJob: any | null;
  categories: any[];
  branches: any[];
  onSave: (values: JobFormValues) => void;
  isSaving: boolean;
}

export function JobFormDialog({
  open,
  onOpenChange,
  editingJob,
  categories,
  branches,
  onSave,
  isSaving,
}: JobFormDialogProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobPostingSchema),
    defaultValues: {
      title: "",
      job_category_id: "",
      branch_id: "",
      employment_type: "full_time",
      salary_min: "",
      salary_max: "",
      status: "draft",
      description: "",
      requirements: "",
      quiz_id: "",
    },
  });

  const { data: quizzes = [] } = useQuery({
    queryKey: ["quizzes-all"],
    queryFn: async () => {
      const res = await getQuizzesAction({ per_page: 200 } as any);
      if (!res.success) return [];
      const d = res.data?.data || res.data || [];
      return Array.isArray(d) ? d : [];
    },
    enabled: open,
  });

  // Reset form inputs whenever the editing target changes or dialogue opens
  useEffect(() => {
    if (open) {
      if (editingJob) {
        reset({
          title: editingJob.title || "",
          job_category_id: String(editingJob.job_category_id || ""),
          branch_id: String(editingJob.branch_id || ""),
          employment_type: editingJob.employment_type || "full_time",
          salary_min: editingJob.salary_min ? String(editingJob.salary_min) : "",
          salary_max: editingJob.salary_max ? String(editingJob.salary_max) : "",
          status: editingJob.status || "draft",
          description: editingJob.description || "",
          requirements: editingJob.requirements || "",
          quiz_id: editingJob.quiz_id ? String(editingJob.quiz_id) : "",
        });
      } else {
        reset({
          title: "",
          job_category_id: "",
          branch_id: "",
          employment_type: "full_time",
          salary_min: "",
          salary_max: "",
          status: "draft",
          description: "",
          requirements: "",
          quiz_id: "",
        });
      }
    }
  }, [editingJob, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-3xl p-0">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle>{editingJob ? "Edit Job Posting" : "Create Job Posting"}</DialogTitle>
          <DialogDescription>
            Provide vacancy particulars. Drafts can be saved and published later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSave)} className="py-2 flex flex-col">
          {/* Scroll Area covering form content */}
          <ScrollArea className="h-[55vh]">
            <div className="space-y-4 pt-1 p-4">
              {/* Title */}
              <div className="space-y-1">
                <Label htmlFor="title">Job Title</Label>
                <Input
                  id="title"
                  {...register("title")}
                  placeholder="e.g. Senior Frontend Developer"
                  aria-invalid={!!errors.title}
                />
                {errors.title && <span className="text-[11px] text-destructive">{errors.title.message}</span>}
              </div>

              {/* Grid: Category and Branch */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="job_category_id">Category</Label>
                  <Controller
                    name="job_category_id"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value || ""} onOpenChange={() => {}} onValueChange={field.onChange}>
                        <SelectTrigger
                          className={cn(
                            "w-full",
                            errors.job_category_id && "border-destructive! focus-visible:ring-destructive!"
                          )}
                        >
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.job_category_id && <span className="text-[11px] text-destructive">{errors.job_category_id.message}</span>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="branch_id">Branch</Label>
                  <Controller
                    name="branch_id"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value || ""} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Global / All Branches" />
                        </SelectTrigger>
                        <SelectContent >
                          {branches.map((b) => (
                            <SelectItem key={b.id} value={String(b.id)}>
                              {b.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              {/* Grid: Employment Type and Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="employment_type">Employment Type</Label>
                  <Controller
                    name="employment_type"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value || ""} onValueChange={field.onChange}>
                        <SelectTrigger
                          className={cn(
                            "w-full",
                            errors.employment_type && "border-destructive! focus-visible:ring-destructive!"
                          )}
                        >
                          <SelectValue placeholder="Select Employment Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full_time">Full Time</SelectItem>
                          <SelectItem value="part_time">Part Time</SelectItem>
                          <SelectItem value="contract">Contract</SelectItem>
                          <SelectItem value="intern">Internship</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.employment_type && <span className="text-[11px] text-destructive">{errors.employment_type.message}</span>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="status">Initial Status</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value || ""} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft (Hidden)</SelectItem>
                          <SelectItem value="published">Active (Published)</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              {/* Screening Quiz */}
              <div className="space-y-1">
                <Label htmlFor="quiz_id">Screening Quiz</Label>
                <Controller
                  name="quiz_id"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value || ""} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="No screening quiz linked" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No screening quiz linked</SelectItem>
                        {quizzes.map((q: any) => (
                          <SelectItem key={q.id} value={String(q.id)}>
                            {q.title} ({q.questions_count || q.questions?.length || 0} Qs - {q.difficulty})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Grid: Salary Min and Salary Max */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="salary_min">Minimum Salary ($)</Label>
                  <Input
                    id="salary_min"
                    type="number"
                    {...register("salary_min")}
                    placeholder="e.g. 1000"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="salary_max">Maximum Salary ($)</Label>
                  <Input
                    id="salary_max"
                    type="number"
                    {...register("salary_max")}
                    placeholder="e.g. 2000"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description">Job Description</Label>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Details about responsibilities, company mission, and vacancy specifications..."
                      error={errors.description?.message}
                    />
                  )}
                />
                {errors.description && <span className="text-[11px] text-destructive">{errors.description.message}</span>}
              </div>

              {/* Requirements */}
              <div className="space-y-1.5">
                <Label htmlFor="requirements">Requirements & Qualifications</Label>
                <Controller
                  name="requirements"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value || ""}
                      onChange={field.onChange}
                      placeholder="e.g. 3+ years React experience, Bachelor Degree, English proficiency..."
                    />
                  )}
                />
              </div>
            </div>
          </ScrollArea>

          {/* Fixed Bottom Footer */}
          <DialogFooter className="p-4 mt-3 border-t border-border gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingJob ? "Save Changes" : "Create Posting"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
