import React from "react";
import { Loader2, CheckCircle2, XCircle, Award, Calendar, Clock, BookOpen } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface ResponsesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  testId: string | number | null;
  details: any; // Result from getAssessmentDetailsAction
  isLoading: boolean;
}

export function ResponsesDialog({
  open,
  onOpenChange,
  testId,
  details,
  isLoading,
}: ResponsesDialogProps) {
  
  const test = details?.data || details;

  const getDifficultyBadge = (diff: string) => {
    switch (diff?.toLowerCase()) {
      case "easy":
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-semibold">Easy</Badge>;
      case "hard":
        return <Badge className="bg-rose-500/10 text-rose-600 border-rose-500/20 font-semibold">Hard</Badge>;
      default:
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 font-semibold">Medium</Badge>;
    }
  };

  const getPassingPercentage = () => {
    if (!test) return 0;
    const score = test.score || 0;
    const maxScore = test.max_score || test.quiz?.points || 10;
    return Math.round((score / maxScore) * 100);
  };

  const isPassed = () => {
    if (!test) return false;
    const percentage = getPassingPercentage();
    const passingMark = test.passing_percentage || test.quiz?.passing_percentage || 70;
    return percentage >= passingMark;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl flex flex-col p-0 overflow-hidden h-[85vh]">
        <DialogHeader className="px-6 py-5 border-b border-border/50 shrink-0 bg-muted/10">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-5 w-5 text-primary" /> Test Assessment Responses
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
            Loading response sheets...
          </div>
        ) : !test ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            Assessment session details not found.
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 bg-background">
            
            {/* Header info card */}
            <div className="mx-6 my-4 p-4 border border-border/50 rounded-2xl bg-muted/5 grid grid-cols-2 sm:grid-cols-4 gap-4 shrink-0">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Employee</span>
                <p className="text-sm font-semibold text-foreground truncate">
                  {test.employee?.name || test.employee?.full_name || "Employee"}
                </p>
                <p className="text-[10px] text-muted-foreground">{test.employee?.employee_id || "EMP"}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Quiz Title</span>
                <p className="text-sm font-semibold text-foreground truncate">
                  {test.quiz?.title || "Quiz"}
                </p>
                <div>{getDifficultyBadge(test.quiz?.difficulty)}</div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Date / Duration
                </span>
                <p className="text-xs font-semibold text-foreground">
                  {test.completed_at ? new Date(test.completed_at).toLocaleDateString() : "Pending"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {test.started_at && test.completed_at
                    ? `${Math.round((new Date(test.completed_at).getTime() - new Date(test.started_at).getTime()) / 60000)} mins`
                    : "—"}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" /> Score / Status
                </span>
                <p className="text-sm font-bold text-foreground">
                  {test.score ?? 0} / {test.max_score || test.quiz?.points || 10}
                </p>
                <div>
                  {isPassed() ? (
                    <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 text-[10px] font-bold">PASSED</Badge>
                  ) : (
                    <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20 text-[10px] font-bold">FAILED</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Answer details list */}
            <ScrollArea className="flex-1 px-6 min-h-0">
              <div className="space-y-5 pb-6 pr-2">
                <h3 className="text-xs font-bold text-muted-foreground uppercase border-b border-border/30 pb-2">
                  Question Response Sheets
                </h3>

                {(!test.answers || test.answers.length === 0) ? (
                  <div className="text-center py-6 text-sm text-muted-foreground">
                    No answer records found for this assessment session.
                  </div>
                ) : (
                  test.answers.map((ans: any, idx: number) => {
                    const q = ans.question || {};
                    return (
                      <div key={ans.id} className="p-4 border border-border/40 rounded-2xl bg-muted/5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-bold text-muted-foreground min-w-[24px]">Q{idx + 1}.</span>
                          <div className="flex-1 text-sm font-semibold text-foreground pr-2">
                            {q.text || "Question Text Unavailable"}
                          </div>
                          <div className="shrink-0">
                            {ans.is_correct ? (
                              <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 flex items-center gap-1 font-bold">
                                <CheckCircle2 className="h-3 w-3" /> Correct
                              </Badge>
                            ) : (
                              <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20 flex items-center gap-1 font-bold">
                                <XCircle className="h-3 w-3" /> Incorrect
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Options */}
                        {q.options && q.options.length > 0 && (
                          <div className="pl-6 space-y-2">
                            {q.options.map((opt: any) => {
                              const isSelected = ans.quiz_question_option_id === opt.id;
                              const isCorrectOption = opt.is_correct;
                              
                              let optionClass = "border-border/50 bg-background text-muted-foreground";
                              if (isSelected) {
                                optionClass = isCorrectOption 
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 font-medium" 
                                  : "border-rose-500/40 bg-rose-500/10 text-rose-700 font-medium";
                              } else if (isCorrectOption) {
                                optionClass = "border-emerald-500/30 bg-emerald-500/5 text-emerald-600 font-medium";
                              }

                              return (
                                <div 
                                  key={opt.id} 
                                  className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${optionClass}`}
                                >
                                  <span>{opt.text}</span>
                                  {isSelected && (
                                    <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-foreground/5 text-foreground shrink-0">
                                      Your Answer
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Custom open-ended answers */}
                        {ans.custom_answer && (
                          <div className="pl-6 space-y-1">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase">Response text:</span>
                            <div className="p-3 border border-border/50 rounded-xl bg-background text-xs text-foreground italic font-mono">
                              "{ans.custom_answer}"
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        <DialogFooter className="px-6 py-4 border-t border-border/50 shrink-0 bg-background">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
