import React, { useEffect, useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
import { SearchableSelect } from "@/components/shared/searchable-select";

export interface CustomQuestion {
  label: string;
  type: "text" | "paragraph" | "select" | "checkbox";
  required: boolean;
  options?: string[];
}

const jobPostingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  job_category_id: z.string().min(1, "Please select a category"),
  branch_id: z.string().optional(),
  department_id: z.string().optional(),
  employment_type: z.string().min(1, "Please select an employment type"),
  salary_min: z.string().optional(),
  salary_max: z.string().optional(),
  status: z.string(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  quiz_id: z.string().optional(),
  expiry_date: z.string().optional(),
  priority: z.number().optional(),
});

export type JobFormValues = z.infer<typeof jobPostingSchema> & {
  custom_questions?: CustomQuestion[];
};

interface JobFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingJob: any | null;
  categories: any[];
  branches: any[];
  departments?: any[];
  onSave: (values: JobFormValues) => void;
  isSaving: boolean;
}

export function JobFormDialog({
  open,
  onOpenChange,
  editingJob,
  categories,
  branches,
  departments = [],
  onSave,
  isSaving,
}: JobFormDialogProps) {
  const [customQuestions, setCustomQuestions] = useState<CustomQuestion[]>([]);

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
      department_id: "",
      employment_type: "full_time",
      salary_min: "",
      salary_max: "",
      status: "draft",
      description: "",
      requirements: "",
      benefits: "",
      quiz_id: "",
      expiry_date: "",
      priority: 0,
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

  const categoryOptions = useMemo(() => 
    categories.map((c) => ({ value: String(c.id), label: c.name })),
    [categories]
  );

  const branchOptions = useMemo(() => {
    const opts = branches.map((b) => ({ value: String(b.id), label: b.name }));
    return [{ value: "", label: "Global / All Branches" }, ...opts];
  }, [branches]);

  const departmentOptions = useMemo(() => {
    const opts = departments.map((d) => ({ value: String(d.id), label: d.name }));
    return [{ value: "", label: "Select Department" }, ...opts];
  }, [departments]);

  const quizOptions = useMemo(() => {
    const opts = quizzes.map((q: any) => ({
      value: String(q.id),
      label: `${q.title} (${q.questions_count || q.questions?.length || 0} Qs - ${q.difficulty})`,
    }));
    return [{ value: "none", label: "No screening quiz linked" }, ...opts];
  }, [quizzes]);

  const employmentTypeOptions = useMemo(() => [
    { value: "full_time", label: "Full Time" },
    { value: "part_time", label: "Part Time" },
    { value: "contract", label: "Contract" },
    { value: "intern", label: "Internship" },
  ], []);

  const priorityOptions = useMemo(() => [
    { value: "0", label: "Normal" },
    { value: "1", label: "Urgent" },
    { value: "2", label: "High Priority" },
  ], []);

  const statusOptions = useMemo(() => [
    { value: "draft", label: "Draft (Hidden)" },
    { value: "published", label: "Active (Published)" },
    { value: "closed", label: "Closed" },
  ], []);

  // Reset form inputs whenever the editing target changes or dialogue opens
  useEffect(() => {
    if (open) {
      if (editingJob) {
        reset({
          title: editingJob.title || "",
          job_category_id: String(editingJob.job_category_id || ""),
          branch_id: String(editingJob.branch_id || ""),
          department_id: String(editingJob.department_id || ""),
          employment_type: editingJob.employment_type || "full_time",
          salary_min: editingJob.salary_min ? String(editingJob.salary_min) : "",
          salary_max: editingJob.salary_max ? String(editingJob.salary_max) : "",
          status: editingJob.status || "draft",
          description: editingJob.description || "",
          requirements: editingJob.requirements || "",
          benefits: editingJob.benefits || "",
          quiz_id: editingJob.quiz_id ? String(editingJob.quiz_id) : "",
          expiry_date: editingJob.expiry_date ? editingJob.expiry_date.split("T")[0] : "",
          priority: editingJob.priority ?? 0,
        });
        setCustomQuestions(editingJob.custom_questions || []);
      } else {
        reset({
          title: "",
          job_category_id: "",
          branch_id: "",
          department_id: "",
          employment_type: "full_time",
          salary_min: "",
          salary_max: "",
          status: "draft",
          description: "",
          requirements: "",
          benefits: "",
          quiz_id: "",
          expiry_date: "",
          priority: 0,
        });
        setCustomQuestions([]);
      }
    }
  }, [editingJob, open, reset]);

  const handleAddCustomQuestion = () => {
    setCustomQuestions([...customQuestions, { label: "", type: "text", required: true }]);
  };

  const handleRemoveCustomQuestion = (index: number) => {
    setCustomQuestions(customQuestions.filter((_, idx) => idx !== index));
  };

  const handleCustomQuestionChange = (index: number, field: keyof CustomQuestion, value: any) => {
    const updated = [...customQuestions];
    if (field === "options") {
      updated[index] = {
        ...updated[index],
        options: typeof value === "string" ? value.split(",").map((s: string) => s.trim()).filter(Boolean) : value,
      };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setCustomQuestions(updated);
  };

  const handleFormSubmit = (values: JobFormValues) => {
    onSave({
      ...values,
      custom_questions: customQuestions,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-3xl max-w-4xl p-0">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle>{editingJob ? "Edit Job Vacancy" : "New Job Vacancy"}</DialogTitle>
          <DialogDescription>
            Manage open positions and customize application questions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="py-2 flex flex-col">
          {/* Scroll Area covering form content */}
          <ScrollArea className="h-[65vh]">
            <div className="space-y-4 pt-1 p-4">
              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="title">
                    Job Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="e.g. Senior Frontend Developer"
                    aria-invalid={!!errors.title}
                  />
                  {errors.title && <span className="text-[11px] text-destructive">{errors.title.message}</span>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="job_category_id">
                    Category <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    name="job_category_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={categoryOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Select Category"
                        searchPlaceholder="Search categories..."
                        error={!!errors.job_category_id}
                      />
                    )}
                  />
                  {errors.job_category_id && <span className="text-[11px] text-destructive">{errors.job_category_id.message}</span>}
                </div>
              </div>

              {/* Branch, Department, Employment Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="branch_id">Branch</Label>
                  <Controller
                    name="branch_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={branchOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Global / All Branches"
                        searchPlaceholder="Search branches..."
                      />
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="department_id">Department</Label>
                  <Controller
                    name="department_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={departmentOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Select Department"
                        searchPlaceholder="Search departments..."
                      />
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="employment_type">Employment Type</Label>
                  <Controller
                    name="employment_type"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={employmentTypeOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Select Employment Type"
                        searchPlaceholder="Search employment types..."
                        error={!!errors.employment_type}
                        allowClear={false}
                      />
                    )}
                  />
                  {errors.employment_type && <span className="text-[11px] text-destructive">{errors.employment_type.message}</span>}
                </div>
              </div>

              {/* Salary Min, Salary Max, Expiry Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

                <div className="space-y-1">
                  <Label htmlFor="expiry_date">Expiry Date</Label>
                  <Input
                    id="expiry_date"
                    type="date"
                    {...register("expiry_date")}
                  />
                </div>
              </div>

              {/* Screening Quiz, Status, Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="quiz_id">Screening Quiz</Label>
                  <Controller
                    name="quiz_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={quizOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="No screening quiz linked"
                        searchPlaceholder="Search quizzes..."
                      />
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="status">Vacancy Status</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={statusOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Select Status"
                        searchPlaceholder="Search statuses..."
                        allowClear={false}
                      />
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="priority">Priority</Label>
                  <Controller
                    name="priority"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={priorityOptions}
                        value={String(field.value ?? 0)}
                        onChange={(val) => field.onChange(Number(val))}
                        placeholder="Select Priority"
                        searchPlaceholder="Search priorities..."
                        allowClear={false}
                      />
                    )}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description">
                  Job Description <span className="text-destructive">*</span>
                </Label>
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

              {/* Benefits */}
              <div className="space-y-1.5">
                <Label htmlFor="benefits">Benefits & Perks</Label>
                <Controller
                  name="benefits"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value || ""}
                      onChange={field.onChange}
                      placeholder="e.g. Health insurance, flexible working hours, annual bonus..."
                    />
                  )}
                />
              </div>

              {/* Custom Application Questions Builder */}
              <div className="border p-4 bg-muted/10 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-border">
                  <h4 className="text-sm font-semibold text-foreground">Custom Applicant Form Questions</h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddCustomQuestion}
                    className="flex items-center gap-1 text-xs text-primary font-semibold py-0.5 px-3 border-dashed"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Question
                  </Button>
                </div>

                {customQuestions.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">
                    Only standard fields will be asked (Name, Contact, CV, Professional Section).
                  </p>
                ) : (
                  <div className="space-y-4 divide-y divide-border">
                    {customQuestions.map((q, idx) => (
                      <div key={idx} className="flex gap-4 items-start pt-3 first:pt-0">
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Question Text *</Label>
                            <Input
                              type="text"
                              required
                              placeholder="e.g. Do you know React?"
                              value={q.label}
                              onChange={(e) => handleCustomQuestionChange(idx, "label", e.target.value)}
                              className="h-8 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Type</Label>
                            <Select
                              value={q.type}
                              onValueChange={(val: any) => handleCustomQuestionChange(idx, "type", val)}
                            >
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="text">Short Answer</SelectItem>
                                <SelectItem value="paragraph">Paragraph</SelectItem>
                                <SelectItem value="select">Dropdown Select</SelectItem>
                                <SelectItem value="checkbox">Multiple Choice</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex items-center gap-2 pt-5">
                            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                              <Checkbox
                                checked={q.required}
                                onCheckedChange={(checked) => handleCustomQuestionChange(idx, "required", !!checked)}
                              />
                              Required
                            </label>
                          </div>
                          {(q.type === "select" || q.type === "checkbox") && (
                            <div className="sm:col-span-3 space-y-1">
                              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Options (Comma separated) *</Label>
                              <Input
                                type="text"
                                required
                                placeholder="e.g. Yes, No, Maybe"
                                value={q.options?.join(", ") || ""}
                                onChange={(e) => handleCustomQuestionChange(idx, "options", e.target.value)}
                                className="h-8 text-xs"
                              />
                            </div>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveCustomQuestion(idx)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 p-1.5 mt-4 shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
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
