"use client";

import React, { useRef } from "react";
import { Upload, FileText, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCvFile(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-4 p-5 border border-border bg-card">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2">
        4. Resume / CV & Cover Letter
      </h3>

      <div className="space-y-2">
        <Label className="text-xs font-medium">
          Upload CV / Resume <span className="text-destructive">*</span>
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
            <div className="flex items-center gap-2.5">
              <FileText className="h-5 w-5 text-primary shrink-0" />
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
            <span className="text-xs font-semibold text-foreground">Click to upload your CV</span>
            <span className="text-[11px] text-muted-foreground">Supports PDF, DOC, DOCX (Max 10MB)</span>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium">Cover Letter / Additional Note (Optional)</Label>
        <Textarea
          placeholder="Introduce yourself and explain why you're a great fit for this position..."
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          rows={4}
          className="text-xs"
        />
      </div>
    </div>
  );
}
