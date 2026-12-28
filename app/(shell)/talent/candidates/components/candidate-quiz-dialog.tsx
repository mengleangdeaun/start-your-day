import React from "react";
import { X, Check, FileQuestion, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TableEmpty } from "@/components/shared/table-empty";
import { cn } from "@/lib/utils";
import { Application } from "../types";

interface CandidateQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: Application | null;
  isLoading?: boolean;
}

function formatScore(test: any) {
  if (test.score === null) return "N/A";
  const points = test.quiz?.points;
  return points
    ? `${test.score} / ${points} (${Math.round((test.score / points) * 100)}%)`
    : `${test.score} / 0`;
}

export function CandidateQuizDialog({ open, onOpenChange, app, isLoading }: CandidateQuizDialogProps) {
  if (!app) return null;

  const tests = app.candidate?.tests || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-3xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>Quiz results</DialogTitle>
          <DialogDescription>
            {app.candidate?.full_name} ({app.candidate?.email})
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-48 flex-1 overflow-y-auto p-5">
          {isLoading ? (
            <Loader2 className="mx-auto my-16 size-6 animate-spin text-muted-foreground" />
          ) : tests.length === 0 ? (
            <TableEmpty icon={FileQuestion} title="No quiz sessions found for this candidate" />
          ) : (
            <div className="space-y-8">
              {tests.map((test: any, tIdx: number) => (
                <section key={tIdx} className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold">{test.quiz?.title}</h3>
                    <Badge
                      variant={test.status === "completed" ? "success" : "destructive"}
                      className="capitalize"
                    >
                      {test.status?.replace(/_/g, " ")}
                    </Badge>
                  </div>

                  <dl className="grid grid-cols-2 gap-4 tabular-nums sm:grid-cols-4">
                    {[
                      ["Score", formatScore(test)],
                      ["Pass mark", `${test.quiz?.passing_percentage}%`],
                      ["Started", new Date(test.started_at).toLocaleString()],
                      [
                        "Completed",
                        test.completed_at ? new Date(test.completed_at).toLocaleString() : "N/A",
                      ],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-xs text-muted-foreground">{label}</dt>
                        <dd className="font-medium">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  {test.answers?.length > 0 && (
                    <ol className="space-y-3">
                      {test.answers.map((ans: any, aIdx: number) => (
                        <li key={aIdx} className="rounded-lg bg-muted p-4">
                          <p className="font-medium">
                            {aIdx + 1}. {ans.question?.question_text}
                          </p>

                          {ans.question?.question_type === "text" ? (
                            <p className="mt-2 whitespace-pre-line text-muted-foreground">
                              {ans.text_answer || "No answer submitted"}
                            </p>
                          ) : (
                            <ul className="mt-2 space-y-1">
                              {ans.question?.options?.map((opt: any) => {
                                const isSelected = ans.selected_options
                                  ?.map(Number)
                                  .includes(Number(opt.id));

                                return (
                                  <li
                                    key={opt.id}
                                    className={cn(
                                      "flex items-start gap-2",
                                      opt.is_correct
                                        ? "text-success"
                                        : isSelected
                                          ? "text-destructive"
                                          : "text-muted-foreground"
                                    )}
                                  >
                                    <span className="flex h-5.5 w-4 shrink-0 items-center">
                                      {opt.is_correct ? (
                                        <Check aria-label="Correct answer" className="size-4" />
                                      ) : (
                                        isSelected && <X aria-label="Wrong answer" className="size-4" />
                                      )}
                                    </span>
                                    <span className={cn(isSelected && "font-medium")}>
                                      {opt.option_text}
                                      {isSelected && " (chosen)"}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
