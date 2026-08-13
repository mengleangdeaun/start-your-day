"use client";

import React, { useRef } from "react";
import { Upload, X } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";

interface DocumentsUploadSectionProps {
  cvFile: File | null;
  setCvFile: (file: File | null) => void;
  coverLetter: string;
  setCoverLetter: (val: string) => void;
}

export default function DocumentsUploadSection({
  cvFile,
  setCvFile,
  coverLetter,
  setCoverLetter,
}: DocumentsUploadSectionProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCvFile(e.target.files[0]);
    }
  };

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

  return (
    <div className="space-y-4 p-5 border border-border bg-card">
      <h3 className="text-xs font-bold uppercase tracking-wider text-primary border-b border-border pb-2">
         {t("careers.apply.documentsSection.title")}
      </h3>

      <div className="space-y-2">
        <Label className="text-xs font-medium">
          {t("careers.apply.documentsSection.resumeLabel")} <span className="text-destructive">*</span>
        </Label>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          className="hidden"
        />

        {cvFile ? (
          <div className="flex items-center justify-between p-3 border border-border bg-muted/20">
            <div className="flex items-center gap-3">
              <img
                src={getFileIconSrc(cvFile.name)}
                alt="File type icon"
                className="h-8 w-8 shrink-0 object-contain"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-foreground truncate">{cvFile.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {(cvFile.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={() => setCvFile(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-border hover:border-primary/50 bg-muted/10 cursor-pointer transition-colors text-center space-y-1.5"
          >
            <Upload className="h-6 w-6 text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">{t("careers.apply.documentsSection.dragDropResume")}</span>
            <span className="text-[11px] text-muted-foreground">{t("careers.apply.documentsSection.resumeDesc")}</span>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium">{t("careers.apply.documentsSection.coverLetterLabel")}</Label>
        <Textarea
          placeholder={t("careers.apply.documentsSection.coverLetterPlaceholder")}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          rows={4}
          className="text-base sm:text-xs"
        />
      </div>
    </div>
  );
}
