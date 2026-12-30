"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Database, Loader2, Plus, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  useSensors,
  useSensor,
  PointerSensor,
  KeyboardSensor,
  DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates, arrayMove } from "@dnd-kit/sortable";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { useAuth } from "@/hooks/use-auth";
import { PageHeaderComposed } from "@/components/page-header";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { TableEmpty } from "@/components/shared/table-empty";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { useImportQuizQuestions, useQuizDetails, useSaveQuizQuestions } from "../hooks/use-quizzes";
import { GoogleFormImportDialog } from "../../components/google-form-import-dialog";
import { Question, Option, withOneCorrect } from "../../types/quiz";
import { QuestionCard, QuestionWithTempIdOptions } from "./components/question-card";
import { CandidateLivePreview } from "./components/candidate-live-preview";
import { ImportFromBankDialog } from "./components/import-from-bank-dialog";

const generateTempId = () => Math.random().toString(36).substring(2, 9);

const newOption = (is_correct: boolean) => ({
  option_text: "",
  is_correct,
  tempId: generateTempId(),
});

/** Gives every option a stable id for dragging, also the ones that are not saved yet. */
const withTempIds = (questions: Question[] = []): QuestionWithTempIdOptions[] =>
  questions.map((q) => ({
    ...q,
    options: (q.options || []).map((o) => ({
      ...o,
      tempId: o.ulid || o.id?.toString() || generateTempId(),
    })),
  }));

export default function QuizWorkbenchPage() {
  return (
    <PermissionGuard permission={["view_quizzes", "manage_quizzes"]}>
      <QuizWorkbench />
    </PermissionGuard>
  );
}

