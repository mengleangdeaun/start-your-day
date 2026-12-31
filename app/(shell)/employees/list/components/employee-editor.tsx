"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { getEmployeeFormAction, saveEmployeeAction } from "@/app/actions/employee-actions";

import type { Problems } from "../employee-form";
import { EmployeeForm } from "./employee-form";

/** Without a ulid it adds a new employee. */
export default function EmployeeEditorPage({ ulid }: { ulid?: string }) {
  return (
    <PermissionGuard permission="manage_employees">
      <Editor ulid={ulid} />
    </PermissionGuard>
  );
}

function Editor({ ulid }: { ulid?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, error } = useQuery({
    queryKey: ["employee-form", ulid],
    queryFn: async () => {
      const res = await getEmployeeFormAction(ulid);
      if (!res.success) throw new Error(res.error);
      for (const [kind, list] of Object.entries(res.data!.choices)) {
        if (list) queryClient.setQueryData(["choices", kind], list);
      }
      return res.data!;
    },
    // The form must start with what is saved now, never with an older copy
    gcTime: 0,
  });
  const name = data?.employee?.values.full_name;

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Employee Records" },
    { label: "Employee List", href: "/employees/list" },
    ...(ulid ? [{ label: name ?? "Employee", href: `/employees/list/${ulid}` }, { label: "Edit" }] : [{ label: "Add" }]),
  ]);

  /** To the list or the details, wherever the edit started. In a new tab there is nothing to go back to. */
  const leaveEdit = () => (window.history.length > 1 ? router.back() : router.replace(`/employees/list/${ulid}`));

  const save = useMutation<string | undefined, Error & { problems?: Problems }, Parameters<typeof saveEmployeeAction>>({
    mutationFn: async (args) => {
      const res = await saveEmployeeAction(...args);
      if (!res.success) throw Object.assign(new Error(res.error), { problems: res.problems });
      return res.ulid;
    },
    onSuccess: (savedUlid) => {
      toast.success(ulid ? "Changes saved" : "Employee added");
      // Nearly every page shows employees. They load again when they are opened, not now: that would hold up
      // the next page.
      queryClient.invalidateQueries({ refetchType: "none" });
      if (ulid) leaveEdit();
      else router.replace(`/employees/list/${savedUlid}`);
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div>
      <PageHeaderComposed
        title={ulid ? "Edit Employee" : "Add Employee"}
        description={ulid ? name : "Only fields with * are required. The rest can wait."}
      />
      {/* The form first: loading again in the background can fail, and must not take it away */}
      {data ? (
        <EmployeeForm
          data={data}
          // Also after saving, while the next page opens, or a second press would save it twice
          isSaving={save.isPending || save.isSuccess}
          refused={save.error?.problems}
          onSave={(changes, removedIds, files) => save.mutate([changes, removedIds, files, ulid])}
          onCancel={() => (ulid ? leaveEdit() : router.back())}
        />
      ) : error ? (
        <Alert variant="destructive">{error.message}</Alert>
      ) : (
        <Loader2 aria-label="Loading" className="mx-auto my-32 size-6 animate-spin text-muted-foreground" />
      )}
    </div>
  );
}
