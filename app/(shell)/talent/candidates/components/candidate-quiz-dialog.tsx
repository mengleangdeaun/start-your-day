import React from "react";
import { X, Check, FileQuestion, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Application } from "../types";

interface CandidateQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: Application | null;
  isLoading?: boolean;
}

export function CandidateQuizDialog({ open, onOpenChange, app, isLoading }: CandidateQuizDialogProps) {
  if (!app) return null;

  const tests = app.candidate?.tests || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl flex flex-col p-0 overflow-hidden h-auto bg-background">
        <DialogHeader className="px-6 py-5 border-b shrink-0">
          <DialogTitle>Candidate Quiz Test Sessions</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Candidate: <strong className="text-foreground">{app.candidate?.full_name}</strong> ({app.candidate?.email})
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-hidden bg-background min-h-[200px] flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : tests.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
              <div className="p-4 bg-muted/30 rounded-full">
                <FileQuestion className="h-10 w-10 opacity-50" />
              </div>
              <span className="text-sm">No quiz sessions found for this candidate.</span>
            </div>
          ) : (
            <ScrollArea className="h-[60vh]">
              <div className="space-y-6 p-4">
                {tests.map((test: any, tIdx: number) => (
                  <div key={tIdx} className="border bg-muted/10 p-4 space-y-4">
                    
                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                      <span className="text-sm">
                        Quiz: <strong className="text-foreground">{test.quiz?.title}</strong>
                      </span>
                      <span className={`px-2.5 py-0.5 text-xs font-bold uppercase ${
                        test.status === 'completed' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                      }`}>
                        {test.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <p className="text-muted-foreground">Score Awarded: <strong className="text-foreground">
                        {test.score !== null && test.quiz?.points
                          ? `${test.score} / ${test.quiz.points} (${Math.round((test.score / test.quiz.points) * 100)}%)`
                          : test.score !== null ? `${test.score} / 0` : 'N/A'}
                      </strong></p>
                      <p className="text-muted-foreground">Passing Threshold: <strong className="text-foreground">{test.quiz?.passing_percentage}%</strong></p>
                      <p className="text-muted-foreground">Started: <strong className="text-foreground">{new Date(test.started_at).toLocaleString()}</strong></p>
                      <p className="text-muted-foreground">Completed: <strong className="text-foreground">{test.completed_at ? new Date(test.completed_at).toLocaleString() : 'N/A'}</strong></p>
                    </div>

                    {test.answers && test.answers.length > 0 && (
                      <div className="pt-3 border-t border-border/50 space-y-3">
                        <p className="font-semibold text-xs text-muted-foreground">Response Sheets</p>
                        <div className="space-y-3">
                          {test.answers.map((ans: any, aIdx: number) => (
                            <div key={aIdx} className="bg-background border p-3">
                              <p className="font-medium text-sm text-foreground">Q{aIdx + 1}: {ans.question?.question_text}</p>
                              
                              {ans.question?.question_type === 'text' ? (
                                <p className="mt-2 text-xs text-muted-foreground italic bg-muted/30 p-2.5 border border-border/30">
                                  {ans.text_answer || 'No answer submitted'}
                                </p>
                              ) : (
                                <div className="mt-2 flex flex-wrap gap-2">
                                  {ans.question?.options?.map((opt: any) => {
                                    const isSelected = ans.selected_options?.map(Number).includes(Number(opt.id));
                                    
                                    let badgeClasses = "bg-muted text-muted-foreground border-transparent";
                                    let icon = null;

                                    if (isSelected) {
                                      if (opt.is_correct) {
                                        badgeClasses = "bg-green-500/15 text-green-700 border-green-500/30";
                                        icon = <Check className="h-3 w-3 mr-1" />;
                                      } else {
                                        badgeClasses = "bg-red-500/15 text-red-700 border-red-500/30";
                                        icon = <X className="h-3 w-3 mr-1" />;
                                      }
                                    } else if (opt.is_correct) {
                                      badgeClasses = "bg-green-500/5 text-green-600 border-green-500/20 border-dashed";
                                      icon = <Check className="h-3 w-3 mr-1" />;
                                    }

                                    return (
                                      <span key={opt.id} className={`inline-flex items-center px-2 py-1  text-[11px] font-medium border ${badgeClasses}`}>
                                        {icon}
                                        {opt.option_text}
                                        {isSelected && " (Chosen)"}
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}