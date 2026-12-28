import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/form-select";
import { GoogleFormImportDialog } from "../../components/google-form-import-dialog";
import { useImportBankQuestions } from "../hooks/use-question-bank";
import { difficultyOptions } from "../../types/quiz";

interface BankImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BankImportDialog({ open, onOpenChange }: BankImportDialogProps) {
  const importMutation = useImportBankQuestions();
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [duplicateStrategy, setDuplicateStrategy] = useState("skip");

  const handleImport = (questions: any[]) => {
    importMutation.mutate(
      {
        questions,
        category: category.trim() || undefined,
        difficulty,
        duplicate_strategy: duplicateStrategy,
      },
      {
        onSuccess: () => {
          setCategory("");
          setDifficulty("medium");
          setDuplicateStrategy("skip");
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <GoogleFormImportDialog
      open={open}
      onOpenChange={onOpenChange}
      description="Add many questions to the question bank at once."
      onImport={handleImport}
      isImporting={importMutation.isPending}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="import-category">Category</Label>
          <Input
            id="import-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. JavaScript"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Difficulty</Label>
          <FormSelect
            value={difficulty}
            onValueChange={(val) => setDifficulty(val || "medium")}
            options={difficultyOptions}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Duplicates</Label>
          <FormSelect
            value={duplicateStrategy}
            onValueChange={(val) => setDuplicateStrategy(val || "skip")}
            options={[
              { value: "skip", label: "Skip" },
              { value: "overwrite", label: "Overwrite existing" },
              { value: "allow", label: "Add anyway" },
            ]}
          />
        </div>
      </div>
    </GoogleFormImportDialog>
  );
}
