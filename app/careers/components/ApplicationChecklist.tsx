"use client";

import React from "react";
import { Check, Edit, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomQuestion } from "../types";

interface ApplicationChecklistProps {
  fullName: string;
  email: string;
  phone: string;
  age: string;
  currentAddress: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
  portfolio: string;
  otherLinks: string;
  telegram: string;
  currentPosition: string;
  currentCompany: string;
  yearsExperience: string;
  currentSalary: string;
  expectedSalary: string;
  howHeardAbout: string;
  availableStartDate: string;
  cvFile: File | null;
  coverLetter: string;
  customQuestions: CustomQuestion[];
  customAnswers: Record<string, any>;
  onEdit: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
}

export default function ApplicationChecklist({
  fullName,
  email,
  phone,
  age,
  currentAddress,
  facebook,
  tiktok,
  linkedin,
  portfolio,
  otherLinks,
  telegram,
  currentPosition,
  currentCompany,
  yearsExperience,
  currentSalary,
  expectedSalary,
  howHeardAbout,
  availableStartDate,
  cvFile,
  coverLetter,
  customQuestions,
  customAnswers,
  onEdit,
  onSubmit,
  submitting,
}: ApplicationChecklistProps) {
  return (
    <div className="space-y-6 p-6 border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <h3 className="text-base font-bold text-foreground">Review Your Application</h3>
          <p className="text-xs text-muted-foreground">Please double check your details before submitting.</p>
        </div>
        <Button variant="outline" size="sm" onClick={onEdit} className="text-xs cursor-pointer">
          <Edit className="h-3.5 w-3.5 mr-1" /> Edit Information
        </Button>
      </div>

      <div className="space-y-4 text-xs">
        {/* Personal Details */}
        <div className="space-y-1.5 p-3 bg-muted/20 border border-border/60">
          <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">Personal Details</span>
          <div className="grid grid-cols-2 gap-2 text-muted-foreground pt-1">
            <div><span className="font-semibold text-foreground">Name:</span> {fullName}</div>
            <div><span className="font-semibold text-foreground">Email:</span> {email}</div>
            <div><span className="font-semibold text-foreground">Phone:</span> {phone}</div>
            <div><span className="font-semibold text-foreground">Telegram:</span> {telegram || "—"}</div>
            {age && <div><span className="font-semibold text-foreground">Age:</span> {age}</div>}
            {currentAddress && <div className="col-span-2"><span className="font-semibold text-foreground">Address:</span> {currentAddress}</div>}
          </div>
        </div>

        {/* Professional Details */}
        <div className="space-y-1.5 p-3 bg-muted/20 border border-border/60">
          <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">Professional Background</span>
          <div className="grid grid-cols-2 gap-2 text-muted-foreground pt-1">
            <div><span className="font-semibold text-foreground">Current Title:</span> {currentPosition || "—"}</div>
            <div><span className="font-semibold text-foreground">Employer:</span> {currentCompany || "—"}</div>
            <div><span className="font-semibold text-foreground">Experience:</span> {yearsExperience || "—"}</div>
            <div><span className="font-semibold text-foreground">Start Date:</span> {availableStartDate || "—"}</div>
            <div><span className="font-semibold text-foreground">Expected Salary:</span> {expectedSalary || "—"}</div>
          </div>
        </div>

        {/* Custom Questions */}
        {customQuestions.length > 0 && (
          <div className="space-y-1.5 p-3 bg-muted/20 border border-border/60">
            <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">Position Answers</span>
            <div className="space-y-1 pt-1 text-muted-foreground">
              {customQuestions.map((q, idx) => {
                const ans = customAnswers[q.label];
                const displayAns = Array.isArray(ans) ? ans.join(", ") : (ans || "—");
                return (
                  <div key={idx}>
                    <strong className="text-foreground">{q.label}:</strong> {displayAns}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Document */}
        <div className="space-y-1.5 p-3 bg-muted/20 border border-border/60">
          <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">CV File Attachment</span>
          <div className="text-muted-foreground pt-1">
            <strong className="text-foreground">{cvFile ? cvFile.name : "No file attached"}</strong>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onEdit}
          disabled={submitting}
          className="flex-1 text-xs cursor-pointer"
        >
          Back & Edit
        </Button>
        <Button
          type="button"
          onClick={(e) => onSubmit(e)}
          disabled={submitting}
          className="flex-1 text-xs cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-2" /> Confirm & Submit Application
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
