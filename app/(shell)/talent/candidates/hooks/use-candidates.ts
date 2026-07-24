import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCandidatesAction,
  getCandidateDetailsAction,
  updateCandidateStatusAction,
  deleteCandidateAction,
  saveInterviewFeedbackAction,
  saveInterviewAction,
  deleteInterviewAction,
  getActiveEmployeesCompactAction,
  getJobPostingsAction,
} from "@/app/actions/talent-actions";
import { CandidateFilters, InterviewFeedbackPayload, InterviewPayload, statusConfig } from "../types";

// ============================================================================
// QUERIES
// ============================================================================

export function useCandidates(filters: CandidateFilters) {
  return useQuery({
    queryKey: ["candidates", filters],
    queryFn: async () => {
      const res = await getCandidatesAction(filters);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export function useCandidateDetails(ulid: string | null) {
  return useQuery({
    queryKey: ["candidate-details", ulid],
    queryFn: async () => {
      if (!ulid) return null;
      const res = await getCandidateDetailsAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!ulid,
  });
}

export function useJobPostingsCompact() {
  return useQuery({
    queryKey: ["job-postings-compact"],
    queryFn: async () => {
      const res = await getJobPostingsAction();
      if (!res.success) throw new Error(res.error);
      
      const data = res.data?.data || res.data || [];
      return Array.isArray(data) ? data : [];
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 mins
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
    staleTime: 5 * 60 * 1000, // Cache for 5 mins
  });
}

// ============================================================================
// MUTATIONS
// ============================================================================

export function useUpdateCandidateStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ulid, status }: { ulid: string; status: string }) => {
      const res = await updateCandidateStatusAction(ulid, status);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      queryClient.invalidateQueries({ queryKey: ["candidate-details"] });
      const label = statusConfig[variables.status]?.label || variables.status;
      toast.success(`Candidate status updated to ${label}!`);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update candidate status");
    },
  });
}

export function useDeleteCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteCandidateAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      toast.success("Application deleted successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete application");
    },
  });
}

export function useSaveInterviewFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: InterviewFeedbackPayload) => {
      const res = await saveInterviewFeedbackAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      queryClient.invalidateQueries({ queryKey: ["candidate-details"] });
      toast.success("Interview feedback saved successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to submit feedback");
    },
  });
}

export function useSaveInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: InterviewPayload & { candidateUlid: string }) => {
      const res = await saveInterviewAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      if (variables.candidateUlid) {
        queryClient.invalidateQueries({ queryKey: ["candidate-details", variables.candidateUlid] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["candidate-details"] });
      }
      toast.success(
        variables.ulid 
          ? "Interview details updated successfully." 
          : "Interview scheduled successfully and notification sent."
      );
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save interview details");
    },
  });
}

export function useDeleteInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteInterviewAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      queryClient.invalidateQueries({ queryKey: ["candidate-details"] });
      toast.success("Interview appointment deleted.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete interview");
    },
  });
}