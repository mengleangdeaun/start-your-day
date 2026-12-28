import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getQuizzesAction,
  getQuizTypesAction,
  getQuizDetailsAction,
  createQuizAction,
  updateQuizAction,
  deleteQuizAction,
  saveQuizQuestionsAction,
  importQuizQuestionsAction,
} from "@/app/actions/quiz-actions";
import { QuizQueryParams, QuizPayload, QuizType, Question } from "../../types/quiz";

export function useQuizzes(params: QuizQueryParams) {
  return useQuery({
    queryKey: ["quizzes", params],
    queryFn: async () => {
      const res = await getQuizzesAction(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export function useQuizTypes() {
  return useQuery<QuizType[]>({
    queryKey: ["quiz-types"],
    queryFn: async () => {
      const res = await getQuizTypesAction({ all: true });
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
  });
}

export function useQuizDetails(ulid: string) {
  return useQuery({
    queryKey: ["quiz-details", ulid],
    queryFn: async () => {
      const res = await getQuizDetailsAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!ulid,
    // The builder copies this once and saves the whole list, so it must never start from an old copy
    gcTime: 0,
  });
}

export function useCreateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: QuizPayload) => {
      const res = await createQuizAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      toast.success("Quiz created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create quiz");
    },
  });
}

export function useUpdateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ulid, payload }: { ulid: string; payload: QuizPayload }) => {
      const res = await updateQuizAction(ulid, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      queryClient.invalidateQueries({ queryKey: ["quiz-details", data?.ulid] });
      toast.success("Quiz updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update quiz");
    },
  });
}

export function useDeleteQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteQuizAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      toast.success("Quiz deleted successfully.");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete quiz");
    },
  });
}

export function useSaveQuizQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ulid, questions }: { ulid: string; questions: Question[] }) => {
      const res = await saveQuizQuestionsAction(ulid, questions);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      queryClient.invalidateQueries({ queryKey: ["quiz-details", data?.ulid] });
      toast.success("Quiz questions saved successfully.");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save quiz questions.");
    },
  });
}

export function useImportQuizQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ulid, questions }: { ulid: string; questions: any[] }) => {
      const res = await importQuizQuestionsAction(ulid, questions);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      queryClient.invalidateQueries({ queryKey: ["quiz-details", data?.ulid] });
      toast.success("Questions imported successfully.");
    },
    onError: (error: any) => {
      toast.error(error.message || "Import failed. Please check JSON layout parameters.");
    },
  });
}