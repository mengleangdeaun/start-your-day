"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Paperclip } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { FileLink } from "@/components/shared/file-preview";
import { Fact, ReviewForm } from "@/components/shared/review-form";
import { getLeaveBalancesAction } from "@/app/actions/leave-actions";
import { useAuth } from "@/hooks/use-auth";
import { cambodiaDay } from "@/lib/today";
import {
  LeaveBalance,
  LeaveRequest,
  formatDays,
  formatDuration,
  formatLeaveDates,
  formatMoment,
  isLeaveInOtherYear,
  leaveBalancePermissions,
  leaveStatusConfig,
} from "../leave";

interface LeaveRequestDialogProps {
  request: LeaveRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canReview: boolean;
  onApprove: (id: number) => void;
  onReject: (id: number, reason: string) => void;
  isSaving: boolean;
}

export function LeaveRequestDialog({ request, open, onOpenChange, ...props }: LeaveRequestDialogProps) {
  if (!request) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="flex-row items-center gap-3 border-b p-5 pr-12">
          <EmployeeAvatar
            name={request.employee?.full_name}
            src={request.employee?.profile_image_url}
            size="lg"
          />
          <div className="min-w-0">
            <DialogTitle>{request.employee?.full_name || "Unknown employee"}</DialogTitle>
            <DialogDescription>
              {[request.employee?.employee_id, request.leave_type?.name].filter(Boolean).join(" · ")}
            </DialogDescription>
          </div>
        </DialogHeader>
        <RequestBody key={request.id} request={request} onClose={() => onOpenChange(false)} {...props} />
      </DialogContent>
    </Dialog>
  );
}

function RequestBody({
  request,
  onClose,
  canReview,
  onApprove,
  onReject,
  isSaving,
}: Omit<LeaveRequestDialogProps, "request" | "open" | "onOpenChange"> & {
  request: LeaveRequest;
  onClose: () => void;
}) {
  const { hasPermission } = useAuth();
  const isReviewable = canReview && request.status === "pending";
  const status = leaveStatusConfig[request.status];
  const attachments = (request.attachments ?? []).map((url, index) => ({ url, name: `Attachment ${index + 1}` }));
  // The CRM checks, and takes the days from, the balance of the current year
  const year = Number(cambodiaDay().slice(0, 4));

  const { data: balance, isLoading: isBalanceLoading, error: balanceError } = useQuery({
    queryKey: ["leave-balances", "one", request.employee_id, request.leave_type_id, year],
    queryFn: async (): Promise<LeaveBalance | null> => {
      const res = await getLeaveBalancesAction({
        employee_id: request.employee_id,
        leave_type_id: request.leave_type_id,
        year,
      });
      if (!res.success) throw new Error(res.error);
      return res.data.data[0] ?? null;
    },
    enabled: request.status === "pending" && hasPermission(leaveBalancePermissions),
  });

  return (
    <ReviewForm
      isReviewable={isReviewable}
      approveNote={
        <>
          Approve {formatDays(request.total_days)} of leave? The days are taken from the balance and the
          employee is told. This can&apos;t be undone here.
        </>
      }
      onApprove={() => onApprove(request.id)}
      onReject={(reason) => onReject(request.id, reason)}
      onClose={onClose}
      isSaving={isSaving}
    >
      <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4 tabular-nums">
        <Fact label="Dates">{formatLeaveDates(request)}</Fact>
        <Fact label="Length">{formatDuration(request)}</Fact>
        <Fact label="Status">
          <Badge variant={status?.variant ?? "secondary"}>{status?.label ?? request.status}</Badge>
        </Fact>
        <Fact label="Approver">{request.approver?.full_name || "HR"}</Fact>
        <Fact label="Requested">{formatMoment(request.created_at)}</Fact>
        {request.actioned_at && <Fact label="Decided">{formatMoment(request.actioned_at)}</Fact>}
        {(isBalanceLoading || balanceError || balance !== undefined) && (
          <Fact label={`Days left in ${year}`}>
            {isBalanceLoading
              ? "Loading..."
              : balanceError
                ? "Couldn't load"
                : balance
                  ? formatDays(balance.balance)
                  : "No balance"}
          </Fact>
        )}
      </dl>

      {request.reason && (
        <section className="space-y-1">
          <h3 className="font-medium">Reason</h3>
          <p className="whitespace-pre-wrap wrap-break-word">{request.reason}</p>
        </section>
      )}

      {request.rejection_reason && (
        <section className="space-y-1">
          <h3 className="font-medium">Why it was rejected</h3>
          <p className="whitespace-pre-wrap wrap-break-word">{request.rejection_reason}</p>
        </section>
      )}

      {attachments.length > 0 && (
        <section className="space-y-1">
          <h3 className="font-medium">Attachments</h3>
          <ul className="space-y-1">
            {attachments.map(({ url, name }, index) => (
              <li key={url}>
                <FileLink files={attachments} index={index}>
                  <Paperclip aria-hidden className="size-4" />
                  {name}
                </FileLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isReviewable && isLeaveInOtherYear(request, year) && (
        <Alert>
          Some of this leave is outside {year}, but approving it now takes all{" "}
          {formatDays(request.total_days)} from the {year} balance.
        </Alert>
      )}
    </ReviewForm>
  );
}
