"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { QuestionWithTempIdOptions } from "./question-card";

interface CandidateLivePreviewProps {
  questions: QuestionWithTempIdOptions[];
}

export function CandidateLivePreview({ questions }: CandidateLivePreviewProps) {
  return (
    <section>
      <h2 className="text-base font-semibold">Preview</h2>
      <p className="text-xs text-muted-foreground">
        Correct answers are marked here. Candidates do not see them.
      </p>

      <ol className="-mr-2 mt-4 max-h-[60svh] space-y-5 overflow-y-auto pr-2">
        {questions.map((q, qIdx) => (
          <li key={qIdx} className="space-y-2">
            <div>
              <p className="font-medium wrap-break-word whitespace-pre-line">
                {qIdx + 1}. {q.question_text || "Untitled question"}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {q.points || 0} {q.points === 1 ? "point" : "points"}
                {q.question_type === "multiple_choice" && " · More than one answer"}
              </p>
            </div>

            {q.question_type === "text" ? (
              <p className="rounded-lg bg-muted px-3 py-2 text-muted-foreground">Written answer</p>
            ) : (
              <ul className="space-y-1">
                {q.options.map((opt, oIdx) => (
                  <li
                    key={opt.tempId}
                    className={cn(
                      "flex items-start gap-2",
                      opt.is_correct ? "text-success" : "text-muted-foreground"
                    )}
                  >
                    <span className="flex h-5.5 w-4 shrink-0 items-center">
                      {opt.is_correct && <Check aria-label="Correct answer" className="size-4" />}
                    </span>
                    <span className="min-w-0 wrap-break-word">
                      {opt.option_text || `Option ${String.fromCharCode(65 + oIdx)}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
