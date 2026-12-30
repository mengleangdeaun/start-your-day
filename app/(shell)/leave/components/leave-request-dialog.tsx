"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Paperclip } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { FileLink } from "@/components/shared/file-preview";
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

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium wrap-break-word">{children}</dd>
    </div>
  );
}

/** Lives inside the dialog and has the request as its key, so the step and the reason start empty. */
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
  const [step, setStep] = useState<"details" | "approve" | "reject">("details");
  const [reason, setReason] = useState("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "approve") onApprove(request.id);
    if (step === "reject" && reason.trim()) onReject(request.id, reason.trim());
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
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

        {step === "approve" && (
          <Alert>
            Approve {formatDays(request.total_days)}{" "}
            of leave? The days are taken from the balance and the employee is told. This can&apos;t be
            undone here.
          </Alert>
        )}

        {step === "reject" && (
          <div className="space-y-1.5">
            <Label htmlFor="rejection-reason">Why are you rejecting this request?</Label>
            <Textarea
              id="rejection-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="The employee will see this"
              required
              autoFocus
            />
          </div>
        )}
      </div>

      <DialogFooter className="border-t px-5 py-4">
        {/* The keys keep the browser from reusing the clicked button as the next step's submit button */}
        {step !== "details" ? (
          <>
            <Button key="back" type="button" variant="outline" onClick={() => setStep("details")} disabled={isSaving}>
              Back
            </Button>
            <Button
              key="submit"
              type="submit"
              variant={step === "reject" ? "destructive" : "default"}
              disabled={isSaving || (step === "reject" && !reason.trim())}
            >
              {isSaving && <Loader2 className="animate-spin" />}
              {step === "reject" ? "Reject request" : "Yes, approve"}
            </Button>
          </>
        ) : isReviewable ? (
          <>
            <Button key="reject" type="button" variant="outline" onClick={() => setStep("reject")}>
              Reject
            </Button>
            <Button key="approve" type="button" onClick={() => setStep("approve")}>
              Approve
            </Button>
          </>
        ) : (
          <Button key="close" type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}
