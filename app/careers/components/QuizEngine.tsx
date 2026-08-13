"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Check, Clock, AlertTriangle, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

  // Proctoring states
  const [agreed, setAgreed] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [disqualified, setDisqualified] = useState(false);
  const [disqualificationReason, setDisqualificationReason] = useState("");
  const [idleTimeRemaining, setIdleTimeRemaining] = useState(180);
  const [showIdleWarning, setShowIdleWarning] = useState(false);
  const lastWarningTimeRef = useRef<number>(0);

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
      toast.success("Test submitted successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit quiz");
    }
  };

  const handleAutoSubmit = async (
    reasonMessage: string,
    isIdle = false,
    isDisqualified = false
  ) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (reasonMessage) toast.warning(reasonMessage, { duration: 5000 });

    const payload = buildPayload();
    try {
      const res = await submitQuizMutation.mutateAsync(payload);
      if (res) setSubmitResult(res);

      if (isDisqualified) setDisqualified(true);
      else setCompleted(true);
    } catch {
      if (isDisqualified) setDisqualified(true);
      else setCompleted(true);
    }
  };

  // Main Quiz & Inactivity Timer Interval
  useEffect(() => {
    if (started && !completed && !disqualified && quizData) {
      timerRef.current = setInterval(() => {
        // Main exam timer decrement
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleAutoSubmit("Time expired! Submitting answers automatically...");
            return 0;
          }
          return prev - 1;
        });

        // Inactivity (idle) timer decrement
        setIdleTimeRemaining((prev) => {
          const nextVal = prev - 1;
          if (nextVal <= 0) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleAutoSubmit("Test submitted automatically due to inactivity.", true);
            return 0;
          }
          if (nextVal <= 30) {
            setShowIdleWarning(true);
          } else {
            setShowIdleWarning(false);
          }
          return nextVal;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, completed, disqualified, quizData]);

  // Activity tracking reset
  useEffect(() => {
    if (!started || completed || disqualified) return;

    const handleResetActivity = () => {
      setIdleTimeRemaining(180);
      setShowIdleWarning(false);
    };

    window.addEventListener("mousemove", handleResetActivity);
    window.addEventListener("keydown", handleResetActivity);
    window.addEventListener("click", handleResetActivity);
    window.addEventListener("scroll", handleResetActivity);

    return () => {
      window.removeEventListener("mousemove", handleResetActivity);
      window.removeEventListener("keydown", handleResetActivity);
      window.removeEventListener("click", handleResetActivity);
      window.removeEventListener("scroll", handleResetActivity);
    };
  }, [started, completed, disqualified]);

  // Proctoring: Tab switch / focus loss tracking
  useEffect(() => {
    if (!started || completed || disqualified) return;

    const handleTabSwitch = () => {
      const now = Date.now();
      if (now - lastWarningTimeRef.current < 2000) return;
      lastWarningTimeRef.current = now;

      setTabSwitchCount((prev) => {
        const nextCount = prev + 1;
        if (nextCount >= 3) {
          setDisqualified(true);
          setDisqualificationReason("Exceeded maximum number of tab switches.");
          handleAutoSubmit("Test submitted automatically due to focus violation.", false, true);
          return nextCount;
        } else {
          toast.warning(
            `Focus Warning: Please do not leave the test screen. Attempt ${nextCount} of 3.`,
            { duration: 6000 }
          );
          return nextCount;
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        handleTabSwitch();
      }
    };

    const handleWindowBlur = () => {
      handleTabSwitch();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [started, completed, disqualified]);

  // Anti-cheating: Copy, paste, right click, shortcut blocking
  useEffect(() => {
    if (!started || completed || disqualified) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      toast.error("Right-click is disabled during the test.", { id: "context-blocked" });
    };

    const handleSelectStart = (e: Event) => {
      e.preventDefault();
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      toast.error("Copying text is disabled during the test.", { id: "copy-blocked" });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes("MAC");
      const metaOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (e.key === "F12" || e.key === "PrintScreen") {
        e.preventDefault();
        toast.error("Screenshot or Developer Tools prohibited.", { id: "inspect-blocked" });
        return;
      }

      if (metaOrCtrl) {
        const key = e.key.toLowerCase();
        if (["c", "v", "x", "p", "u", "s"].includes(key) || (e.shiftKey && key === "i")) {
          e.preventDefault();
          toast.error("Shortcut disabled during test.", { id: "shortcut-blocked" });
        }
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("selectstart", handleSelectStart);
    window.addEventListener("copy", handleCopy);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("selectstart", handleSelectStart);
      window.removeEventListener("copy", handleCopy);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [started, completed, disqualified]);

  const handleStart = async () => {
    try {
      await startQuizMutation.mutateAsync();
      setStarted(true);
      if (quizData?.duration) setTimeRemaining(quizData.duration);
    } catch (err: any) {
      toast.error(err.message || "Failed to start quiz session");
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

  if (isLoading) return <QuizEngineSkeleton />;

  if (isError || !sessionData || !quizData) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center border border-border bg-card p-8 space-y-4">
        <AlertTriangle className="h-10 w-10 text-muted-foreground mx-auto" />
        <h2 className="text-lg font-bold text-foreground">Invalid Test Session</h2>
        <p className="text-xs text-muted-foreground">
          This test session is completed, timed out, or does not exist.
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

  if (disqualified) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="p-8 border border-destructive/30 bg-destructive/10 text-center space-y-4">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-2xl font-extrabold text-foreground">Session Disqualified</h2>
          <p className="text-xs font-semibold uppercase tracking-wider text-destructive">
            Proctoring Policy Violation
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {disqualificationReason || "You left the test window or switched tabs more than 2 times."} Your answers were submitted and session closed.
          </p>
          <Link
            href="/careers"
            className={cn(buttonVariants({ variant: "outline" }), "text-xs")}
          >
            {t("careers.apply.success.backHome")}
          </Link>
        </div>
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
                  Get Application Updates via Telegram
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Connect with our HR bot to receive real-time status updates and interview schedules.
              </p>
              <a
                href={`https://t.me/${botUsername}?start=cand_${candidateUlid}`}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: "default", size: "sm" }), "w-full text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white")}
              >
                Link Telegram Bot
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
            <div className="font-bold text-foreground uppercase tracking-wider text-[11px]">Quiz Specifications:</div>
            <p>• Questions: {quizData.questions.length}</p>
            <p>• Timer Mode: <strong>{quizData.timer_type === "overall" ? "Overall Test Timer" : "Per-Question Timer"}</strong></p>
            {quizData.duration > 0 && <p>• Time Limit: {formatTime(quizData.duration)}</p>}

            <div className="font-bold text-foreground uppercase tracking-wider text-[11px] pt-2 border-t border-border/50">
              Strict Test Rules:
            </div>
            <p className="text-rose-600 dark:text-rose-400 font-semibold">• No Tab Switching: Leaving focus 3 times will auto-submit test.</p>
            <p>• Inactivity Auto-Submit: 3 minutes idle triggers auto-submit.</p>
            <p>• Anti-Copying: Copy, paste, right-click, and inspect element are disabled.</p>
          </div>

          <div className="flex items-start gap-3 select-none pt-2">
            <Checkbox
              id="agree-rules"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(Boolean(checked))}
            />
            <label htmlFor="agree-rules" className="text-xs text-muted-foreground leading-normal cursor-pointer">
              I understand the test rules and agree to take the assessment under proctored conditions.
            </label>
          </div>

          <Button
            onClick={handleStart}
            disabled={!agreed || startQuizMutation.isPending}
            className="w-full text-xs font-bold uppercase tracking-wider"
          >
            {startQuizMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Start Capacity Check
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
          <span className="text-[11px] text-rose-600 dark:text-rose-400 block font-semibold">
            Focus Warnings: {tabSwitchCount}/3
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
            placeholder="Write your explanation here..."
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

      {/* Idle Warning Modal */}
      {showIdleWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card border border-border p-6 max-w-sm w-full text-center space-y-4">
            <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto animate-pulse" />
            <h3 className="text-base font-bold text-foreground">Are you still there?</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              You have been inactive for a while. The test will auto-submit in <strong>{idleTimeRemaining}</strong> seconds.
            </p>
            <Button
              onClick={() => {
                setIdleTimeRemaining(180);
                setShowIdleWarning(false);
              }}
              className="w-full text-xs font-bold uppercase tracking-wider"
            >
              I am still here
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
