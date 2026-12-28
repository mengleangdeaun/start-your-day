"use client";

import React, { useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";
import { photoToPdf } from "@/lib/photo-to-pdf";
import { cn } from "@/lib/utils";
import { ApplicationValues } from "../types";
import { FieldRow, TextField } from "./FormFields";

const MAX_SIZE = 10 * 1024 * 1024;

export function CvFile({ file }: { file: File }) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-sm">
      {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG */}
      <img
        src={/\.pdf$/i.test(file.name) ? "/vector/PDF.svg" : "/vector/DOC.svg"}
        alt=""
        className="size-8 shrink-0 object-contain"
      />
      <div className="min-w-0">
        <p className="truncate font-medium">{file.name}</p>
        <p className="text-xs text-muted-foreground tabular-nums">
          {(file.size / (1024 * 1024)).toFixed(2)} MB
        </p>
      </div>
    </div>
  );
}

export default function DocumentsUploadSection() {
  const { t } = useTranslation();
  const { control, setValue, setError, clearErrors } = useFormContext<ApplicationValues>();
  const [preparing, setPreparing] = useState(false);
  const { field, fieldState } = useController({
    control,
    name: "cv_file",
    rules: { validate: (file) => Boolean(file) || t("careers.apply.validation.cvRequired") },
  });

  const chooseFile = async (chosen?: File) => {
    if (!chosen) return;
    clearErrors("cv_file");
    const fail = (key: string) =>
      setError("cv_file", { message: t(`careers.apply.validation.${key}`) });

    let file = chosen;
    if (chosen.type.startsWith("image/")) {
      setPreparing(true);
      try {
        file = await photoToPdf(chosen);
      } catch {
        return fail("cvPhoto");
      } finally {
        setPreparing(false);
      }
    } else if (!/\.(pdf|docx?)$/i.test(chosen.name)) {
      return fail("cvType");
    }

    if (file.size > MAX_SIZE) return fail("cvSizeLimit");
    setValue("cv_file", file, { shouldDirty: true });
  };

  return (
    <>
      <FieldRow name="cv_file" required>
        {field.value ? (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-muted p-3">
            <CvFile file={field.value} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("careers.apply.documentsSection.removeResume")}
              onClick={() => setValue("cv_file", null)}
            >
              <X />
            </Button>
          </div>
        ) : (
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!preparing) chooseFile(e.dataTransfer.files[0]);
            }}
            className={cn(
              "relative flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-dashed border-input px-4 py-8 text-center text-sm transition-colors duration-120 hover:border-muted-foreground hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              fieldState.invalid && "border-destructive"
            )}
          >
            <input
              id="cv_file"
              type="file"
              accept=".pdf,.doc,.docx,image/*"
              disabled={preparing}
              aria-label={t("careers.apply.documentsSection.resumeLabel")}
              aria-invalid={fieldState.invalid || undefined}
              aria-describedby="cv_file-help cv_file-error"
              onChange={(e) => {
                chooseFile(e.target.files?.[0]);
                e.target.value = ""; // So the same file can be chosen again
              }}
              className="sr-only"
            />
            {preparing ? (
              <Loader2 aria-hidden className="mb-1 size-6 animate-spin text-muted-foreground" />
            ) : (
              <Upload aria-hidden className="mb-1 size-6 text-muted-foreground" />
            )}
            <span className="font-medium">
              {t(
                preparing
                  ? "careers.apply.documentsSection.preparingPhoto"
                  : "careers.apply.documentsSection.dragDropResume"
              )}
            </span>
            <span id="cv_file-help" className="text-xs text-muted-foreground">
              {t("careers.apply.documentsSection.resumeDesc")}
            </span>
          </label>
        )}
      </FieldRow>

      <TextField
        name="cover_letter"
        multiline
        placeholder={t("careers.apply.documentsSection.coverLetterPlaceholder")}
      />
    </>
  );
}
