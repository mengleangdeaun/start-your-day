"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  // The content stays mounted while the dialog closes. Without a new key, a form that is
  // opened again in that time would keep the values of the record before it.
  const [wasOpen, setWasOpen] = useState(open);
  const [openings, setOpenings] = useState(0);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpenings(openings + 1);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <React.Fragment key={openings}>{children}</React.Fragment>
      </DialogContent>
    </Dialog>
  );
}

export interface DialogFormProps {
  /** Left out for a form that can only be viewed */
  submitLabel?: string;
  onCancel: () => void;
  isSaving: boolean;
}

/** The form inside a FormDialog: fields that scroll, and buttons that stay in view. */
export function DialogForm({
  submitLabel,
  onCancel,
  isSaving,
  canSubmit,
  onSubmit,
  children,
}: DialogFormProps & { canSubmit: boolean; onSubmit: () => void; children: React.ReactNode }) {
  return (
    <form
      data-base-ui-swipe-ignore
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">{children}</div>
      <DialogFooter className="border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          {submitLabel ? "Cancel" : "Close"}
        </Button>
        {submitLabel && (
          <Button type="submit" disabled={isSaving || !canSubmit}>
            {isSaving && <Loader2 className="animate-spin" />}
            {submitLabel}
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}

/** What is wrong with a field, or else its hint. The field points to it with `aria-describedby`. */
export function FieldNote({ id, hint, error }: { id: string; hint?: string; error?: string }) {
  if (!hint && !error) return null;
  return (
    <p id={`${id}-hint`} className={error ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
      {error || hint}
    </p>
  );
}

/** One line of text, or more with `multiline`. A password gets a button to show it. */
export function TextField({
  id,
  label,
  value,
  onChange,
  multiline = false,
  hint,
  error,
  type,
  ...props
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  hint?: string;
  /** Shown in place of the hint */
  error?: string;
  type?: React.HTMLInputTypeAttribute;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  autoComplete?: string;
  inputMode?: "decimal";
}) {
  const [isShown, setIsShown] = useState(false);
  const isPassword = type === "password";
  const Field = multiline ? Textarea : Input;
  const field = (
    <Field
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={Boolean(error) || undefined}
      aria-describedby={hint || error ? `${id}-hint` : undefined}
      {...(!multiline && { type: isPassword && isShown ? "text" : type })}
      {...(isPassword && { className: "pr-10 pointer-coarse:pr-12" })}
      {...props}
    />
  );
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {isPassword ? (
        <div className="relative">
          {field}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-0 right-0 text-muted-foreground"
            aria-label={isShown ? "Hide password" : "Show password"}
            onClick={() => setIsShown(!isShown)}
          >
            {isShown ? <EyeOff /> : <Eye />}
          </Button>
        </div>
      ) : (
        field
      )}
      <FieldNote id={id} hint={hint} error={error} />
    </div>
  );
}

export function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
  whole = false,
  required = true,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  /** Without decimals */
  whole?: boolean;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        min="0"
        step={whole ? "1" : "0.01"}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={hint && `${id}-hint`}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function CheckField({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-2.5 has-data-disabled:cursor-not-allowed has-data-disabled:text-muted-foreground pointer-coarse:min-h-11">
      <Checkbox checked={checked} onCheckedChange={onChange} disabled={disabled} />
      <span>
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );
}
