import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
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

const jobPostingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  job_category_id: z.string().min(1, "Please select a category"),
  branch_id: z.string().optional(),
  salary_range: z.string().optional(),
  status: z.string(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  requirements: z.string().optional(),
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
      salary_range: "",
      status: "draft",
      description: "",
      requirements: "",
    },
  });

  // Reset form inputs whenever the editing target changes or dialogue opens
  useEffect(() => {
    if (open) {
      if (editingJob) {
        reset({
          title: editingJob.title || "",
          job_category_id: String(editingJob.job_category_id || ""),
          branch_id: String(editingJob.branch_id || ""),
          salary_range: editingJob.salary_range || "",
          status: editingJob.status || "draft",
          description: editingJob.description || "",
          requirements: editingJob.requirements || "",
        });
      } else {
        reset({
          title: "",
          job_category_id: "",
          branch_id: "",
          salary_range: "",
          status: "draft",
          description: "",
          requirements: "",
        });
      }
    }
  }, [editingJob, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="pb-3 border-b border-border/40">
          <DialogTitle>{editingJob ? "Edit Job Posting" : "Create Job Posting"}</DialogTitle>
          <DialogDescription>
            Provide vacancy particulars. Drafts can be saved and published later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSave)} className="py-2 flex flex-col">
          {/* Scroll Area covering form content */}
          <ScrollArea className="h-[55vh] pr-4">
            <div className="space-y-4 pt-1">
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
                            "w-full bg-input/40 border-border/50 text-left justify-between rounded-2xl h-10 px-3.5",
                            errors.job_category_id && "border-destructive! focus-visible:ring-destructive!"
                          )}
                        >
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border border-border/80 rounded-2xl shadow-lg min-w-[200px] p-1.5 z-50">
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
                        <SelectTrigger className="w-full bg-input/40 border-border/50 text-left justify-between rounded-2xl h-10 px-3.5">
                          <SelectValue placeholder="Global / All Branches" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border border-border/80 rounded-2xl shadow-lg min-w-[200px] p-1.5 z-50">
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

              {/* Grid: Salary and Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="salary_range">Salary Range</Label>
                  <Input
                    id="salary_range"
                    {...register("salary_range")}
                    placeholder="e.g. $1500 - $2500, Negotiable"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="status">Initial Status</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value || ""} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full bg-input/40 border-border/50 text-left justify-between rounded-2xl h-10 px-3.5">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border border-border/80 rounded-2xl shadow-lg min-w-[200px] p-1.5 z-50">
                          <SelectItem value="draft">Draft (Hidden)</SelectItem>
                          <SelectItem value="active">Active (Published)</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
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
                      error={!!errors.description}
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
          <DialogFooter className="pt-4 mt-3 border-t border-border/40 gap-2 shrink-0">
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
