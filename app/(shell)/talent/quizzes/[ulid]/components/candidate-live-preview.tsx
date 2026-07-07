"use client";

import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { QuestionWithTempIdOptions } from "./question-card";

interface CandidateLivePreviewProps {
  questions: QuestionWithTempIdOptions[];
}

export function CandidateLivePreview({ questions }: CandidateLivePreviewProps) {
  return (
    <div className="bg-background border border-border/60  p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Candidate Live Preview
          </h3>
        </div>
        <span className="text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
          Live Sync
        </span>
      </div>

      {questions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-xs">
          Add questions to see a real-time candidate view.
        </div>
      ) : (
        <ScrollArea className="h-[480px] pr-3">
          <div className="space-y-4 pb-2">
            {questions.map((q, qIdx) => (
              <div key={qIdx} className="bg-muted/10 p-4  border border-border/50 space-y-3">
                <div className="flex justify-between items-start gap-3">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider shrink-0 mt-0.5">
                    Q{qIdx + 1} ({q.points || 0} pts)
                  </span>
                  <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 border border-border/40">
                    {q.question_type === "single_choice"
                      ? "Single Choice"
                      : q.question_type === "multiple_choice"
                      ? "Multiple Choice"
                      : "Text Response"}
                  </span>
                </div>

                <h4 className="text-xs font-semibold text-foreground leading-relaxed wrap-break-word">
                  {q.question_text || (
                    <span className="text-muted-foreground italic">Untitled Question</span>
                  )}
                </h4>

                {q.question_type !== "text" ? (
                  <div className="space-y-2">
                    {(q.options || []).map((opt, oIdx) => {
                      const isCorrect = opt.is_correct;
                      return (
                        <div
                          key={oIdx}
                          className={`flex items-center gap-3 px-3 py-2 border text-xs transition-colors ${
                            isCorrect
                              ? "bg-green-500/10 border-green-500/30 text-green-800 dark:text-green-300 font-medium"
                              : "bg-background border-border/50 text-foreground"
                          }`}
                        >
                          <span
                            className={`w-4 h-4 flex items-center justify-center border text-[9px] shrink-0 transition-all ${
                              q.question_type === "single_choice" ? "rounded-full" : "rounded-sm"
                            } ${
                              isCorrect
                                ? "border-green-500 bg-green-500 text-white font-bold"
                                : "border-muted-foreground/30"
                            }`}
                          >
                            {isCorrect && "✓"}
                          </span>
                          <span className="flex-1 break-words">
                            {opt.option_text || (
                              <span className="text-muted-foreground italic">
                                Option {oIdx + 1}
                              </span>
                            )}
                          </span>
                          {isCorrect && (
                            <span className="text-[9px] font-bold uppercase text-green-600 dark:text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded shrink-0">
                              Correct
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-background border border-dashed border-border rounded-lg p-3 text-xs text-muted-foreground italic">
                    Candidates will write their response here...
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}