import { useQuery } from "@tanstack/react-query";
import { getActiveEmployeesCompactAction } from "@/app/actions/talent-actions";
import { RecordEmployee } from "../records";

export function useActiveEmployees(enabled: boolean) {
  return useQuery<(RecordEmployee & { ulid: string })[]>({
    queryKey: ["active-employees-compact"],
    queryFn: async () => {
      const res = await getActiveEmployeesCompactAction();
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
    enabled,
  });
}
