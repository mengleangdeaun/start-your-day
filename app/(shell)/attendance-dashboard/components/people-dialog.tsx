"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Download, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { downloadCsv } from "@/lib/download-csv";
import { toCsv } from "@/lib/to-csv";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { getDayPeopleAction, sendDayPeopleAction } from "@/app/actions/attendance-actions";
import { formatClock } from "@/app/(shell)/reports/attendance/report";

import { type DayPerson, type DayType, dayTypes } from "../attendance-dashboard";

interface PeopleDialogProps {
  type: DayType;
  day: string;
  isToday: boolean;
  branchId: string;
  branchName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The people behind one number of a day */
export function PeopleDialog({ open, onOpenChange, ...props }: PeopleDialogProps) {
  const { type, day, branchName } = props;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="p-5 pr-12 pb-3">
          <DialogTitle>{dayTypes.find((item) => item.type === type)?.label}</DialogTitle>
          <DialogDescription>
            {format(parseISO(day), "EEEE, MMM d, yyyy")}, {branchName || "all branches"}
          </DialogDescription>
        </DialogHeader>
        <PeopleList {...props} />
      </DialogContent>
    </Dialog>
  );
}

/** Lives inside the window, so the search is empty each time it opens. */
function PeopleList({ type, day, isToday, branchId }: Omit<PeopleDialogProps, "open" | "onOpenChange">) {
  const canSend = useAuth().hasPermission("manage_attendance_policies") && isToday;
  const [search, setSearch] = useState("");
  const [isAsking, setIsAsking] = useState(false);

  const { data: people = [], isLoading, error } = useQuery<DayPerson[]>({
    queryKey: ["attendance-dashboard", "people", type, day, branchId],
    queryFn: async () => {
      const res = await getDayPeopleAction(type, day, branchId);
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });

  const term = search.trim().toLowerCase();
  const found = people.filter((person) =>
    [person.full_name, person.employee_id, person.department, person.branch].some((text) =>
      text.toLowerCase().includes(term)
    )
  );

  const send = useMutation({
    mutationFn: async () => {
      const res = await sendDayPeopleAction(type, branchId);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Sent to Telegram");
      setIsAsking(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const exportCsv = () =>
    downloadCsv(
      `${type}_${day}.csv`,
      toCsv([
        ["Employee ID", "Name", "Department", "Branch", ...(type === "present" ? ["Clock in"] : [])],
        ...found.map((person) => [
          person.employee_id,
          person.full_name,
          person.department,
          person.branch,
          ...(type === "present" ? [person.clock_in ?? ""] : []),
        ]),
      ])
    );

  return (
    <>
      <div className="border-b px-5 pb-4">
        <Input
          aria-label="Search people"
          placeholder="Search name, ID, department or branch..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="min-h-48 flex-1 overflow-y-auto overscroll-contain px-5">
        {error ? (
          <Alert variant="destructive" className="my-5">
            {error.message}
          </Alert>
        ) : isLoading ? (
          <div className="space-y-3 py-4">
            {[1, 2, 3, 4].map((row) => (
              <Skeleton key={row} className="h-10" />
            ))}
          </div>
        ) : found.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">Nobody found.</p>
        ) : (
          <ul className="divide-y">
            {found.map((person) => (
              <li key={person.id} className="flex items-center gap-3 py-2.5">
                <EmployeeAvatar name={person.full_name} src={person.profile_image_url} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{person.full_name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {[person.employee_id, person.department, person.branch].filter(Boolean).join(" · ")}
                  </div>
                </div>
                {type === "present" && <span className="shrink-0 tabular-nums">{formatClock(person.clock_in)}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>

      <DialogFooter className="border-t px-5 py-4 sm:items-center">
        {isAsking ? (
          <>
            <p role="alert" className="max-sm:order-last sm:mr-auto">
              Send all {people.length} names to the main Telegram group?
            </p>
            <Button variant="outline" onClick={() => setIsAsking(false)} disabled={send.isPending}>
              Cancel
            </Button>
            <Button onClick={() => send.mutate()} disabled={send.isPending}>
              {send.isPending ? <Loader2 className="animate-spin" /> : <Send />}
              Send
            </Button>
          </>
        ) : (
          <>
            <p className="text-muted-foreground tabular-nums max-sm:order-last sm:mr-auto">
              {!isLoading && !error && `${found.length} ${found.length === 1 ? "person" : "people"}`}
            </p>
            {canSend && (
              <Button variant="outline" onClick={() => setIsAsking(true)} disabled={people.length === 0}>
                <Send />
                Send to Telegram
              </Button>
            )}
            <Button variant="outline" onClick={exportCsv} disabled={found.length === 0}>
              <Download />
              Export CSV
            </Button>
          </>
        )}
      </DialogFooter>
    </>
  );
}
