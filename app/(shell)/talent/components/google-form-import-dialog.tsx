"use client";

import React, { useState } from "react";
import { ChevronDown, Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { googleFormScript } from "@/lib/google-form-script";

interface GoogleFormImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  description: string;
  onImport: (questions: any[]) => void;
  isImporting: boolean;
  /** Extra fields above the JSON */
  children?: React.ReactNode;
}

export function GoogleFormImportDialog({
  open,
  onOpenChange,
  description,
  onImport,
  isImporting,
  children,
}: GoogleFormImportDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(val) => !isImporting && onOpenChange(val)}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-2xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>Import from Google Forms</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ImportForm
          onImport={onImport}
          isImporting={isImporting}
          onCancel={() => onOpenChange(false)}
        >
          {children}
        </ImportForm>
      </DialogContent>
    </Dialog>
  );
}

/** Lives inside the dialog, so it starts empty each time the dialog opens. */
function ImportForm({
  onImport,
  isImporting,
  onCancel,
  children,
}: {
  onImport: (questions: any[]) => void;
  isImporting: boolean;
  onCancel: () => void;
  children?: React.ReactNode;
}) {
  const [json, setJson] = useState("");

  const handleCopyScript = () => {
    navigator.clipboard
      .writeText(googleFormScript)
      .then(() => toast.success("Export script copied."))
      .catch(() => toast.error("Failed to copy the script."));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let questions: any;
    try {
      const parsed = JSON.parse(json);
      questions = Array.isArray(parsed) ? parsed : parsed?.questions;
    } catch {
      toast.error("This is not valid JSON. Copy the whole result, from [ to ].");
      return;
    }
    if (!Array.isArray(questions) || questions.length === 0) {
      toast.error("No questions found in this JSON.");
      return;
    }
    onImport(questions);
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
        <details className="group rounded-lg bg-muted px-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium [&::-webkit-details-marker]:hidden">
            How to export questions from Google Forms
            <ChevronDown className="size-4 shrink-0 text-muted-foreground group-open:rotate-180" />
          </summary>
          <div className="space-y-3 pb-4 text-muted-foreground">
            <ol className="list-decimal space-y-1 pl-5">
              <li>In Google Forms, open the three-dot menu and choose Apps Script.</li>
              <li>Replace the code there with our export script, then save.</li>
              <li>Choose exportFormToJson in the toolbar, then Run.</li>
              <li>Copy the list from the execution log and paste it below.</li>
            </ol>
            <Button type="button" onClick={handleCopyScript} variant="outline" size="sm">
              <Copy />
              Copy script
            </Button>
          </div>
        </details>

        {children}

        <div className="space-y-1.5">
          <Label htmlFor="import-json">Questions (JSON) *</Label>
          <Textarea
            id="import-json"
            required
            value={json}
            onChange={(e) => setJson(e.target.value)}
            placeholder='[ { "title": "What is React?", "type": "MULTIPLE_CHOICE", "choices": ["Library", "Framework"], "answers": ["Library"], "points": 1 } ]'
            className="max-h-72 min-h-40"
          />
        </div>
      </div>

      <DialogFooter className="border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isImporting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isImporting || !json.trim()}>
          {isImporting && <Loader2 className="animate-spin" />}
          Import questions
        </Button>
      </DialogFooter>
    </form>
  );
}
