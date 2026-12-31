"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";

import { MAX_FILE_SIZE, fileProblem, formatFileSize, isPhoto, shrinkPhoto } from "@/lib/files";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { FilePreview } from "@/components/shared/file-preview";

interface FileUploadProps {
  id: string;
  /** Read out for the field, together with a visible `Label` for the same `id` */
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
  /** Types, such as "image/jpeg,application/pdf" */
  accept: string;
  /** In bytes, checked after a photo is made smaller */
  maxSize?: number;
  /** Called with true and later false for each photo that is made smaller. Don't save in between. */
  onPreparing: (isPreparing: boolean) => void;
  /** For the photo of a person: shows it round, with what they have now until another is chosen */
  person?: { name: string; photo?: string | null };
}

/** One file, chosen or dropped. Photos are made smaller before they are handed over. */
export function FileUpload({
  id,
  label,
  value,
  onChange,
  accept,
  maxSize = MAX_FILE_SIZE,
  onPreparing,
  person,
}: FileUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>();
  const [chosen, setChosen] = useState({ size: 0, preview: "" });

  const { preview } = chosen;
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const choose = async (files: FileList | null) => {
    if (!files?.length) return;
    if (files.length > 1) return setError("Choose one file.");

    const original = files[0];
    const turn = ++latest.current;
    let file = original;
    setError(undefined);

    if (isPhoto(original)) {
      setIsPreparing(true);
      onPreparing(true);
      try {
        file = await shrinkPhoto(original);
      } catch {
        if (turn === latest.current) setError("This photo can't be used. Please choose a JPG or PNG photo.");
        return;
      } finally {
        onPreparing(false);
        if (turn === latest.current) setIsPreparing(false);
      }
      // Another file was chosen in the meantime
      if (turn !== latest.current) return;
    } else {
      setIsPreparing(false);
    }

    const problem = fileProblem(file, accept, maxSize);
    if (problem) return setError(problem);
    setChosen({ size: original.size, preview: URL.createObjectURL(file) });
    onChange(file);
  };

  const remove = () => {
    latest.current++;
    setIsPreparing(false);
    setError(undefined);
    onChange(null);
    input.current?.focus();
  };

  const types = accept.includes("pdf") ? "PDF, JPG, PNG or WebP" : "JPG, PNG or WebP";

  return (
    <div className="space-y-1.5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          choose(e.dataTransfer.files);
        }}
        className={cn(
          "relative rounded-lg has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
          isDragging && "outline-2 outline-offset-2 outline-ring"
        )}
      >
        <input
          ref={input}
          id={id}
          type="file"
          accept={accept}
          aria-label={label}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={`${id}-help`}
          onChange={(e) => {
            choose(e.target.files);
            e.target.value = ""; // So the same file can be chosen again
          }}
          className="sr-only"
        />

        {person ? (
          <div className="flex items-center gap-4">
            <label htmlFor={id} className="cursor-pointer rounded-full">
              <EmployeeAvatar name={person.name} src={value ? preview : person.photo} size="xl" />
            </label>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap gap-1">
                <label htmlFor={id} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "cursor-pointer")}>
                  {isPreparing && <Loader2 className="animate-spin" />}
                  {value || person.photo ? "Change photo" : "Choose photo"}
                </label>
                {value && (
                  <Button type="button" variant="ghost" size="sm" onClick={remove}>
                    Undo
                  </Button>
                )}
              </div>
              <p id={`${id}-help`} className="text-xs text-muted-foreground">
                {`${types}, up to ${formatFileSize(maxSize)}`}
              </p>
            </div>
          </div>
        ) : isPreparing ? (
          <div className="flex min-h-16 items-center gap-3 rounded-lg bg-muted p-3">
            <Loader2 aria-hidden className="size-5 animate-spin text-muted-foreground" />
            <p id={`${id}-help`} role="status">
              Processing photo…
            </p>
          </div>
        ) : value ? (
          <div className="flex min-h-16 items-center gap-3 rounded-lg bg-muted p-3">
            <button
              type="button"
              aria-label={`View ${label}`}
              onClick={() => setIsPreviewOpen(true)}
              className="shrink-0 cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a file on this device, or a small local SVG */}
              <img
                src={value.type.startsWith("image/") ? preview : "/vector/PDF.svg"}
                alt=""
                className={cn(
                  "size-10 pointer-coarse:size-11",
                  value.type.startsWith("image/") ? "rounded-sm object-cover" : "object-contain"
                )}
              />
            </button>
            <div id={`${id}-help`} className="min-w-0 flex-1">
              <p className="truncate font-medium" title={value.name}>{value.name}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {value.size < chosen.size && `${formatFileSize(chosen.size)} → `}
                {formatFileSize(value.size)}
              </p>
            </div>
            {/* The input itself is what the keyboard reaches */}
            <label htmlFor={id} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "cursor-pointer")}>
              Replace
            </label>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${label}`} onClick={remove}>
              <X />
            </Button>
          </div>
        ) : (
          <label
            htmlFor={id}
            className={cn(
              "flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input p-3 transition-colors duration-120 hover:border-muted-foreground hover:bg-muted",
              isDragging && "bg-muted",
              error && "border-destructive"
            )}
          >
            <Upload aria-hidden className="mx-2.5 size-5 shrink-0 text-muted-foreground" />
            <span id={`${id}-help`}>
              <span className="block font-medium">Choose a file or drop it here</span>
              <span className="block text-xs text-muted-foreground">
                {`${types}, up to ${formatFileSize(maxSize)}`}
              </span>
            </span>
          </label>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      {value && (
        <FilePreview
          files={[{ url: preview, name: value.name, type: value.type }]}
          index={isPreviewOpen ? 0 : null}
          onChange={(index) => setIsPreviewOpen(index !== null)}
        />
      )}
    </div>
  );
}
