"use client";

import React from "react";
import { FieldPath, useFormContext } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/use-translation";
import { ApplicationValues } from "../types";

export type FieldName = FieldPath<ApplicationValues>;

/** Labels under `careers.apply`, for the form and the review. */
export const LABELS = {
  full_name: "personalSection.fullName",
  email: "personalSection.email",
  phone: "personalSection.phone",
  age: "personalSection.age",
  current_address: "personalSection.address",
  facebook: "personalSection.facebook",
  tiktok: "personalSection.tiktok",
  linkedin: "personalSection.linkedin",
  telegram: "personalSection.telegram",
  portfolio: "personalSection.portfolio",
  other_links: "personalSection.otherLinks",
  current_position: "professionalSection.currentPosition",
  current_company: "professionalSection.currentCompany",
  years_experience: "professionalSection.yearsOfExperience",
  current_salary: "professionalSection.currentSalary",
  expected_salary: "professionalSection.expectedSalary",
  how_heard_about: "professionalSection.howHeardAbout",
  available_start_date: "professionalSection.availableStartDate",
  cover_letter: "documentsSection.coverLetterLabel",
  cv_file: "documentsSection.resumeLabel",
} as const;

export const fieldId = (name: FieldName) => name.replace(".", "-");

interface FieldRowProps {
  name: FieldName;
  /** Only for the questions of a job; the other fields have theirs in LABELS */
  label?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** A label, its field and the message when something is wrong. */
export function FieldRow({ name, label, required, className, children }: FieldRowProps) {
  const { t } = useTranslation();
  const { getFieldState, formState } = useFormContext<ApplicationValues>();
  const { error } = getFieldState(name, formState);

  return (
    // The margin keeps the label in view, under the fixed header, when the form jumps to a wrong field
    <Field className={cn("**:scroll-mt-28", className)}>
      <FieldLabel htmlFor={fieldId(name)}>
        <span>
          {label ?? t(`careers.apply.${LABELS[name as keyof typeof LABELS]}`)}
          {required && (
            <span aria-hidden className="text-destructive">
              {" "}
              *
            </span>
          )}
        </span>
      </FieldLabel>
      {children}
      <FieldError id={`${fieldId(name)}-error`}>{error?.message}</FieldError>
    </Field>
  );
}

interface TextFieldProps extends Omit<React.ComponentProps<"input">, "name"> {
  name: FieldName;
  label?: string;
  multiline?: boolean;
  /** Lowest and highest number the CRM takes */
  range?: [number, number];
}

export function TextField({
  name,
  label,
  multiline,
  range,
  required,
  className,
  ...props
}: TextFieldProps) {
  const { t } = useTranslation();
  const { register, clearErrors, getFieldState, formState } = useFormContext<ApplicationValues>();
  const { invalid } = getFieldState(name, formState);

  const check = (input: unknown) => {
    const value = String(input ?? "").trim();
    if (!value) return required ? t("careers.apply.validation.required") : true;
    if (props.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return t("careers.apply.validation.email");
    }
    if (range && !(Number(value) >= range[0] && Number(value) <= range[1])) {
      return t("careers.apply.validation.range", { min: range[0], max: range[1].toLocaleString("en-US") });
    }
    return true;
  };

  const control = {
    id: fieldId(name),
    "aria-required": required,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? `${fieldId(name)}-error` : undefined,
    placeholder: props.placeholder,
    ...register(name, { validate: check, onChange: () => clearErrors(name) }),
  };

  return (
    <FieldRow name={name} label={label} required={required} className={className}>
      {multiline ? (
        <Textarea {...control} />
      ) : (
        <Input maxLength={255} {...(range && { type: "number", step: "any" })} {...props} {...control} />
      )}
    </FieldRow>
  );
}
