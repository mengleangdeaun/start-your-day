import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { 
  getTrainingResourcesAction, 
  createTrainingResourceAction, 
  updateTrainingResourceAction, 
  deleteTrainingResourceAction 
} from "@/app/actions/training-actions";
import { TrainingFilters, TrainingPayload } from "../types";

export function useTrainingResources(filters: TrainingFilters) {
  return useQuery({
    queryKey: ["training-resources", filters],
    queryFn: async () => {
      const res = await getTrainingResourcesAction(filters);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export function useCreateTrainingResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TrainingPayload) => {
      const res = await createTrainingResourceAction(data);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["training-resources"] });
      toast.success("Training resource created successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create training resource");
    },
  });
}

export function useUpdateTrainingResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ulid, data }: { ulid: string; data: TrainingPayload }) => {
      const res = await updateTrainingResourceAction(ulid, data);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["training-resources"] });
      toast.success("Training resource updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update training resource");
    },
  });
}

export function useDeleteTrainingResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ulid: string) => {
      const res = await deleteTrainingResourceAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["training-resources"] });
      toast.success("Training resource deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete training resource");
    },
  });
}