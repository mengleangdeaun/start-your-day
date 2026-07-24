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

const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  is_active: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: { id: number; name: string; description?: string; is_active?: boolean } | null;
  onSave: (values: { name: string; description?: string; is_active: boolean }) => void;
  isSaving: boolean;
}

export function CategoryDialog({
  open,
  onOpenChange,
  category,
  onSave,
  isSaving,
}: CategoryDialogProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
      is_active: true,
    },
  });

  // Reset values when opened or edited category changes
  useEffect(() => {
    if (open) {
      if (category) {
        reset({
          name: category.name || "",
          description: category.description || "",
          is_active: category.is_active !== false,
        });
      } else {
        reset({
          name: "",
          description: "",
          is_active: true,
        });
      }
    }
  }, [category, open, reset]);

  const onSubmit = (data: CategoryFormValues) => {
    onSave({
      name: data.name.trim(),
      description: data.description?.trim() || undefined,
      is_active: data.is_active,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b border-border/50 shrink-0 bg-muted/10">
          <DialogTitle>{category ? "Edit Job Category" : "Add Job Category"}</DialogTitle>
          <DialogDescription className="mt-1">
            Configure categories classification for organizing employment openings.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
          <ScrollArea className="max-h-[60vh] px-6 py-4">
            <div className="space-y-5 pr-2">
              
              <div className="space-y-1.5">
                <Label htmlFor="category-name">Category Name <span className="text-destructive">*</span></Label>
                <Input
                  id="category-name"
                  {...register("name")}
                  placeholder="e.g. Sales, Software Engineering"
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && <span className="text-xs text-destructive">{errors.name.message}</span>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category-description">Description</Label>
                <Textarea
                  id="category-description"
                  {...register("description")}
                  placeholder="Describe roles included in this category classification..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="flex items-center gap-3 p-4 bg-muted/20 border">
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="is_active_category_check"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Label htmlFor="is_active_category_check" className="cursor-pointer select-none">
                  Active Status (Available for new job postings)
                </Label>
              </div>

            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t border-border/50 shrink-0 gap-2 bg-background">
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
              {category ? "Save Changes" : "Add Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
