import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getInterviewsAction,
  saveInterviewAction,
  deleteInterviewAction,
  sendInterviewTelegramAction,
  sendInterviewEmailAction,
  getActiveEmployeesCompactAction,
} from "@/app/actions/talent-actions";

export interface InterviewFilters {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export function useInterviews(filters: InterviewFilters) {
  return useQuery({
    queryKey: ["interviews", filters],
    queryFn: async () => {
      const res = await getInterviewsAction(filters);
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

export function useSaveInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await saveInterviewAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["interviews"] });
      toast.success(
        variables.ulid
          ? "Interview details updated successfully."
          : "Interview scheduled successfully."
      );
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to schedule interview");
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
      queryClient.invalidateQueries({ queryKey: ["interviews"] });
      toast.success("Interview scheduled session deleted successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete interview");
    },
  });
}

export function useSendTelegramNotification() {
  return useMutation({
    mutationFn: async ({ ulid, message }: { ulid: string; message: string }) => {
      const res = await sendInterviewTelegramAction(ulid, message);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Telegram notification dispatched successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to dispatch Telegram message");
    },
  });
}

export function useSendEmailNotification() {
  return useMutation({
    mutationFn: async ({ ulid, subject, message }: { ulid: string; subject: string; message: string }) => {
      const res = await sendInterviewEmailAction(ulid, subject, message);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Email notification dispatched successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to dispatch Email notification");
    },
  });
}
