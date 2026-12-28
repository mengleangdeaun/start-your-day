import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { FormSelect } from "@/components/form-select";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TrainingResource, Department, TrainingPayload, resourceTypeOptions } from "../types";

const trainingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(255, "Title is too long"),
  description: z.string(),
  resource_type: z.string().min(1, "Please select a type"),
  department_id: z.string(),
  link: z.url({ protocol: /^https?$/, error: "Enter a full link that starts with https://" }),
  embed_code: z.string(),
  status: z.string(),
});

type TrainingFormValues = z.infer<typeof trainingSchema>;

interface TrainingFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingResource: TrainingResource | null;
  departments: Department[];
  onSave: (values: TrainingPayload) => void;
  isSaving: boolean;
}

export function TrainingForm({ open, onOpenChange, ...formProps }: TrainingFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>{formProps.editingResource ? "Edit material" : "Add material"}</DialogTitle>
          <DialogDescription>
            {formProps.editingResource?.title ?? "A guide, presentation or video for employees."}
          </DialogDescription>
        </DialogHeader>
        <MaterialForm {...formProps} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** Lives inside the dialog, so it starts from `editingResource` each time the dialog opens. */
function MaterialForm({
  editingResource,
  departments,
  onSave,
  isSaving,
  onCancel,
}: Omit<TrainingFormProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<TrainingFormValues>({
    resolver: zodResolver(trainingSchema),
    defaultValues: {
      title: editingResource?.title ?? "",
      description: editingResource?.description ?? "",
      resource_type: editingResource?.resource_type ?? "",
      department_id: editingResource?.department_id ? String(editingResource.department_id) : "",
      link: editingResource?.link ?? "",
      embed_code: editingResource?.embed_code ?? "",
      status: editingResource?.status ?? "active",
    },
  });

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit(onSave)} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
        <div className="space-y-1.5">
          <Label htmlFor="material-title">Title *</Label>
          <Input
            id="material-title"
            {...register("title")}
            placeholder="e.g. Canva basics"
            aria-invalid={!!errors.title}
          />
          {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Type *</Label>
            <Controller
              name="resource_type"
              control={control}
              render={({ field }) => (
                <FormSelect
                  value={field.value}
                  onValueChange={field.onChange}
                  options={resourceTypeOptions}
                  placeholder="Select a type"
                  error={!!errors.resource_type}
                />
              )}
            />
            {errors.resource_type && (
              <p className="text-xs text-destructive">{errors.resource_type.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="material-department">Department</Label>
            <Controller
              name="department_id"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  id="material-department"
                  options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="All departments"
                  searchPlaceholder="Search departments..."
                  emptyMessage="No departments found."
                />
              )}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="material-link">Link *</Label>
          <Input
            id="material-link"
            type="url"
            {...register("link")}
            placeholder="https://..."
            aria-invalid={!!errors.link}
          />
          {errors.link && <p className="text-xs text-destructive">{errors.link.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="material-embed">Embed code</Label>
          <Textarea
            id="material-embed"
            {...register("embed_code")}
            placeholder="<iframe src='...'></iframe>"
            aria-describedby="material-embed-hint"
          />
          <p id="material-embed-hint" className="text-xs text-muted-foreground">
            Optional. Shows the material inside the portal when the link alone can&apos;t.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="material-description">Description</Label>
          <Textarea
            id="material-description"
            {...register("description")}
            placeholder="What this material covers"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Status</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <FormSelect
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: "active", label: "Active (visible)" },
                  { value: "inactive", label: "Inactive (hidden)" },
                ]}
              />
            )}
          />
        </div>
      </div>

      <DialogFooter className="border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="animate-spin" />}
          {editingResource ? "Save changes" : "Add material"}
        </Button>
      </DialogFooter>
    </form>
  );
}
