"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QuizSessionResponse } from "../types";
import {
  getQuizByTokenAction,
  startQuizAction,
  submitQuizAction,
} from "@/app/actions/career-actions";

/**
 * Validates and fetches quiz session details by token.
 */
export const useQuizSession = (token: string | undefined) => {
  return useQuery<QuizSessionResponse>({
    queryKey: ["public_quiz_session", token],
    queryFn: async () => {
      if (!token) throw new Error("Quiz token is required");
      const res = await getQuizByTokenAction(token);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: Boolean(token),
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["public_quiz_session", token] });
    },
  });
};

/**
 * Mutation to submit graded quiz answers.
 */
export const useSubmitQuiz = (token: string) => {
  return useMutation<any, Error, any[]>({
    mutationFn: async (answers: any[]) => {
      const res = await submitQuizAction(token, answers);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
};
