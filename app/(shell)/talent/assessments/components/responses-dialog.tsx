import React, { useState, useEffect } from "react";
import { Loader2, CheckCircle2, XCircle, Award, Clock, BookOpen } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateAssessmentReview } from "../hooks/use-assessments";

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

  const [adminNote, setAdminNote] = useState("");
  const updateReviewMutation = useUpdateAssessmentReview();
  const isSaving = updateReviewMutation.isPending;

  useEffect(() => {
    if (test) {
      setAdminNote(test.admin_note || "");
    }
  }, [test]);

  const handleSaveNote = () => {
    if (!testId) return;
    updateReviewMutation.mutate({
      id: testId,
      payload: { admin_note: adminNote }
    });
  };

  /**
   * Parse quiz_snapshot once and return a lookup map: questionId -> snapshotQuestion.
   * Snapshot questions are the source-of-truth for option text AND is_correct flags.
   */
  const snapshotQuestionMap = React.useMemo(() => {
    const map: Record<number, any> = {};
    if (!test?.quiz_snapshot) return map;
    try {
      const snapshot = typeof test.quiz_snapshot === "string"
        ? JSON.parse(test.quiz_snapshot)
        : test.quiz_snapshot;
      const questionsList = Array.isArray(snapshot)
        ? snapshot
        : (snapshot.questions || snapshot.quiz_questions || []);
      questionsList.forEach((q: any) => {
        if (q.id != null) map[q.id] = q;
      });
    } catch (e) {
      console.error("Failed to parse quiz_snapshot:", e);
    }
    return map;
  }, [test?.quiz_snapshot]);

  const getQuestionDetails = (ans: any) => {
    // Always prefer snapshot (it has reliable is_correct flags on options)
    const qId = ans.quiz_question_id ?? ans.question_id;
    if (qId != null && snapshotQuestionMap[qId]) {
      return snapshotQuestionMap[qId];
    }
    // Fallback: live-DB relation (may lack is_correct on options)
    return ans.question || {};
  };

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
      <DialogContent className="sm:max-w-5xl flex flex-col p-0 gap-0 overflow-hidden h-[80vh] bg-background">
        <DialogHeader className="px-6 py-4 border-b border-border/50 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-md">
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
          <div className="flex-1 flex min-h-0 bg-background divide-x divide-border">
            
            {/* LEFT COLUMN: Info & Admin Note */}
            <div className="w-[320px] shrink-0 p-6 flex flex-col justify-between overflow-y-auto bg-muted/5">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 pb-2 border-b border-border/30">
                    Assessment Info
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Employee</Label>
                      <p className="text-sm font-semibold text-foreground">
                        {test.employee?.name || test.employee?.full_name || "Employee"}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{test.employee?.employee_id || "EMP"}</p>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Quiz Title</Label>
                      <p className="text-sm font-semibold text-foreground">
                        {test.quiz?.title || "Quiz"}
                      </p>
                      <div className="mt-1">{getDifficultyBadge(test.quiz?.difficulty)}</div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Completed At</Label>
                      <p className="text-xs font-semibold text-foreground">
                        {test.completed_at ? new Date(test.completed_at).toLocaleDateString() : "Pending"}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Duration: {test.started_at && test.completed_at
                          ? `${Math.round((new Date(test.completed_at).getTime() - new Date(test.started_at).getTime()) / 60000)} mins`
                          : "—"}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Score & Status</Label>
                      <p className="text-sm font-bold text-foreground">
                        {test.score ?? 0} / {test.max_score || test.quiz?.points || 10}
                      </p>
                      <div className="mt-1">
                        {isPassed() ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 text-[10px] font-bold">PASSED</Badge>
                        ) : (
                          <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20 text-[10px] font-bold">FAILED</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border/50 pt-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="admin-note" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Review Remarks
                    </Label>
                    <Button 
                      size="sm" 
                      onClick={handleSaveNote} 
                      disabled={isSaving || adminNote === (test.admin_note || "")}
                      className="h-6 text-[10px] px-2 font-semibold"
                    >
                      {isSaving && <Loader2 className="mr-1 h-2.5 w-2.5 animate-spin" />}
                      Save Remarks
                    </Button>
                  </div>
                  <Textarea
                    id="admin-note"
                    placeholder="Add manual grading comments, assessment approvals, or review overrides..."
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    className="min-h-[100px] text-xs resize-none"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Question Response Sheets */}
            <div className="flex-1 flex flex-col min-h-0 bg-background/50">
              <ScrollArea className="flex-1 px-6 py-4 min-h-0">
                <div className="space-y-5 pb-6">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase border-b border-border/30 pb-2">
                    Question Response Sheets
                  </h3>

                  {(() => {
                    // The source of truth for questions is the quiz_snapshot.
                    // We iterate snapshot questions, then find each answer by question_id.
                    const snapshot = (() => {
                      if (!test?.quiz_snapshot) return null;
                      try {
                        return typeof test.quiz_snapshot === "string"
                          ? JSON.parse(test.quiz_snapshot)
                          : test.quiz_snapshot;
                      } catch { return null; }
                    })();

                    const snapshotQuestions: any[] = snapshot
                      ? (Array.isArray(snapshot) ? snapshot : (snapshot.questions || snapshot.quiz_questions || []))
                      : [];

                    if (snapshotQuestions.length === 0) {
                      return (
                        <div className="text-center py-6 text-sm text-muted-foreground">
                          No question snapshot found for this assessment session.
                        </div>
                      );
                    }

                    return snapshotQuestions.map((question: any, qIdx: number) => {
                      // Find the employee's answer for this question
                      const answer = (test.answers || []).find(
                        (ans: any) => Number(ans.question_id) === Number(question.id)
                      );

                      const isTextQuestion = question.question_type === "text";
                      const optionsList: any[] = question.options || [];

                      // selected_options is an array of selected option IDs
                      const selectedOptionIds: number[] = (answer?.selected_options || []).map(Number);

                      // Determine if the answer is correct:
                      // For MCQ: at least one selected option exists and it is correct
                      const isAnswerCorrect = isTextQuestion
                        ? !!answer?.is_correct
                        : selectedOptionIds.length > 0 &&
                          selectedOptionIds.every((id) => {
                            const opt = optionsList.find((o: any) => Number(o.id) === id);
                            return opt?.is_correct === true;
                          });

                      return (
                        <div key={question.id} className="p-4 border bg-muted/5 space-y-3">
                          {/* Question header */}
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-xs font-bold text-muted-foreground min-w-6">Q{qIdx + 1}.</span>
                            <div className="flex-1 text-sm font-semibold text-foreground pr-2">
                              {question.question_text}
                              <span className="text-[10px] font-normal text-muted-foreground ml-2">
                                ({question.points ?? 1} pt)
                              </span>
                            </div>
                            <div className="shrink-0">
                              {!answer ? (
                                <Badge className="bg-muted text-muted-foreground border-border font-bold flex items-center gap-1">
                                  No Answer
                                </Badge>
                              ) : isAnswerCorrect ? (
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

                          {/* Text / Essay answer */}
                          {isTextQuestion && (
                            <div className="pl-6 space-y-1">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase">Response:</span>
                              <div className="p-3 border border-border/50 bg-background text-xs text-foreground italic font-mono">
                                {answer?.text_answer || answer?.custom_answer || (
                                  <span className="text-muted-foreground not-italic">No answer submitted.</span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* MCQ options */}
                          {!isTextQuestion && optionsList.length > 0 && (
                            <div className="pl-6 space-y-2">
                              {optionsList.map((opt: any) => {
                                const isSelected = selectedOptionIds.includes(Number(opt.id));
                                const isCorrectOption = !!opt.is_correct;
                                const optText = opt.option_text || opt.text || "—";

                                let optionClass = "border-border/50 bg-background text-muted-foreground";
                                if (isSelected && isCorrectOption) {
                                  optionClass = "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 font-medium";
                                } else if (isSelected && !isCorrectOption) {
                                  optionClass = "border-rose-500/40 bg-rose-500/10 text-rose-700 font-medium";
                                } else if (!isSelected && isCorrectOption) {
                                  optionClass = "border-emerald-500/30 bg-emerald-500/5 text-emerald-600 font-medium";
                                }

                                return (
                                  <div
                                    key={opt.id}
                                    className={`p-2.5 border text-xs flex items-center justify-between gap-2 ${optionClass}`}
                                  >
                                    <span className="flex-1">{optText}</span>
                                    <div className="flex items-center gap-1 shrink-0">
                                      {isSelected && (
                                        <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-foreground/10 text-foreground">
                                          Your Answer
                                        </span>
                                      )}
                                      {isCorrectOption && (
                                        <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-emerald-500/10 text-emerald-700">
                                          Correct
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </ScrollArea>
            </div>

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
