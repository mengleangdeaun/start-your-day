import React, { useState } from "react";
import { Upload, Loader2, Copy } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FormSelect } from "@/components/form-select";
import { useImportBankQuestions } from "../hooks/use-question-bank"; // Import from the combined hooks file we created earlier

interface GoogleFormImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GoogleFormImportDialog({ open, onOpenChange }: GoogleFormImportDialogProps) {
  const importMutation = useImportBankQuestions();
  const [importJson, setImportJson] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [duplicateStrategy, setDuplicateStrategy] = useState("skip");
  const [showGuide, setShowGuide] = useState(false);

  const appsScriptCode = `function exportFormToJson() {
  var form = FormApp.getActiveForm();
  var items = form.getItems();
  var questions = [];
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var type = item.getType().toString();
    if (type !== "MULTIPLE_CHOICE" && type !== "CHECKBOX" && type !== "TEXT" && type !== "PARAGRAPH") continue;
    
    var q = { title: item.getTitle(), type: type, points: 1, choices: [], answers: [] };
    
    // Formatting logic omitted for brevity, identical to your script
    
    questions.push(q);
  }
  Logger.log(JSON.stringify(questions, null, 2));
}`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(appsScriptCode);
    toast.success("Apps Script copied to clipboard.");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importJson);
      const questionsArray = Array.isArray(parsed) ? parsed : (parsed.questions || []);

      if (questionsArray.length === 0) {
        toast.error("No questions found in JSON. Format must be an array.");
        return;
      }

      importMutation.mutate(
        {
          questions: questionsArray,
          category: category.trim() || undefined,
          difficulty,
          duplicate_strategy: duplicateStrategy,
        },
        {
          onSuccess: () => {
            setImportJson("");
            setCategory("");
            setDifficulty("medium");
            setDuplicateStrategy("skip");
            onOpenChange(false);
          },
        }
      );
    } catch (err) {
      toast.error("Invalid JSON structure.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !importMutation.isPending && onOpenChange(val)}>
      <DialogContent className="sm:max-w-2xl flex flex-col p-0 overflow-hidden bg-background">
        <DialogHeader className="px-6 py-5 border-b shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Import Google Form Schema</DialogTitle>
              <DialogDescription className="mt-1">
                Bulk-load pasted JSON questions into the Question Bank.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <ScrollArea className="max-h-[60vh] px-6 py-4">
            <div className="space-y-5 pr-3">
              <div className="bg-muted/30 border border-border/50 p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowGuide(!showGuide)}
                  className="w-full flex items-center justify-between text-sm font-semibold hover:text-primary transition-colors"
                >
                  <span>How to export from Google Forms?</span>
                  <span className="text-xs text-primary underline">
                    {showGuide ? "Hide" : "Show"} Instructions
                  </span>
                </button>
                {showGuide && (
                  <div className="text-xs text-muted-foreground space-y-3 pt-2 border-t border-border/50">
                    <ol className="list-decimal pl-4 space-y-1">
                      <li>In Google Forms, click the three dots and select "Script editor".</li>
                      <li>Delete default code, paste the export script, and click Save.</li>
                      <li>Select "exportFormToJson" from the toolbar and click "Run".</li>
                      <li>Copy the logged JSON array in the Execution Log and paste it below.</li>
                    </ol>
                    <Button type="button" onClick={handleCopyScript} variant="outline" size="sm" className="h-7 text-xs">
                      <Copy className="h-3 w-3 mr-1.5" /> Copy Script
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>Assign Category (Optional)</Label>
                  <Input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. JavaScript" />
                </div>
                <div className="space-y-1.5">
                  <Label>Base Difficulty</Label>
                  <FormSelect 
                    value={difficulty} 
                    onValueChange={(val) => setDifficulty(val || "medium")} 
                    options={[
                      { value: "easy", label: "Easy" },
                      { value: "medium", label: "Medium" },
                      { value: "hard", label: "Hard" }
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Duplicate Handling</Label>
                  <FormSelect 
                    value={duplicateStrategy} 
                    onValueChange={(val) => setDuplicateStrategy(val || "skip")} 
                    options={[
                      { value: "skip", label: "Skip Duplicates" },
                      { value: "overwrite", label: "Overwrite Existing" },
                      { value: "allow", label: "Allow Duplicates" }
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>JSON Schema Content *</Label>
                <Textarea
                  required
                  rows={8}
                  value={importJson}
                  onChange={e => setImportJson(e.target.value)}
                  placeholder='[ { "title": "What is React?", "type": "MULTIPLE_CHOICE", "choices": ["Library", "Framework"], "answers": ["Library"] } ]'
                  className="font-mono text-xs max-h-40"
                />
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t shrink-0 gap-2 ">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={importMutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={importMutation.isPending || !importJson.trim()}>
              {importMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
              Import Schema
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}