function QuizWorkbench() {
  const ulid = useParams<{ ulid: string }>().ulid;
  const canManage = useAuth().hasPermission("manage_quizzes");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Training & Development" },
    { label: "Quizzes", href: "/talent/quizzes" },
    { label: "Questions" },
  ]);

  const { data: quiz, isLoading } = useQuizDetails(ulid);
  const saveMutation = useSaveQuizQuestions();
  const importMutation = useImportQuizQuestions();
  const isSaving = saveMutation.isPending;
  const isLocked = !canManage || isSaving;

  const [questions, setQuestions] = useState<QuestionWithTempIdOptions[]>([]);
  const [importOpen, setImportOpen] = useState(false);
  const [bankImportOpen, setBankImportOpen] = useState(false);
  const [loadedUlid, setLoadedUlid] = useState<string | null>(null);

  // Copy the questions once, when the quiz arrives
  if (quiz && quiz.ulid !== loadedUlid) {
    setLoadedUlid(quiz.ulid);
    setQuestions(withTempIds(quiz.questions));
  }

  const updateQuestion = (
    qIdx: number,
    change: (q: QuestionWithTempIdOptions) => QuestionWithTempIdOptions
  ) => {
    setQuestions((prev) => prev.map((q, idx) => (idx === qIdx ? change(q) : q)));
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        question_text: "",
        question_type: "single_choice",
        points: 1,
        options: [newOption(true), newOption(false)],
      },
    ]);
  };

  const handleRemoveQuestion = (qIdx: number) => {
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIdx));
  };

  const handleQuestionChange = (qIdx: number, field: keyof Question, value: any) => {
    updateQuestion(qIdx, (q) => {
      const next = { ...q, [field]: value };
      if (field !== "question_type") return next;
      if (value === "text") return { ...next, options: [] };
      if (next.options.length === 0) next.options = [newOption(true), newOption(false)];
      return value === "single_choice" ? { ...next, options: withOneCorrect(next.options) } : next;
    });
  };

  const handleAddOption = (qIdx: number) => {
    updateQuestion(qIdx, (q) => ({ ...q, options: [...q.options, newOption(false)] }));
  };

  const handleRemoveOption = (qIdx: number, oIdx: number) => {
    updateQuestion(qIdx, (q) => ({ ...q, options: q.options.filter((_, idx) => idx !== oIdx) }));
  };

  const handleOptionChange = (qIdx: number, oIdx: number, field: keyof Option, value: any) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      options: q.options.map((opt, idx) => {
        if (idx === oIdx) return { ...opt, [field]: value };
        // Single choice: a new correct option replaces the old one
        return field === "is_correct" && q.question_type === "single_choice"
          ? { ...opt, is_correct: false }
          : opt;
      }),
    }));
  };

  const moveQuestion = (index: number, direction: "up" | "down") => {
    setQuestions((prev) => arrayMove(prev, index, direction === "up" ? index - 1 : index + 1));
  };

  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleOptionsDragEnd = (qIdx: number, { active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    updateQuestion(qIdx, (q) => {
      const from = q.options.findIndex((opt) => opt.tempId === active.id);
      const to = q.options.findIndex((opt) => opt.tempId === over.id);
      return { ...q, options: arrayMove(q.options, from, to) };
    });
  };

  const handleImportFromBank = (newQuestions: Question[]) => {
    setQuestions((prev) => [...prev, ...withTempIds(newQuestions)]);
    toast.success(
      `${newQuestions.length} ${newQuestions.length === 1 ? "question" : "questions"} added. Save the quiz to keep them.`
    );
  };

  const handleGoogleImport = (imported: any[]) => {
    importMutation.mutate(
      { ulid, questions: imported },
      {
        onSuccess: (saved) => {
          // The CRM has already put these at the end of the quiz. Without a copy here, the next
          // save would delete them. The rest of the list may have changes that are not saved yet.
          const added = (saved?.questions || []).slice(-imported.length);
          setQuestions((prev) => [...prev, ...withTempIds(added)]);
          setImportOpen(false);
        },
      }
    );
  };

  const handleSave = () => {
    for (const [idx, q] of questions.entries()) {
      if (!q.question_text.trim()) {
        toast.error(`Question ${idx + 1} has no text.`);
        return;
      }
      if (q.question_type === "text") continue;
      if (q.options.length < 2) {
        toast.error(`Question ${idx + 1} needs at least 2 options.`);
        return;
      }
      if (q.options.some((opt) => !opt.option_text.trim())) {
        toast.error(`Question ${idx + 1} has an option without text.`);
        return;
      }
      if (!q.options.some((opt) => opt.is_correct)) {
        toast.error(`Mark the correct option of question ${idx + 1}.`);
        return;
      }
    }

    saveMutation.mutate(
      { ulid, questions },
      {
        // Take over the new ids, otherwise the next save would create these questions again
        onSuccess: (saved) => saved?.questions && setQuestions(withTempIds(saved.questions)),
      }
    );
  };

  if (isLoading) {
    return <Loader2 className="mx-auto my-32 size-6 animate-spin text-muted-foreground" />;
  }

  if (!quiz) {
    return (
      <div className="table-container p-4">
        <TableEmpty
          title="This quiz could not be loaded"
          description="It may have been deleted."
          action={
            <Button variant="outline" nativeButton={false} render={<Link href="/talent/quizzes" />}>
              Back to quizzes
            </Button>
          }
        />
      </div>
    );
  }

  const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5 mb-2 text-muted-foreground"
        nativeButton={false}
        render={<Link href="/talent/quizzes" />}
      >
        <ArrowLeft />
        Quizzes
      </Button>
      <PageHeaderComposed
        title={quiz.title}
        description={quiz.description || "Write the questions and mark the correct answers."}
        actions={
          canManage && (
            <>
              <Button variant="outline" onClick={() => setImportOpen(true)} disabled={isSaving}>
                <Upload />
                Import from Google Forms
              </Button>
              <Button variant="outline" onClick={() => setBankImportOpen(true)} disabled={isSaving}>
                <Database />
                Add from question bank
              </Button>
            </>
          )
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <fieldset disabled={isLocked} className="min-w-0 space-y-4">
          {questions.length === 0 && (
            <Card>
              <CardContent>
                <TableEmpty
                  title="No questions yet"
                  description="Write the first one, or bring in questions you already have."
                />
              </CardContent>
            </Card>
          )}
          {questions.map((q, qIdx) => (
            <QuestionCard
              key={qIdx}
              q={q}
              qIdx={qIdx}
              questionsLength={questions.length}
              moveQuestion={moveQuestion}
              handleRemoveQuestion={handleRemoveQuestion}
              handleQuestionChange={handleQuestionChange}
              handleAddOption={handleAddOption}
              handleRemoveOption={handleRemoveOption}
              handleOptionChange={handleOptionChange}
              dndSensors={dndSensors}
              handleOptionsDragEnd={handleOptionsDragEnd}
              disabled={isLocked}
            />
          ))}
          {canManage && (
            <Button type="button" variant="outline" onClick={handleAddQuestion}>
              <Plus />
              Add question
            </Button>
          )}
        </fieldset>

        <Card className="lg:sticky lg:top-0">
          <CardContent className="space-y-5">
            <dl className="grid grid-cols-2 gap-4 tabular-nums">
              <div>
                <dt className="text-xs text-muted-foreground">Questions</dt>
                <dd className="text-xl font-semibold">{questions.length}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Total points</dt>
                <dd className="text-xl font-semibold">{totalPoints}</dd>
              </div>
            </dl>
            {canManage && (
              <Button onClick={handleSave} disabled={isSaving} className="w-full">
                {isSaving && <Loader2 className="animate-spin" />}
                Save quiz
              </Button>
            )}
            {questions.length > 0 && <CandidateLivePreview questions={questions} />}
          </CardContent>
        </Card>
      </div>

      <ImportFromBankDialog
        open={bankImportOpen}
        onOpenChange={setBankImportOpen}
        onImport={handleImportFromBank}
      />

      <GoogleFormImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        description="The questions are added at the end of this quiz, and saved right away."
        onImport={handleGoogleImport}
        isImporting={importMutation.isPending}
      />
    </div>
  );
}
