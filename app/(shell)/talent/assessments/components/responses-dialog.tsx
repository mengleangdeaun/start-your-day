import React, { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { DifficultyBadge } from "../../components/difficulty-badge";
import { checkPoints } from "../grading";
import { useGradeAssessment, useUpdateAssessmentReview } from "../hooks/use-assessments";
import { PassBadge, assessmentStatuses } from "./assessment-table";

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
  const { user, hasPermission } = useAuth();
  const gradeAssessment = useGradeAssessment();
  // What HR typed, by question id. Kept while this test is selected, so closing by accident loses nothing.
  const [draft, setDraft] = useState<{ testId: typeof testId; points: Record<number, string> }>({
    testId,
    points: {},
  });
  const typed = draft.testId === testId ? draft.points : {};

  // The rule of the CRM: people who manage assessments, or the one who sent this test
  const canReview =
    hasPermission(["manage_assessments", "assign_assessments"]) &&
    (hasPermission(["manage_assessments", "manage_quizzes"]) ||
      (test != null && test.created_by === user?.id));
  const canGrade = canReview && ["pending_review", "completed"].includes(test?.status);

  const written = ((test?.quiz?.questions || []) as any[]).flatMap((question) => {
    const answer = findAnswer(test, question);
    if (question.question_type !== "text" || !answer) return [];
    const id = Number(question.id);
    const state = checkPoints(typed[id], answer.points_awarded, question.points ?? 1);
    return [{ id, answer, state }];
  });
  const changed = written.filter(({ state }) => state === "changed");
  const hasWrong = written.some(({ state }) => state === "wrong");
  const toGrade = written.filter(({ answer }) => answer.points_awarded == null).length;

  const savePoints = () => {
    if (!testId) return;
    gradeAssessment.mutate(
      {
        id: testId,
        grades: changed.map(({ id }) => ({ question_id: id, points: Number(typed[id]) })),
      },
      { onSuccess: () => setDraft({ testId, points: {} }) }
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      disablePointerDismissal={changed.length > 0 || hasWrong}
    >
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-3xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>{test?.quiz?.title || "Assessment answers"}</DialogTitle>
          <DialogDescription>
            {test
              ? [test.employee?.name || test.employee?.full_name, test.employee?.employee_id]
                  .filter(Boolean)
                  .join(" · ")
              : "Answers and score"}
          </DialogDescription>
        </DialogHeader>

        <div
          // Typed points and notes are safe from a drag; people who only read can drag from anywhere
          data-base-ui-swipe-ignore={canGrade || canReview ? "" : undefined}
          className="min-h-48 flex-1 space-y-6 overflow-y-auto p-5"
        >
          {isLoading ? (
            <Loader2 className="mx-auto my-16 size-6 animate-spin text-muted-foreground" />
          ) : !test ? (
            <Alert variant="destructive">This assessment could not be loaded.</Alert>
          ) : (
            <>
              <Summary test={test} />
              <Answers
                test={test}
                canGrade={canGrade}
                typed={typed}
                onType={(id, value) => setDraft({ testId, points: { ...typed, [id]: value } })}
                disabled={gradeAssessment.isPending}
              />
              <ReviewNote
                key={test.id}
                testId={testId}
                savedNote={test.admin_note || ""}
                canEdit={canReview}
              />
            </>
          )}
        </div>

        {!isLoading && canGrade && written.length > 0 && (
          <DialogFooter className="flex-col border-t p-5 sm:items-center sm:justify-between">
            <p className="text-muted-foreground tabular-nums">
              {toGrade === 0
                ? "All written answers have points."
                : `${toGrade} written ${toGrade === 1 ? "answer" : "answers"} to grade`}
            </p>
            <Button
              onClick={savePoints}
              disabled={changed.length === 0 || hasWrong || gradeAssessment.isPending}
            >
              {gradeAssessment.isPending && <Loader2 className="animate-spin" />}
              Save points
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

const findAnswer = (test: any, question: any) =>
  (test.answers || []).find((answer: any) => Number(answer.question_id) === Number(question.id));

function Summary({ test }: { test: any }) {
  const minutes =
    test.started_at && test.completed_at
      ? Math.round((Date.parse(test.completed_at) - Date.parse(test.started_at)) / 60000)
      : null;
  const status = assessmentStatuses[test.status];

  const facts: [string, React.ReactNode][] = [
    [
      "Score",
      <span key="score" className="flex flex-wrap items-center gap-2">
        {test.score ?? "—"} / {test.max_score ?? test.quiz?.points ?? 0}
        <PassBadge passed={test.is_passed} />
      </span>,
    ],
    ["Pass mark", `${test.passing_percentage ?? test.quiz?.passing_percentage ?? 0}%`],
    ["Completed", test.completed_at ? new Date(test.completed_at).toLocaleString() : "—"],
    ["Time taken", minutes === null ? "—" : `${minutes} min`],
    ["Difficulty", <DifficultyBadge key="difficulty" difficulty={test.quiz?.difficulty} />],
    ["Status", status ? <Badge variant={status.variant}>{status.label}</Badge> : test.status],
  ];

  return (
    <dl className="grid grid-cols-2 gap-4 tabular-nums sm:grid-cols-3">
      {facts.map(([label, value]) => (
        <div key={label} className="space-y-0.5">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface AnswersProps {
  test: any;
  canGrade: boolean;
  /** Points HR typed but didn't save yet, by question id */
  typed: Record<number, string>;
  onType: (questionId: number, value: string) => void;
  disabled: boolean;
}

function Answers({ test, canGrade, typed, onType, disabled }: AnswersProps) {
  // `quiz` is the copy the employee was graded on; only very old records use the live quiz
  const questions: any[] = test.quiz?.questions || [];

  if (questions.length === 0) {
    return <p className="text-muted-foreground">The questions of this assessment were not kept.</p>;
  }

  return (
    <section className="space-y-3">
      <h3 className="text-base font-semibold">Answers</h3>
      <ol className="space-y-3">
        {questions.map((question, index) => {
          const answer = findAnswer(test, question);
          const chosen: number[] = (answer?.selected_options || []).map(Number);
          const isText = question.question_type === "text";
          const points = question.points ?? 1;
          const correct = (question.options || []).filter((opt: any) => opt.is_correct);
          // Answers from before the CRM stored points: same rule as the CRM, all correct options and no other
          const isCorrect =
            correct.length > 0 &&
            correct.length === chosen.length &&
            correct.every((opt: any) => chosen.includes(Number(opt.id)));
          const awarded = answer?.points_awarded ?? (isText ? null : isCorrect ? points : 0);

          return (
            <li key={question.id ?? index} className="rounded-lg bg-muted p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium wrap-break-word whitespace-pre-line">
                  {index + 1}. {question.question_text}
                </p>
                {answer ? (
                  <PointsBadge awarded={awarded} points={points} />
                ) : (
                  <Badge variant="secondary">No answer</Badge>
                )}
              </div>

              {isText ? (
                <>
                  <p className="mt-2 wrap-break-word whitespace-pre-line text-muted-foreground">
                    {answer?.text_answer || "No answer"}
                  </p>
                  {canGrade && answer && (
                    <PointsField
                      id={`points-${question.id}`}
                      number={index + 1}
                      value={typed[Number(question.id)] ?? String(answer.points_awarded ?? "")}
                      max={points}
                      isWrong={
                        checkPoints(typed[Number(question.id)], answer.points_awarded, points) === "wrong"
                      }
                      onChange={(value) => onType(Number(question.id), value)}
                      disabled={disabled}
                    />
                  )}
                </>
              ) : (
                <ul className="mt-2 space-y-1">
                  {(question.options || []).map((opt: any) => {
                    const isChosen = chosen.includes(Number(opt.id));
                    return (
                      <li
                        key={opt.id}
                        className={cn(
                          "flex items-start gap-2",
                          opt.is_correct
                            ? "text-success"
                            : isChosen
                              ? "text-destructive"
                              : "text-muted-foreground"
                        )}
                      >
                        <span className="flex h-5.5 w-4 shrink-0 items-center">
                          {opt.is_correct ? (
                            <Check aria-label="Correct answer" className="size-4" />
                          ) : (
                            isChosen && <X aria-label="Wrong answer" className="size-4" />
                          )}
                        </span>
                        <span className={cn(isChosen && "font-medium")}>
                          {opt.option_text}
                          {isChosen && " (chosen)"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface PointsFieldProps {
  id: string;
  number: number;
  value: string;
  max: number;
  isWrong: boolean;
  onChange: (value: string) => void;
  disabled: boolean;
}

function PointsField({ id, number, value, max, isWrong, onChange, disabled }: PointsFieldProps) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <Label htmlFor={id}>
        Points<span className="sr-only"> for question {number}</span>
      </Label>
      {/* Not type="number": scrolling over that changes the points */}
      <Input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-invalid={isWrong || undefined}
        aria-describedby={isWrong ? `${id}-error` : undefined}
        className="w-20 text-right tabular-nums"
      />
      <span className="text-muted-foreground tabular-nums">/ {max}</span>
      {isWrong && (
        <p id={`${id}-error`} role="alert" className="text-destructive tabular-nums">
          0 to {max}, up to 2 decimals.
        </p>
      )}
    </div>
  );
}

/** A written answer has no points until HR grades it. */
function PointsBadge({ awarded, points }: { awarded: number | null; points: number }) {
  if (awarded == null) return <Badge variant="warning">Not graded</Badge>;
  return (
    <Badge
      variant={awarded >= points ? "success" : awarded > 0 ? "warning" : "destructive"}
      className="tabular-nums"
    >
      {awarded} / {points}
    </Badge>
  );
}

interface ReviewNoteProps {
  testId: string | number | null;
  savedNote: string;
  canEdit: boolean;
}

function ReviewNote({ testId, savedNote, canEdit }: ReviewNoteProps) {
  const [note, setNote] = useState(savedNote);
  const updateReview = useUpdateAssessmentReview();

  if (!canEdit) {
    return (
      <section className="space-y-1.5">
        <h3 className="text-sm font-medium">Review note</h3>
        <p className="wrap-break-word whitespace-pre-line text-muted-foreground">
          {savedNote || "No note"}
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-1.5">
      <Label htmlFor="admin-note">Review note</Label>
      <Textarea
        id="admin-note"
        placeholder="Comments about this assessment..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={5000}
      />
      <div className="flex justify-end pt-1">
        <Button
          variant="outline"
          onClick={() =>
            testId && updateReview.mutate({ id: testId, payload: { admin_note: note } })
          }
          disabled={updateReview.isPending || note === savedNote}
        >
          {updateReview.isPending && <Loader2 className="animate-spin" />}
          Save note
        </Button>
      </div>
    </section>
  );
}
