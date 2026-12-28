import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getAssessmentsAction,
  assignAssessmentAction,
  getAssessmentDetailsAction,
  deleteAssessmentAction,
  getActiveEmployeesCompactAction,
  getBranchesAction,
  getAssessmentTypesAction,
  updateAssessmentReviewAction,
  gradeAssessmentAction,
} from "@/app/actions/talent-actions";
import { getQuizzesAction } from "@/app/actions/quiz-actions";
import { getDepartmentsAction } from "@/app/actions/training-actions";

export interface AssessmentFilters {
  search?: string;
  status?: string;
  quiz_id?: string;
  assessment_type_id?: string;
  employee_id?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  per_page?: number;
}

export function useAssessments(filters: AssessmentFilters) {
  return useQuery({
    queryKey: ["assessments", filters],
    queryFn: async () => {
      const res = await getAssessmentsAction(filters);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export function useActiveEmployeesCompact() {
  return useQuery({
    queryKey: ["active-employees-compact"],
    queryFn: async () => {
      const res = await getActiveEmployeesCompactAction();
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useBranches() {
  return useQuery({
    queryKey: ["branches-compact"],
    queryFn: async () => {
      const res = await getBranchesAction();
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: ["departments-compact"],
    queryFn: async () => {
      const res = await getDepartmentsAction();
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useQuizzes() {
  return useQuery({
    queryKey: ["quizzes", "all"],
    queryFn: async () => {
      const res = await getQuizzesAction({ all: true });
      if (!res.success) throw new Error(res.error);
      return res.data?.data || res.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useAssessmentTypes() {
  return useQuery({
    queryKey: ["assessment-types"],
    queryFn: async () => {
      const res = await getAssessmentTypesAction({ all: true });
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useAssignAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await assignAssessmentAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      toast.success(
        variables.scheduled_at
          ? "Quiz assignment scheduled successfully."
          : "Quiz assigned successfully and notification sent to PWA."
      );
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to assign assessment");
    },
  });
}

export function useAssessmentDetails(id: string | number | null) {
  return useQuery({
    queryKey: ["assessment-details", id],
    queryFn: async () => {
      if (!id) return null;
      const res = await getAssessmentDetailsAction(id);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useDeleteAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const res = await deleteAssessmentAction(id);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      toast.success("Assessment record deleted successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete assessment record");
    },
  });
}

export function useGradeAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      grades,
    }: {
      id: string | number;
      grades: { question_id: number; points: number }[];
    }) => {
      const res = await gradeAssessmentAction(id, grades);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data, { id }) => {
      queryClient.setQueryData(["assessment-details", id], data);
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      toast.success("Points saved.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save points");
    },
  });
}

export function useUpdateAssessmentReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string | number; payload: { admin_note: string } }) => {
      const res = await updateAssessmentReviewAction(id, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      queryClient.invalidateQueries({ queryKey: ["assessment-details", variables.id] });
      toast.success("Review notes saved successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save review notes");
    },
  });
}
