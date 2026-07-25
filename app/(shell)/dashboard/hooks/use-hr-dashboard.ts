import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getHrDashboardAction, getBranchesAction, getDepartmentsAction } from "@/app/actions/talent-actions";
import { HrDashboardFilters, HrDashboardResponse } from "../types";

export function useHrDashboard(filters: HrDashboardFilters) {
  return useQuery<HrDashboardResponse>({
    queryKey: ["hr-dashboard", filters],
    queryFn: async () => {
      const res = await getHrDashboardAction(filters);
      if (!res.success) throw new Error(res.error || "Failed to load dashboard data");
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useBranchesCompact() {
  return useQuery({
    queryKey: ["branches-compact"],
    queryFn: async () => {
      const res = await getBranchesAction();
      if (!res.success) throw new Error(res.error || "Failed to load branches");
      return res.data;
    },
  });
}

export function useDepartmentsCompact() {
  return useQuery({
    queryKey: ["departments-compact"],
    queryFn: async () => {
      const res = await getDepartmentsAction();
      if (!res.success) throw new Error(res.error || "Failed to load departments");
      return res.data;
    },
  });
}
