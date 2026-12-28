import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getQuestionBankAction,
  getQuestionBankMetadataAction,
  createBankQuestionAction,
  updateBankQuestionAction,
  deleteBankQuestionAction,
  importBankQuestionsAction,
} from "@/app/actions/quiz-actions";
import { QuestionBankQueryParams, BankQuestionPayload } from "../../types/quiz";

export function useQuestionBank(
  params: QuestionBankQueryParams,
  options?: { placeholderData: typeof keepPreviousData }
) {
  return useQuery({
    ...options,
    queryKey: ["question-bank", params],
    queryFn: async () => {
      const res = await getQuestionBankAction(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export function useQuestionBankMetadata() {
  return useQuery({
    queryKey: ["question-bank-metadata"],
    queryFn: async () => {
      const res = await getQuestionBankMetadataAction();
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    staleTime: 5 * 60 * 1000, // Cache metadata for 5 minutes
  });
}

export function useCreateBankQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BankQuestionPayload) => {
      const res = await createBankQuestionAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["question-bank"] });
      queryClient.invalidateQueries({ queryKey: ["question-bank-metadata"] });
      toast.success("Question created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create question");
    },
  });
}

export function useUpdateBankQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ulid, payload }: { ulid: string; payload: BankQuestionPayload }) => {
      const res = await updateBankQuestionAction(ulid, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["question-bank"] });
      queryClient.invalidateQueries({ queryKey: ["question-bank-metadata"] });
      toast.success("Question updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update question");
    },
  });
}

export function useDeleteBankQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteBankQuestionAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["question-bank"] });
      queryClient.invalidateQueries({ queryKey: ["question-bank-metadata"] });
      toast.success("Question deleted successfully from bank.");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete question");
    },
  });
}

export function useImportBankQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await importBankQuestionsAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["question-bank"] });
      queryClient.invalidateQueries({ queryKey: ["question-bank-metadata"] });
      const importedCount = data?.imported_count ?? (Array.isArray(data) ? data.length : 0);
      const skippedCount = data?.skipped_count ?? 0;

      if (skippedCount > 0) {
        toast.info(
          `Import finished: ${importedCount} imported, ${skippedCount} skipped as duplicate(s).`
        );
      } else {
        toast.success(`Successfully imported ${importedCount} question(s).`);
      }
    },
    onError: (error: any) => {
      toast.error(error.message || "Import failed. Please check JSON layout parameters.");
    },
  });
}