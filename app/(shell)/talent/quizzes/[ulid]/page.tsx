"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Upload, Database, Loader2 } from "lucide-react";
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
import { Button } from "@/components/ui/button";

import { useQuizDetails, useSaveQuizQuestions } from "../hooks/use-quizzes";
import { Question, Option } from "../../types/quiz";

// Components built in Part 1 & Part 2
import { QuestionCard, QuestionWithTempIdOptions } from "./components/question-card";
import { ControlPanel } from "./components/control-panel";
import { CandidateLivePreview } from "./components/candidate-live-preview";
import { ImportFromBankDialog } from "./components/import-from-bank-dialog";
import { QuizGoogleImportDialog } from "./components/quiz-google-import-dialog";

export default function QuizWorkbenchPage() {
  const params = useParams();
  const router = useRouter();
  const ulid = params?.ulid as string;

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Quizzes", href: "/talent/quizzes" },
    { label: "Configure Questions" },
  ]);

  // Queries & Mutations
  const { data: quiz, isLoading, refetch } = useQuizDetails(ulid);
  const saveQuestionsMutation = useSaveQuizQuestions();

  // Local workbench state
  const [questions, setQuestions] = useState<QuestionWithTempIdOptions[]>([]);
  const [importOpen, setImportOpen] = useState(false);
  const [bankImportOpen, setBankImportOpen] = useState(false);
  const [prevQuizId, setPrevQuizId] = useState<string | null>(null);

  const saving = saveQuestionsMutation.isPending;
  const generateTempId = () => Math.random().toString(36).substring(2, 9);

  // Populate local state when quiz loads (during rendering to avoid cascading useEffect warnings)
  if (quiz && quiz.ulid !== prevQuizId) {
    setPrevQuizId(quiz.ulid);
    const loaded = (quiz.questions || []).map((q: any) => ({
      ...q,
      options: (q.options || []).map((o: any) => ({
        ...o,
        tempId: o.ulid || o.id?.toString() || generateTempId(),
      })),
    }));
    setQuestions(loaded);
  }

  // Handlers for Question Manipulation
  const handleAddQuestion = () => {
    const newQ: QuestionWithTempIdOptions = {
      question_text: "",
      question_type: "single_choice",
      points: 1,
      options: [
        { option_text: "Option A", is_correct: true, tempId: generateTempId() },
        { option_text: "Option B", is_correct: false, tempId: generateTempId() },
      ],
    };
    setQuestions([...questions, newQ]);
  };

  const handleRemoveQuestion = (qIdx: number) => {
    setQuestions(questions.filter((_, idx) => idx !== qIdx));
  };

  const handleQuestionChange = (qIdx: number, field: keyof Question, value: any) => {
    const updated = [...questions];
    if (field === "question_type" && value === "text") {
      updated[qIdx] = { ...updated[qIdx], [field]: value, options: [] };
    } else if (
      field === "question_type" &&
      value !== "text" &&
      (!updated[qIdx].options || updated[qIdx].options.length === 0)
    ) {
      updated[qIdx] = {
        ...updated[qIdx],
        [field]: value,
        options: [
          { option_text: "Option A", is_correct: true, tempId: generateTempId() },
          { option_text: "Option B", is_correct: false, tempId: generateTempId() },
        ],
      };
    } else {
      updated[qIdx] = { ...updated[qIdx], [field]: value } as any;
    }
    setQuestions(updated);
  };

  // Handlers for Choice Options Manipulation
  const handleAddOption = (qIdx: number) => {
    const updated = [...questions];
    if (!updated[qIdx].options) updated[qIdx].options = [];
    updated[qIdx].options.push({ option_text: "", is_correct: false, tempId: generateTempId() });
    setQuestions(updated);
  };

  const handleRemoveOption = (qIdx: number, oIdx: number) => {
    const updated = [...questions];
    updated[qIdx].options = updated[qIdx].options.filter((_, idx) => idx !== oIdx);
    setQuestions(updated);
  };

  const handleOptionChange = (qIdx: number, oIdx: number, field: keyof Option, value: any) => {
    const updated = [...questions];
    const question = updated[qIdx];

    if (field === "is_correct" && question.question_type === "single_choice") {
      question.options = question.options.map((opt, idx) => ({
        ...opt,
        is_correct: idx === oIdx ? value : false,
      }));
    } else {
      question.options[oIdx] = { ...question.options[oIdx], [field]: value };
    }
    setQuestions(updated);
  };

  // Question Ordering
  const moveQuestion = (index: number, direction: "up" | "down") => {
    const nextIndex = direction === "up" ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= questions.length) return;
    const updated = [...questions];
    const temp = updated[index];
    updated[index] = updated[nextIndex];
    updated[nextIndex] = temp;
    setQuestions(updated);
  };

  // DnD Sensors for Choice Ordering
  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleOptionsDragEnd = (qIdx: number, event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const updated = [...questions];
      const question = updated[qIdx];
      const oldIndex = question.options.findIndex(
        (opt) => (opt.tempId || opt.ulid || opt.id?.toString() || `opt_${qIdx}_${question.options.indexOf(opt)}`) === active.id
      );
      const newIndex = question.options.findIndex(
        (opt) => (opt.tempId || opt.ulid || opt.id?.toString() || `opt_${qIdx}_${question.options.indexOf(opt)}`) === over.id
      );

      if (oldIndex !== -1 && newIndex !== -1) {
        question.options = arrayMove(question.options, oldIndex, newIndex);
        setQuestions(updated);
      }
    }
  };

  const handleImportFromBank = (newQuestions: Question[]) => {
    const hydrated = newQuestions.map((q) => ({
      ...q,
      options: (q.options || []).map((o) => ({
        ...o,
        tempId: o.ulid || o.id?.toString() || generateTempId(),
      })),
    }));
    setQuestions([...questions, ...hydrated]);
    toast.success(`${newQuestions.length} questions appended to your setup. Click Save to commit.`);
  };

  const handleSave = () => {
    // Validate question structures before submitting
    for (const [idx, q] of questions.entries()) {
      if (!q.question_text.trim()) {
        toast.error(`Question ${idx + 1} has empty text.`);
        return;
      }
      if (q.question_type !== "text") {
        if (!q.options || q.options.length < 2) {
          toast.error(`Question ${idx + 1} must have at least 2 choices.`);
          return;
        }
        if (!q.options.some((opt) => opt.is_correct)) {
          toast.error(`Question ${idx + 1} needs at least 1 marked correct answer.`);
          return;
        }
      }
    }

    saveQuestionsMutation.mutate(
      { ulid, questions },
      {
        onSuccess: () => refetch(),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-20 bg-background border border-border/60 max-w-2xl mx-auto mt-12 shadow-xs">
        <h2 className="text-lg font-semibold text-foreground mb-4">Quiz Model Not Found</h2>
        <Button variant="outline" onClick={() => router.push("/talent/quizzes")}>
          Back to Quizzes
        </Button>
      </div>
    );
  }

  const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      
      {/* Header & Controls Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-border/50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/talent/quizzes")}
          className="gap-1.5 self-start"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Quizzes
        </Button>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setBankImportOpen(true)}
            className="gap-1.5 text-blue-600 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/10"
          >
            <Database className="h-4 w-4" /> Import from Bank
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setImportOpen(true)}
            className="gap-1.5 text-purple-600 dark:text-purple-400 border-purple-500/20 hover:bg-purple-500/10"
          >
            <Upload className="h-4 w-4" /> Import Google Form
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleAddQuestion}
            className="gap-1.5 text-green-600 dark:text-green-400 border-green-500/20 hover:bg-green-500/10"
          >
            <Plus className="h-4 w-4" /> Add Question
          </Button>
        </div>
      </div>

      {/* Title Block */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">{quiz.title}</h1>
        <p className="text-muted-foreground text-sm">
          {quiz.description || "Manage quiz items, mark correct responses, and reorder positions."}
        </p>
      </div>

      {/* Main Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Workbench Editor */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {questions.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border/80 bg-muted/10">
              <p className="text-muted-foreground text-sm mb-4">No questions added yet.</p>
              <Button onClick={handleAddQuestion} size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" /> Add First Question
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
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
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Sticky Stats, Control Panel & Live Preview */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-20">
          <ControlPanel
            questionsCount={questions.length}
            totalPoints={totalPoints}
            handleSave={handleSave}
            saving={saving}
          />
          <CandidateLivePreview questions={questions} />
        </div>

      </div>

      {/* DIALOGS */}
      <ImportFromBankDialog
        open={bankImportOpen}
        onOpenChange={setBankImportOpen}
        onImport={handleImportFromBank}
      />

      <QuizGoogleImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        quizUlid={ulid}
      />

    </div>
  );
}