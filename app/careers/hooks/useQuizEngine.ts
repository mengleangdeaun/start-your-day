"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QuizAnswer, QuizProgress, QuizSession, QuizSubmitResponse } from "../types";
import {
  getQuizByTokenAction,
  startQuizAction,
  submitQuizAction,
} from "@/app/actions/career-actions";

const toStartedAt = (data: { started_at: string | null; elapsed_ms?: number }) =>
  data.started_at ? Date.now() - (data.elapsed_ms ?? 0) : null;

/**
 * Validates and fetches quiz session details by token. Null when the link is wrong or already used.
 */
export const useQuizSession = (token: string) => {
  return useQuery<QuizSession | null>({
    queryKey: ["public_quiz_session", token],
    queryFn: async () => {
      const res = await getQuizByTokenAction(token);
      if (res.status === 403 || res.status === 404) return null;
      if (!res.success) throw new Error(res.error);
      return { ...res.data, startedAt: toStartedAt(res.data) };
    },
    // Coming back to a finished quiz must ask the CRM again
    gcTime: 0,
  });
};

/**
 * Mutation to mark quiz session as started.
 */
export const useStartQuiz = (token: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await startQuizAction(token);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData<QuizSession | null>(
        ["public_quiz_session", token],
        (session) => session && { ...session, started_at: data.started_at, startedAt: toStartedAt(data) },
      );
    },
  });
};

/**
 * Mutation to submit graded quiz answers. The error has a status when the CRM answered.
 */
export const useSubmitQuiz = (token: string) => {
  return useMutation<
    QuizSubmitResponse,
    Error & { status?: number },
    (Required<QuizAnswer> & { question_id: number })[]
  >({
    mutationFn: async (answers) => {
      const res = await submitQuizAction(token, answers);
      if (!res.success) throw Object.assign(new Error(res.error), { status: res.status });
      return res.data;
    },
    // The CRM takes answers until 15 seconds after the time is up, so a lost connection is retried quickly
    retry: (count, error) => !error.status && count < 3,
    retryDelay: 2000,
  });
};

const EMPTY: QuizProgress = { answers: {}, index: 0, questionStartedAt: null };

/**
 * The answers so far, kept on this device so a refresh or a closed tab doesn't lose them.
 */
export const useQuizProgress = (token: string) => {
  const key = `quiz-progress:${token}`;
  const [progress, setProgress] = useState<QuizProgress>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? { ...EMPTY, ...JSON.parse(saved) } : EMPTY;
    } catch {
      return EMPTY; // On the server, or storage is blocked
    }
  });

  useEffect(() => {
    if (progress === EMPTY) return;
    try {
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {
      // Storage is blocked or full: the quiz still works without a refresh
    }
  }, [key, progress]);

  const clearProgress = () => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Nothing was saved
    }
  };

  return { progress, setProgress, clearProgress };
};
