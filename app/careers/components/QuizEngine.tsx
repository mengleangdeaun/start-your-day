"use client";

import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { AlertTriangle, Clock, ListChecks, Loader2, Timer } from "lucide-react";
import { toast } from "sonner";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { useQuizProgress, useQuizSession, useStartQuiz, useSubmitQuiz } from "../hooks/useQuizEngine";
import { QuizAnswer, QuizSubmitResponse } from "../types";
import { EmptyState } from "./EmptyState";
import { SuccessPanel } from "./SuccessPanel";
import QuizEngineSkeleton from "./skeletons/QuizEngineSkeleton";
import { useTranslation } from "@/lib/i18n/use-translation";

interface QuizEngineProps {
  token: string;
}

export function QuizEngine({ token }: QuizEngineProps) {
  const { t } = useTranslation();
  const { data: sessionData, isLoading, isError, isFetching, refetch } = useQuizSession(token);
  const startQuizMutation = useStartQuiz(token);
  const submitQuizMutation = useSubmitQuiz(token);
  const { progress, setProgress, clearProgress } = useQuizProgress(token);
  const { answers } = progress;

  const [submitResult, setSubmitResult] = useState<QuizSubmitResponse | null>(null);
  const [closed, setClosed] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const candidateUlid = submitResult?.candidate_ulid || sessionData?.candidate_ulid || null;
  const botUsername = submitResult?.bot_username || sessionData?.bot_username || "scchiring_bot";

  const quizData = sessionData?.quiz;
  const questions = quizData?.questions ?? [];
  const lastIndex = questions.length - 1;
  const currentQuestionIndex = Math.max(0, Math.min(progress.index, lastIndex));
  const perQuestion = quizData?.timer_type === "per_question";

  // The timer counts to a fixed moment, so a sleeping phone or background tab can't slow it down
  const startedAt = sessionData?.startedAt ?? null;
  const limitMs = (quizData?.duration ?? 0) * 1000;
  const timerStart = (perQuestion && progress.questionStartedAt) || startedAt;
  const deadline = timerStart && limitMs > 0 ? timerStart + limitMs : null;
  const [now, setNow] = useState(() => Date.now());
  const timeRemaining = deadline
    ? Math.ceil(Math.max(0, Math.min(limitMs, deadline - now)) / 1000)
    : 0;
  const timeUp = deadline !== null && now >= deadline;
  const autoSubmitted = useRef(false);

  const isAnswered = (questionId: number) => {
    const answer = answers[questionId];
    return Boolean(answer?.selected_options?.length || answer?.text_answer?.trim());
  };
  const unanswered = questions.filter((q) => !isAnswered(q.id)).length;

  const goTo = (index: number) => {
    setProgress((prev) => ({ ...prev, index, questionStartedAt: perQuestion ? Date.now() : null }));
    setNow(Date.now());
  };

  const handleSubmit = async () => {
    setConfirmOpen(false);
    try {
      const result = await submitQuizMutation.mutateAsync(
        questions.map((q) => ({
          question_id: q.id,
          selected_options: answers[q.id]?.selected_options ?? [],
          text_answer: answers[q.id]?.text_answer ?? "",
        })),
      );
      clearProgress();
      setSubmitResult(result ?? {});
      toast.success(t("careers.apply.quizSection.submittedSuccess"));
    } catch (error) {
      const status = (error as { status?: number }).status;
      // The CRM has closed this test: the time ran out, or an earlier try did arrive
      if (status === 400 || status === 403) {
        clearProgress();
        setClosed(true);
      } else {
        toast.error(t("careers.apply.quizSection.submitError"));
      }
    }
  };

  const onTick = useEffectEvent(() => {
    const current = Date.now();
    setNow(current);
    if (deadline === null || current < deadline) return;

    if (perQuestion && currentQuestionIndex < lastIndex) {
      goTo(currentQuestionIndex + 1);
    } else if (!autoSubmitted.current && !submitQuizMutation.isPending) {
      autoSubmitted.current = true;
      toast.warning(t("careers.apply.quizSection.timeExpired"), { duration: 5000 });
      handleSubmit();
    }
  });

  const ticking = deadline !== null && !submitResult && !closed;
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => onTick(), 1000);
    return () => clearInterval(timer);
  }, [ticking]);

  const handleStart = async () => {
    try {
      await startQuizMutation.mutateAsync();
      setNow(Date.now());
    } catch {
      toast.error(t("careers.apply.quizSection.startError"));
    }
  };

  const handleFinish = () => {
    // A quiz timed per question has no way back, so there is nothing to ask
    if (unanswered > 0 && !perQuestion) setConfirmOpen(true);
    else handleSubmit();
  };

  const setAnswer = (questionId: number, answer: QuizAnswer) =>
    setProgress((prev) => ({ ...prev, answers: { ...prev.answers, [questionId]: answer } }));

  const handleSelectOption = (questionId: number, optionId: number, many: boolean) => {
    const selected = answers[questionId]?.selected_options ?? [];
    setAnswer(questionId, {
      selected_options:
        !many
          ? [optionId]
          : selected.includes(optionId)
            ? selected.filter((id) => id !== optionId)
            : [...selected, optionId],
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const formatHumanDuration = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const parts: string[] = [];
    if (hours > 0) {
      parts.push(`${hours} ${hours > 1 ? t("careers.apply.quizSection.hours") : t("careers.apply.quizSection.hour")}`);
    }
    if (minutes > 0) {
      parts.push(`${minutes} ${minutes > 1 ? t("careers.apply.quizSection.minutes") : t("careers.apply.quizSection.minute")}`);
    }
    if (seconds > 0 || parts.length === 0) {
      parts.push(`${seconds} ${seconds > 1 ? t("careers.apply.quizSection.seconds") : t("careers.apply.quizSection.second")}`);
    }

    return parts.join(" ");
  };

  if (submitResult) return <SuccessPanel candidateUlid={candidateUlid} botUsername={botUsername} />;

  if (isLoading) return <QuizEngineSkeleton />;

  if (closed || !sessionData || !quizData || questions.length === 0) {
    const canRetry = isError && !closed;
    const [title, description] = closed
      ? ["closedTitle", "closedDesc"]
      : canRetry
        ? ["loadError", "loadErrorDesc"]
        : ["invalidSession", "invalidSessionDesc"];

    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <EmptyState
          icon={<AlertTriangle className="size-8" />}
          title={t(`careers.apply.quizSection.${title}`)}
          description={t(`careers.apply.quizSection.${description}`)}
          actionText={t(
            !canRetry
              ? "careers.apply.success.backHome"
              : isFetching
                ? "common.loading"
                : "common.retry"
          )}
          onAction={canRetry ? () => refetch() : undefined}
        />
      </div>
    );
  }

  if (!startedAt) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
        <div className="space-y-6 rounded-xl bg-card p-5 text-sm sm:p-6">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-balance">{quizData.title}</h1>
            <p className="text-muted-foreground">{t("careers.apply.quizSection.title")}</p>
          </div>

          <ul className="space-y-2.5 rounded-lg bg-muted p-4">
            <li className="flex items-center gap-2">
              <ListChecks aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              {t("careers.apply.quizSection.questionsCount", { count: questions.length })}
            </li>
            {limitMs > 0 && (
              <>
                <li className="flex items-center gap-2">
                  <Clock aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  {t("careers.apply.quizSection.timeLimit", { time: formatHumanDuration(limitMs / 1000) })}
                </li>
                <li className="flex items-center gap-2">
                  <Timer aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  {t("careers.apply.quizSection.timerMode")}{" "}
                  {t(`careers.apply.quizSection.${perQuestion ? "perQuestionTimer" : "overallTimer"}`)}
                </li>
              </>
            )}
          </ul>

          <Button onClick={handleStart} disabled={startQuizMutation.isPending} className="w-full">
            {startQuizMutation.isPending && <Loader2 className="animate-spin" />}
            {t("careers.apply.quizSection.startQuiz")}
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion.id] ?? {};
  const many = currentQuestion.question_type === "multiple_choice";
  const locked = timeUp || submitQuizMutation.isPending;
  const answered = questions.length - unanswered;
  // The last minute, or the last quarter of a short limit
  const hurry = timeRemaining <= Math.min(60, limitMs / 4000);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <div className="space-y-3">
        <div className="flex min-h-8 items-center justify-between gap-4">
          <p aria-live="polite" className="text-sm font-medium tabular-nums">
            {t("careers.apply.quizSection.questionCount", {
              current: currentQuestionIndex + 1,
              total: questions.length,
            })}
          </p>
          {deadline !== null && (
            <div
              role="timer"
              aria-label={t("careers.apply.quizSection.timeRemaining")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg bg-card px-3 py-1 text-sm font-semibold tabular-nums",
                hurry && "bg-destructive-soft text-destructive"
              )}
            >
              <Clock aria-hidden className="size-4" />
              {formatTime(timeRemaining)}
            </div>
          )}
        </div>
        <div
          role="progressbar"
          aria-label={t("careers.apply.quizSection.answered")}
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={answered}
          className="h-1 overflow-hidden rounded-full bg-secondary"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${(answered / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {timeUp && submitQuizMutation.isError && (
        <Alert variant="destructive">
          <p>{t("careers.apply.quizSection.notSent")}</p>
          <Button size="sm" onClick={handleSubmit} className="mt-3">
            {t("careers.apply.quizSection.sendAgain")}
          </Button>
        </Alert>
      )}

      <div className="space-y-5 rounded-xl bg-card p-5 sm:p-6">
        <div className="space-y-1">
          <h1 id="question" className="text-base font-semibold wrap-break-word whitespace-pre-line">
            {currentQuestion.question_text}
          </h1>
          {many && (
            <p className="text-sm text-muted-foreground">{t("careers.apply.quizSection.chooseMany")}</p>
          )}
        </div>

        {currentQuestion.question_type === "text" ? (
          <Textarea
            aria-labelledby="question"
            value={currentAnswer.text_answer ?? ""}
            onChange={(e) => setAnswer(currentQuestion.id, { text_answer: e.target.value })}
            maxLength={10000}
            disabled={locked}
            placeholder={t("careers.apply.quizSection.textPlaceholder")}
            className="min-h-36"
          />
        ) : (
          <div role={many ? "group" : "radiogroup"} aria-labelledby="question" className="space-y-2">
            {currentQuestion.options.map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-input p-3.5 text-sm transition-colors duration-120 hover:border-muted-foreground has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:opacity-60"
              >
                <input
                  type={many ? "checkbox" : "radio"}
                  name={`question-${currentQuestion.id}`}
                  checked={currentAnswer.selected_options?.includes(option.id) ?? false}
                  disabled={locked}
                  onChange={() => handleSelectOption(currentQuestion.id, option.id, many)}
                  className="mt-0.5 size-4.5 shrink-0 accent-primary outline-none"
                />
                <span className="min-w-0 wrap-break-word">{option.option_text}</span>
              </label>
            ))}
          </div>
        )}

        <div className="flex justify-between gap-3 border-t pt-5">
          {perQuestion ? (
            <span />
          ) : (
            <Button
              variant="secondary"
              onClick={() => goTo(currentQuestionIndex - 1)}
              disabled={currentQuestionIndex === 0}
            >
              {t("careers.apply.quizSection.previousQuestion")}
            </Button>
          )}

          {currentQuestionIndex < lastIndex ? (
            <Button
              key="next"
              variant={locked ? "secondary" : "default"}
              onClick={() => goTo(currentQuestionIndex + 1)}
            >
              {t("careers.apply.quizSection.nextQuestion")}
            </Button>
          ) : (
            <Button key="finish" onClick={handleFinish} disabled={locked}>
              {submitQuizMutation.isPending && <Loader2 className="animate-spin" />}
              {t("careers.apply.quizSection.finishQuiz")}
            </Button>
          )}
        </div>
      </div>

      {/* A quiz timed per question can't go back */}
      {!perQuestion && questions.length > 1 && (
        <ol className="flex flex-wrap gap-2">
          {questions.map((question, index) => {
            const done = isAnswered(question.id);
            return (
              <li key={question.id}>
                <Button
                  variant="secondary"
                  size="icon"
                  aria-current={index === currentQuestionIndex ? "step" : undefined}
                  aria-label={`${t("careers.apply.quizSection.questionCount", {
                    current: index + 1,
                    total: questions.length,
                  })}${done ? `, ${t("careers.apply.quizSection.answered")}` : ""}`}
                  onClick={() => goTo(index)}
                  className={cn(
                    "border border-transparent bg-card text-muted-foreground tabular-nums aria-[current=step]:border-primary",
                    done && "bg-sidebar-active text-sidebar-active-foreground"
                  )}
                >
                  {index + 1}
                </Button>
              </li>
            );
          })}
        </ol>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("careers.apply.quizSection.unansweredTitle")}</DialogTitle>
            <DialogDescription>
              {t("careers.apply.quizSection.unansweredDesc", { count: unanswered, total: questions.length })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              {t("careers.apply.quizSection.keepAnswering")}
            </Button>
            <Button onClick={handleSubmit}>{t("careers.apply.quizSection.finishQuiz")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
