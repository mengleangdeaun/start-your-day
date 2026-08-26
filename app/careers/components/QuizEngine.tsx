"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Check, Clock, AlertTriangle, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { useQuizSession, useStartQuiz, useSubmitQuiz } from "../hooks/useQuizEngine";
import QuizEngineSkeleton from "./skeletons/QuizEngineSkeleton";
import { useTranslation } from "@/lib/i18n/use-translation";

interface QuizEngineProps {
  token: string;
}

export function QuizEngine({ token }: QuizEngineProps) {
  const { t } = useTranslation();
  const { data: sessionData, isLoading, isError } = useQuizSession(token);
  const startQuizMutation = useStartQuiz(token);
  const submitQuizMutation = useSubmitQuiz(token);

  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, { selected_options?: number[]; text_answer?: string }>>({});

  const [submitResult, setSubmitResult] = useState<{ candidate_ulid?: string; bot_username?: string } | null>(null);

  const candidateUlid = submitResult?.candidate_ulid || sessionData?.candidate_ulid || null;
  const botUsername = submitResult?.bot_username || sessionData?.bot_username || "scchiring_bot";

  // Timer states
  const [timeRemaining, setTimeRemaining] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const quizData = sessionData?.quiz;

  // Sync initial quiz state during render when sessionData loads (React 19 pattern to avoid cascading render effects)
  const [prevSessionData, setPrevSessionData] = useState<typeof sessionData | null>(null);

  if (sessionData && sessionData !== prevSessionData) {
    setPrevSessionData(sessionData);

    if (sessionData.started_at) {
      setStarted(true);
      const startedTime = new Date(sessionData.started_at).getTime();
      const elapsed = Math.floor((Date.now() - startedTime) / 1000);
      const remaining = Math.max(0, (sessionData.quiz?.duration || 0) - elapsed);
      setTimeRemaining(remaining);
    } else if (sessionData.quiz?.duration) {
      setTimeRemaining(sessionData.quiz.duration);
    }
  }

  const buildPayload = () => {
    if (!quizData) return [];
    return quizData.questions.map((q) => {
      const ans = answers[q.id] || {};
      return {
        question_id: q.id,
        selected_options: ans.selected_options || [],
        text_answer: ans.text_answer || "",
      };
    });
  };

  const handleSubmit = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const payload = buildPayload();

    try {
      const res = await submitQuizMutation.mutateAsync(payload);
      if (res) setSubmitResult(res);
      setCompleted(true);
      toast.success(t("careers.apply.quizSection.submittedSuccess"));
    } catch (err: any) {
      toast.error(err.message || t("careers.apply.quizSection.submitError"));
    }
  };

  const handleAutoSubmit = async (reasonMessage?: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (reasonMessage) toast.warning(reasonMessage, { duration: 5000 });

    const payload = buildPayload();
    try {
      const res = await submitQuizMutation.mutateAsync(payload);
      if (res) setSubmitResult(res);
      setCompleted(true);
    } catch {
      setCompleted(true);
    }
  };

  // Main Quiz Timer Interval
  useEffect(() => {
    if (started && !completed && quizData) {
      timerRef.current = setInterval(() => {
        // Main exam timer decrement
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleAutoSubmit(t("careers.apply.quizSection.timeExpired"));
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, completed, quizData, t]);

  const handleStart = async () => {
    try {
      await startQuizMutation.mutateAsync();
      setStarted(true);
      if (quizData?.duration) setTimeRemaining(quizData.duration);
    } catch (err: any) {
      toast.error(err.message || t("careers.apply.quizSection.startError"));
    }
  };

  const handleSelectOption = (questionId: number, optionId: number, type: string) => {
    const currentAns = answers[questionId] || {};
    let selectedOptions = currentAns.selected_options || [];

    if (type === "single_choice") {
      selectedOptions = [optionId];
    } else {
      if (selectedOptions.includes(optionId)) {
        selectedOptions = selectedOptions.filter((id) => id !== optionId);
      } else {
        selectedOptions = [...selectedOptions, optionId];
      }
    }

    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...currentAns, selected_options: selectedOptions },
    }));
  };

  const handleTextChange = (questionId: number, text: string) => {
    const currentAns = answers[questionId] || {};
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...currentAns, text_answer: text },
    }));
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

  if (isLoading) return <QuizEngineSkeleton />;

  if (isError || !sessionData || !quizData) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center border border-border bg-card p-8 space-y-4">
        <AlertTriangle className="h-10 w-10 text-muted-foreground mx-auto" />
        <h2 className="text-lg font-bold text-foreground">{t("careers.apply.quizSection.invalidSession")}</h2>
        <p className="text-xs text-muted-foreground">
          {t("careers.apply.quizSection.invalidSessionDesc")}
        </p>
        <Link
          href="/careers"
          className={cn(buttonVariants({ variant: "default", size: "sm" }), "text-xs")}
        >
          {t("careers.apply.success.backHome")}
        </Link>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 space-y-6">
        <div className="p-8 border border-border bg-card text-center space-y-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mx-auto">
            <Check className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-foreground">{t("careers.apply.success.title")}</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t("careers.apply.success.description")}
            </p>
          </div>

          {candidateUlid && (
            <div className="p-4 border border-sky-500/30 bg-sky-500/10 text-left space-y-3">
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
                <Send className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {t("careers.apply.telegramUpdates.title")}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t("careers.apply.telegramUpdates.description")}
              </p>
              <a
                href={`https://t.me/${botUsername}?start=cand_${candidateUlid}`}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: "default", size: "sm" }), "w-full text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white")}
              >
                {t("careers.apply.telegramUpdates.linkButton")}
              </a>
            </div>
          )}

          <Link
            href="/careers"
            className={cn(buttonVariants({ variant: "default" }), "w-full text-xs font-semibold")}
          >
            {t("careers.apply.success.backHome")}
          </Link>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8 space-y-6">
        <div className="p-6 border border-border bg-card space-y-4">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-extrabold text-foreground">{quizData.title}</h1>
            <p className="text-xs text-muted-foreground">{t("careers.apply.quizSection.title")}</p>
          </div>

          <div className="p-4 border border-border bg-muted/20 text-xs space-y-2 text-muted-foreground">
            <div className="font-bold text-foreground uppercase tracking-wider text-[11px]">{t("careers.apply.quizSection.specifications")}</div>
            <p>• {t("careers.apply.quizSection.questionsCount", { count: quizData.questions.length })}</p>
            <p>• {t("careers.apply.quizSection.timerMode")} <strong>{quizData.timer_type === "overall" ? t("careers.apply.quizSection.overallTimer") : t("careers.apply.quizSection.perQuestionTimer")}</strong></p>
            {quizData.duration > 0 && <p>• {t("careers.apply.quizSection.timeLimit", { time: formatHumanDuration(quizData.duration) })}</p>}
          </div>

          <Button
            onClick={handleStart}
            disabled={startQuizMutation.isPending}
            className="w-full text-xs font-bold uppercase tracking-wider"
          >
            {startQuizMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {t("careers.apply.quizSection.startQuiz")}
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = quizData.questions[currentQuestionIndex];
  const userAns = answers[currentQuestion.id] || {};
  const selectedOptions = userAns.selected_options || [];

  return (
    <div className="mx-auto max-w-xl px-4 py-8 space-y-6">
      {/* Header & Timer Bar */}
      <div className="p-4 border border-border bg-card flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-xs font-bold text-foreground">
            {t("careers.apply.quizSection.questionCount", { current: currentQuestionIndex + 1, total: quizData.questions.length })}
          </span>
        </div>

        {quizData.duration > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-muted border border-border text-foreground font-mono text-sm font-semibold">
            <Clock className="h-4 w-4 text-muted-foreground" />
            {formatTime(timeRemaining)}
          </div>
        )}
      </div>

      {/* Question Card */}
      <div className="p-6 border border-border bg-card space-y-6">
        <h2 className="text-sm font-semibold text-foreground leading-relaxed">
          {currentQuestion.question_text}
        </h2>

        {currentQuestion.question_type !== "text" ? (
          <div className="space-y-2.5">
            {currentQuestion.options.map((option) => {
              const isSelected = selectedOptions.includes(option.id);
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectOption(currentQuestion.id, option.id, currentQuestion.question_type)}
                  className={cn(
                    "w-full text-left px-4 py-3 border transition-all text-xs font-medium flex items-center gap-3 cursor-pointer",
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card border-border hover:border-foreground text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "w-4 h-4 flex items-center justify-center border text-[9px]",
                      currentQuestion.question_type === "single_choice" ? "rounded-full" : "rounded-none",
                      isSelected ? "border-primary-foreground" : "border-muted-foreground"
                    )}
                  >
                    {isSelected && "✓"}
                  </span>
                  {option.option_text}
                </button>
              );
            })}
          </div>
        ) : (
          <Textarea
            rows={5}
            value={userAns.text_answer || ""}
            onChange={(e) => handleTextChange(currentQuestion.id, e.target.value)}
            placeholder={t("careers.apply.quizSection.textPlaceholder")}
            className="text-base sm:text-xs"
          />
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
          className="text-xs"
        >
          {t("careers.apply.quizSection.previousQuestion")}
        </Button>

        {currentQuestionIndex < quizData.questions.length - 1 ? (
          <Button
            onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
            className="text-xs font-bold"
          >
            {t("careers.apply.quizSection.nextQuestion")}
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={submitQuizMutation.isPending}
            className="text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            {submitQuizMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {t("careers.apply.quizSection.finishQuiz")}
          </Button>
        )}
      </div>
    </div>
  );
}
