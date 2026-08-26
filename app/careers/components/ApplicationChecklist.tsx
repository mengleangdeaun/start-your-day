"use client";

import React from "react";
import { Check, Edit, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomQuestion } from "../types";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";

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

function DetailPair({ label, value, className }: { label: string; value?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("text-xs leading-relaxed", className)}>
      <span className="font-bold text-foreground mr-1.5">{label}:</span>
      <span className="text-muted-foreground font-normal break-all">
        {value || "—"}
      </span>
    </div>
  );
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
  const { t } = useTranslation();

  const getFileIconSrc = (fileName: string) => {
    const ext = fileName.toLowerCase().split(".").pop();
    if (ext === "pdf") {
      return "/vector/PDF.svg";
    }
    if (ext === "doc" || ext === "docx") {
      return "/vector/DOC.svg";
    }
    return "/vector/DOC.svg";
  };

  const hasSocialLinks = Boolean(facebook || tiktok || linkedin || telegram || portfolio || otherLinks);

  return (
    <div className="space-y-6 p-6 border border-border/50 shadow-xs bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground">{t("careers.apply.checklistSection.title")}</h3>
          <p className="text-xs text-muted-foreground">{t("careers.apply.checklistSection.subtitle")}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onEdit} className="text-xs cursor-pointer">
          <Edit className="h-3.5 w-3.5 mr-1" /> {t("common.previous")}
        </Button>
      </div>

      <div className="space-y-6">
        {/* Personal Details */}
        <div className="p-5 border-none bg-background space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-2">
            {t("careers.apply.personalSection.title")}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-1">
            <DetailPair label={t("careers.apply.personalSection.fullName")} value={fullName} />
            <DetailPair label={t("careers.apply.personalSection.email")} value={email} />
            <DetailPair label={t("careers.apply.personalSection.phone")} value={phone} />
            <DetailPair label={t("careers.apply.personalSection.age")} value={age} />
            <DetailPair label={t("careers.apply.personalSection.address")} value={currentAddress} className="sm:col-span-2" />
          </div>
        </div>

        {/* Professional Details */}
        <div className="p-5 border-none bg-background space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-2">
            {t("careers.apply.professionalSection.title")}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-1">
            <DetailPair label={t("careers.apply.professionalSection.currentPosition")} value={currentPosition} />
            <DetailPair label={t("careers.apply.professionalSection.currentCompany")} value={currentCompany} />
            <DetailPair label={t("careers.apply.professionalSection.yearsOfExperience")} value={yearsExperience} />
            <DetailPair label={t("careers.apply.professionalSection.currentSalary")} value={currentSalary ? `$${currentSalary}` : undefined} />
            <DetailPair label={t("careers.apply.professionalSection.expectedSalary")} value={expectedSalary ? `$${expectedSalary}` : undefined} />
            <DetailPair label={t("careers.apply.professionalSection.howHeardAbout")} value={howHeardAbout} />
            <DetailPair label={t("careers.apply.professionalSection.availableStartDate")} value={availableStartDate} className="sm:col-span-2" />
          </div>
        </div>

        {/* Social Media & Social Links */}
        {hasSocialLinks && (
          <div className="p-5 border-none bg-background space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-2">
              {t("careers.apply.socialSection.title")}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-1">
              <DetailPair label={t("careers.apply.personalSection.facebook")} value={facebook} />
              <DetailPair label={t("careers.apply.personalSection.tiktok")} value={tiktok} />
              <DetailPair label={t("careers.apply.personalSection.linkedin")} value={linkedin} />
              <DetailPair label={t("careers.apply.personalSection.telegram")} value={telegram} />
              <DetailPair label={t("careers.apply.personalSection.portfolio")} value={portfolio} />
              <DetailPair label={t("careers.apply.personalSection.otherLinks")} value={otherLinks} />
            </div>
          </div>
        )}

        {/* Custom Questions */}
        {customQuestions.length > 0 && (
          <div className="p-5 border-none bg-background space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-2">
              {t("careers.apply.questionsSection.title")}
            </h4>
            <div className="space-y-3 pt-1">
              {customQuestions.map((q, idx) => {
                const ans = customAnswers[q.label];
                const displayAns = Array.isArray(ans) ? ans.join(", ") : (ans || "—");
                return (
                  <DetailPair key={idx} label={q.label} value={displayAns} />
                );
              })}
            </div>
          </div>
        )}

        {/* Documents Section (CV + Cover Letter) */}
        <div className="p-5 border-none bg-background space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-2">
            {t("careers.apply.documentsSection.title")}
          </h4>

          {/* CV File */}
          <div className="text-muted-foreground flex items-center gap-3 pt-1">
            {cvFile && (
              <img
                src={getFileIconSrc(cvFile.name)}
                alt="File type icon"
                className="h-8 w-8 shrink-0 object-contain"
              />
            )}
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-foreground text-xs">{t("careers.apply.documentsSection.resumeLabel")}</span>
              <span className="text-muted-foreground text-xs truncate">{cvFile ? cvFile.name : t("careers.apply.checklistSection.noFileAttached")}</span>
              {cvFile && (
                <span className="text-[11px] text-muted-foreground">
                  {(cvFile.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              )}
            </div>
          </div>

          {/* Cover Letter */}
          <div className="border-t  pt-3 text-muted-foreground space-y-1.5">
            <span className="font-bold text-foreground text-xs block">
              {t("careers.apply.documentsSection.coverLetterLabel")}
            </span>
            <div className="text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed p-3 border rounded-none">
              {coverLetter ? coverLetter : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Submit Controls */}
      <div className="flex gap-3 pt-4 border-t border-border/50">
        <Button
          type="button"
          variant="outline"
          onClick={onEdit}
          disabled={submitting}
          className="flex-1 text-xs cursor-pointer"
        >
          {t("common.back")}
        </Button>
        <Button
          type="button"
          onClick={(e) => onSubmit(e)}
          disabled={submitting}
          className="flex-1 text-xs font-bold cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t("common.submitting")}
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-2" /> {t("careers.apply.checklistSection.submitApplication")}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
