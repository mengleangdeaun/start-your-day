import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { TrainingResource, Department, TrainingPayload } from "../types";
import { SearchableSelect } from "@/components/shared/searchable-select";

const trainingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  resource_type: z.string().min(1, "Please select a resource type"),
  department_id: z.union([z.string(), z.number()]).optional(),
  link: z.string().url("Please enter a valid URL").min(1, "Link is required"),
  embed_code: z.string().optional(),
  status: z.string().min(1, "Please select a status"),
});

interface TrainingFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingResource: TrainingResource | null;
  departments: Department[];
  onSave: (values: TrainingPayload) => void;
  isSaving: boolean;
}

export function TrainingForm({
  open,
  onOpenChange,
  editingResource,
  departments,
  onSave,
  isSaving,
}: TrainingFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<TrainingPayload>({
    resolver: zodResolver(trainingSchema),
    defaultValues: {
      title: "",
      description: "",
      resource_type: "",
      department_id: "",
      link: "",
      embed_code: "",
      status: "active",
    },
  });

  // Reset form when modal opens or editing target changes
  useEffect(() => {
    if (open) {
      if (editingResource) {
        reset({
          title: editingResource.title || "",
          description: editingResource.description || "",
          resource_type: editingResource.resource_type || "",
          department_id: editingResource.department_id ? String(editingResource.department_id) : "",
          link: editingResource.link || "",
          embed_code: editingResource.embed_code || "",
          status: editingResource.status || "active",
        });
      } else {
        reset({
          title: "",
          description: "",
          resource_type: "",
          department_id: "",
          link: "",
          embed_code: "",
          status: "active",
        });
      }
    }
  }, [editingResource, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle>{editingResource ? "Edit Training Material" : "Add Training Material"}</DialogTitle>
          <DialogDescription>
            Publish new learning resources or presentations for the team.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
          <ScrollArea className="h-[60vh]">
            <div className="space-y-4 py-4 p-4">
              
              <div className="space-y-1.5">
                <Label htmlFor="title">Resource Title <span className="text-destructive">*</span></Label>
                <Input
                  id="title"
                  {...register("title")}
                  placeholder="e.g. Canva Designing 101"
                  className={errors.title ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {errors.title && <span className="text-xs text-destructive">{errors.title.message}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Resource Type <span className="text-destructive">*</span></Label>
                  <Controller
                    name="resource_type"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className={errors.resource_type ? "border-destructive focus-visible:ring-destructive" : ""}>
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="google_slide">Google Slides</SelectItem>
                          <SelectItem value="canva">Canva Presentation</SelectItem>
                          <SelectItem value="pdf">PDF Document</SelectItem>
                          <SelectItem value="video">Video</SelectItem>
                          <SelectItem value="google_doc">Google Docs</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.resource_type && <span className="text-xs text-destructive">{errors.resource_type.message}</span>}
                </div>

<div className="space-y-1.5">
  <Label>Department</Label>
  <Controller
    name="department_id"
    control={control}
    render={({ field }) => (
      <SearchableSelect
        options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
        value={field.value !== undefined ? String(field.value) : ""}
        onChange={field.onChange}
        placeholder="General / All Departments"
        searchPlaceholder="Search departments..."
        emptyMessage="No departments found."
      />
    )}
  />
</div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="link">Direct Link (URL) <span className="text-destructive">*</span></Label>
                <Input
                  id="link"
                  {...register("link")}
                  placeholder="https://..."
                  className={errors.link ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {errors.link && <span className="text-xs text-destructive">{errors.link.message}</span>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="embed_code">Embed Code (Iframe)</Label>
                <Textarea
                  id="embed_code"
                  {...register("embed_code")}
                  placeholder="<iframe src='...'></iframe>"
                  className="h-fit font-mono text-xs"
                />
                <span className="text-[10px] text-muted-foreground">Optional. Used to display the resource directly within the portal.</span>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  {...register("description")}
                  placeholder="Brief overview of what this material covers..."
                  className="h-fit"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Status</Label>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active (Visible)</SelectItem>
                        <SelectItem value="inactive">Inactive (Hidden)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

            </div>
          </ScrollArea>
          
          <DialogFooter className="p-4 border-t border-border gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingResource ? "Save Changes" : "Publish Resource"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}