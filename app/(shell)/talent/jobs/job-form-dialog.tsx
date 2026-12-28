import React, { useEffect, useState, useMemo } from "react";
import { useForm, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Plus } from "lucide-react";
import { flushSync } from "react-dom";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { getQuizzesAction } from "@/app/actions/quiz-actions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormSelect } from "@/components/form-select";
import { ActionButton } from "@/components/shared/action-button";
import { DatePicker } from "@/components/shared/date-picker";
import { SearchableSelect } from "@/components/shared/searchable-select";

export interface CustomQuestion {
  label: string;
  type: "text" | "paragraph" | "select" | "checkbox";
  required: boolean;
  options?: string[];
}

const questionTypeOptions = [
  { value: "text", label: "Short answer" },
  { value: "paragraph", label: "Paragraph" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Multiple choice" },
];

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

type FormTab = "details" | "description" | "questions";

/** The description is the only checked field outside the details tab. */
const hasDetailsError = (errors: FieldErrors<JobFormValues>) =>
  Object.keys(errors).some((name) => name !== "description");

function ErrorDot() {
  return (
    <span className="size-1.5 rounded-full bg-destructive">
      <span className="sr-only">Needs attention</span>
    </span>
  );
}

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
  const [tab, setTab] = useState<FormTab>("details");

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
      setTab("details");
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
          // The CRM sends midnight in Cambodia as UTC, which is written as the day before
          expiry_date: editingJob.expiry_date
            ? new Date(editingJob.expiry_date).toLocaleDateString("en-CA", { timeZone: "Asia/Phnom_Penh" })
            : "",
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
    updated[index] = { ...updated[index], [field]: value };
    setCustomQuestions(updated);
  };

  const handleFormSubmit = (values: JobFormValues) => {
    onSave({
      ...values,
      // Tidied here and not while typing, which would swallow every comma and space
      custom_questions: customQuestions.map((q) => ({
        ...q,
        options: q.options?.map((option) => option.trim()).filter(Boolean),
      })),
    });
  };

  /** The browser won't save an incomplete field, but can't point at it while its tab is hidden. */
  const showInvalidField = (e: React.FormEvent<HTMLFormElement>) => {
    const panel = (e.target as HTMLElement).closest<HTMLElement>("[data-tab]");
    if (panel) flushSync(() => setTab(panel.dataset.tab as FormTab));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* One height for all tabs, so the tabs don't move when you switch */}
      <DialogContent className="flex h-[min(90svh,44rem)] flex-col gap-0 p-0 sm:max-w-4xl">
        <DialogHeader className="p-5 pr-12 pb-3">
          <DialogTitle>{editingJob ? "Edit Job Vacancy" : "New Job Vacancy"}</DialogTitle>
          <DialogDescription>
            Manage open positions and customize application questions.
          </DialogDescription>
        </DialogHeader>

        <form
          data-base-ui-swipe-ignore
          onSubmit={handleSubmit(handleFormSubmit, (invalid) =>
            setTab(hasDetailsError(invalid) ? "details" : "description")
          )}
          onInvalidCapture={showInvalidField}
          className="flex min-h-0 flex-1 flex-col"
        >
          <Tabs value={tab} onValueChange={setTab} className="min-h-0 flex-1 gap-0">
            <div className="border-b px-5">
              <TabsList variant="line" aria-label="Parts of the form">
                <TabsTrigger value="details">
                  Details {hasDetailsError(errors) && <ErrorDot />}
                </TabsTrigger>
                <TabsTrigger value="description">
                  Description {errors.description && <ErrorDot />}
                </TabsTrigger>
                <TabsTrigger value="questions">
                  Questions{customQuestions.length > 0 && ` (${customQuestions.length})`}
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent
              value="details"
              data-tab="details"
              keepMounted
              className="min-h-0 space-y-5 overflow-y-auto p-5"
            >
              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title">
                    Job Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="e.g. Senior Frontend Developer"
                    aria-invalid={!!errors.title}
                  />
                  {errors.title && <span className="text-xs text-destructive">{errors.title.message}</span>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="job_category_id">
                    Category <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    name="job_category_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        id="job_category_id"
                        options={categoryOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Select Category"
                        searchPlaceholder="Search categories..."
                        error={!!errors.job_category_id}
                      />
                    )}
                  />
                  {errors.job_category_id && <span className="text-xs text-destructive">{errors.job_category_id.message}</span>}
                </div>
              </div>

              {/* Branch, Department, Employment Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="branch_id">Branch</Label>
                  <Controller
                    name="branch_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        id="branch_id"
                        options={branchOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Global / All Branches"
                        searchPlaceholder="Search branches..."
                      />
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="department_id">Department</Label>
                  <Controller
                    name="department_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        id="department_id"
                        options={departmentOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Select Department"
                        searchPlaceholder="Search departments..."
                      />
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="employment_type">Employment Type</Label>
                  <Controller
                    name="employment_type"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        id="employment_type"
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
                  {errors.employment_type && <span className="text-xs text-destructive">{errors.employment_type.message}</span>}
                </div>
              </div>

              {/* Salary Min, Salary Max, Expiry Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="salary_min">Minimum Salary ($)</Label>
                  <Input
                    id="salary_min"
                    type="number"
                    {...register("salary_min")}
                    placeholder="e.g. 1000"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="salary_max">Maximum Salary ($)</Label>
                  <Input
                    id="salary_max"
                    type="number"
                    {...register("salary_max")}
                    placeholder="e.g. 2000"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="expiry_date">Expiry Date</Label>
                  <Controller
                    name="expiry_date"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        id="expiry_date"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="No expiry date"
                        allowClear
                      />
                    )}
                  />
                </div>
              </div>

              {/* Screening Quiz, Status, Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="quiz_id">Screening Quiz</Label>
                  <Controller
                    name="quiz_id"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        id="quiz_id"
                        options={quizOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="No screening quiz linked"
                        searchPlaceholder="Search quizzes..."
                      />
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="status">Vacancy Status</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        id="status"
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

                <div className="space-y-1.5">
                  <Label htmlFor="priority">Priority</Label>
                  <Controller
                    name="priority"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        id="priority"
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
            </TabsContent>

            <TabsContent
              value="description"
              data-tab="description"
              keepMounted
              className="min-h-0 space-y-5 overflow-y-auto p-5"
            >
              {/* Description */}
              <div className="space-y-1.5">
                <Label id="description-label">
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
                      aria-labelledby="description-label"
                      aria-invalid={!!errors.description}
                    />
                  )}
                />
                {errors.description && <span className="text-xs text-destructive">{errors.description.message}</span>}
              </div>

              {/* Requirements */}
              <div className="space-y-1.5">
                <Label id="requirements-label">Requirements & Qualifications</Label>
                <Controller
                  name="requirements"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value || ""}
                      onChange={field.onChange}
                      aria-labelledby="requirements-label"
                      placeholder="e.g. 3+ years React experience, Bachelor Degree, English proficiency..."
                    />
                  )}
                />
              </div>

              {/* Benefits */}
              <div className="space-y-1.5">
                <Label id="benefits-label">Benefits & Perks</Label>
                <Controller
                  name="benefits"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value || ""}
                      onChange={field.onChange}
                      aria-labelledby="benefits-label"
                      placeholder="e.g. Health insurance, flexible working hours, annual bonus..."
                    />
                  )}
                />
              </div>
            </TabsContent>

            <TabsContent
              value="questions"
              data-tab="questions"
              keepMounted
              className="min-h-0 space-y-5 overflow-y-auto p-5"
            >
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">Extra application questions</h3>
                  <Button type="button" variant="secondary" size="sm" onClick={handleAddCustomQuestion}>
                    <Plus /> Add question
                  </Button>
                </div>

                {customQuestions.length === 0 ? (
                  <p className="text-muted-foreground">
                    Only standard fields will be asked (Name, Contact, CV, Professional Section).
                  </p>
                ) : (
                  customQuestions.map((q, idx) => (
                    <div key={idx} className="flex items-start gap-2 rounded-lg bg-muted p-4">
                      <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-[2fr_1fr_auto]">
                        <div className="space-y-1.5">
                          <Label htmlFor={`question-${idx}`}>Question *</Label>
                          <Input
                            id={`question-${idx}`}
                            required
                            placeholder="e.g. Do you know React?"
                            value={q.label}
                            onChange={(e) => handleCustomQuestionChange(idx, "label", e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Type</Label>
                          <FormSelect
                            value={q.type}
                            onValueChange={(val) => handleCustomQuestionChange(idx, "type", val)}
                            options={questionTypeOptions}
                          />
                        </div>
                        <label className="flex h-9 cursor-pointer items-center gap-2 font-medium sm:mt-7">
                          <Checkbox
                            checked={q.required}
                            onCheckedChange={(checked) => handleCustomQuestionChange(idx, "required", !!checked)}
                          />
                          Required
                        </label>
                        {(q.type === "select" || q.type === "checkbox") && (
                          <div className="space-y-1.5 sm:col-span-3">
                            <Label htmlFor={`options-${idx}`}>Options, separated by commas *</Label>
                            <Input
                              id={`options-${idx}`}
                              required
                              placeholder="e.g. Yes, No, Maybe"
                              value={q.options?.join(",") || ""}
                              onChange={(e) => handleCustomQuestionChange(idx, "options", e.target.value.split(","))}
                            />
                          </div>
                        )}
                      </div>
                      <ActionButton
                        type="button"
                        actionType="delete"
                        tooltip="Remove Question"
                        className="sm:mt-7"
                        onClick={() => handleRemoveCustomQuestion(idx)}
                      />
                    </div>
                  ))
                )}
              </section>
            </TabsContent>
          </Tabs>

          <DialogFooter className="border-t px-5 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="animate-spin" />}
              {editingJob ? "Save Changes" : "Create Posting"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
