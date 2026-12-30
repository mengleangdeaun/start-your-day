"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ReviewFormProps {
  /** False when it is decided already, or for someone who may only look */
  isReviewable: boolean;
  /** Said before approving: what happens then */
  approveNote: React.ReactNode;
  onApprove: () => void;
  onReject: (reason: string) => void;
  onClose: () => void;
  isSaving: boolean;
  /** The request itself */
  children: React.ReactNode;
}

/** The inside of a dialog where a request is approved or rejected. Give it the request as key, so it starts empty. */
export function ReviewForm({
  isReviewable,
  approveNote,
  onApprove,
  onReject,
  onClose,
  isSaving,
  children,
}: ReviewFormProps) {
  const [step, setStep] = useState<"details" | "approve" | "reject">("details");
  const [reason, setReason] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "approve") onApprove();
    if (step === "reject" && reason.trim()) onReject(reason.trim());
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
        {children}

        {step === "approve" && <Alert>{approveNote}</Alert>}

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

export function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium wrap-break-word">{children}</dd>
    </div>
  );
}
