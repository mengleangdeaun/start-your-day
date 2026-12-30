"use client";

import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { getLeaveTypesAction } from "@/app/actions/leave-actions";
import { LeaveType, LeaveTypeBasic } from "../leave";

/** Active leave types, and the `current` one even when it is not active any more. */
export function LeaveTypeField({
  id,
  value,
  onChange,
  current,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  current?: LeaveTypeBasic | null;
}) {
  const { data = [], error } = useQuery<LeaveType[]>({
    queryKey: ["leave-types"],
    queryFn: async () => {
      const res = await getLeaveTypesAction();
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  const types: LeaveTypeBasic[] = data.filter((type) => type.status && type.id !== current?.id);
  if (current) types.unshift(current);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>Leave type *</Label>
      <SearchableSelect
        id={id}
        options={types.map((type) => ({ value: String(type.id), label: type.name }))}
        value={value}
        onChange={onChange}
        placeholder="Choose a leave type"
        allowClear={false}
      />
      {error && (
        <p role="alert" className="text-xs text-destructive">
          The leave types could not be loaded: {error.message}
        </p>
      )}
    </div>
  );
}
