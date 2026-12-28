"use client";

import React from "react";
import { useFormContext } from "react-hook-form";
import { format, parseISO } from "date-fns";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";
import { ApplicationValues, CustomQuestion } from "../types";
import { CvFile } from "./DocumentsUploadSection";
import { LABELS } from "./FormFields";
import { SOURCES } from "./ProfessionalInformationSection";

interface ApplicationChecklistProps {
  questions: CustomQuestion[];
  onEdit: (step: number) => void;
  disabled: boolean;
}

/** Everything the applicant filled in, before it is sent. Empty fields are left out. */
export default function ApplicationChecklist({ questions, onEdit, disabled }: ApplicationChecklistProps) {
  const { t } = useTranslation();
  const values = useFormContext<ApplicationValues>().getValues();
  const source = SOURCES[values.how_heard_about as keyof typeof SOURCES];

  const row = (name: Exclude<keyof typeof LABELS, "cv_file">, shown: string = values[name]) =>
    [t(`careers.apply.${LABELS[name]}`), values[name].trim() && shown] as const;
  const dollars = (value: string) => `$${Number(value).toLocaleString("en-US")}`;

  const groups = [
    {
      step: 1,
      title: "careers.apply.personalSection.title",
      rows: [
        row("full_name"),
        row("phone"),
        row("email"),
        row("age"),
        row("current_address"),
        row("telegram"),
        row("facebook"),
        row("tiktok"),
        row("linkedin"),
        row("portfolio"),
        row("other_links"),
      ],
    },
    {
      step: 2,
      title: "careers.apply.professionalSection.title",
      rows: [
        row("current_position"),
        row("current_company"),
        row("years_experience"),
        row("current_salary", dollars(values.current_salary)),
        row("expected_salary", dollars(values.expected_salary)),
        row("how_heard_about", source && t(`careers.apply.professionalSection.sources.${source}`)),
        row(
          "available_start_date",
          values.available_start_date && format(parseISO(values.available_start_date), "MMM dd, yyyy")
        ),
      ],
    },
    {
      step: 3,
      title: "careers.apply.documentsSection.title",
      rows: [
        row("cover_letter"),
        ...questions.map((question, index) => {
          const answer = values.answers[index];
          return [question.label, Array.isArray(answer) ? answer.join(", ") : answer] as const;
        }),
      ],
    },
  ];

  return (
    <div className="divide-y">
      {groups.map(({ step, title, rows }) => {
        const filled = rows.filter(([, value]) => value);
        return (
          <section key={step} className="space-y-3 py-5 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{t(title)}</h3>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                aria-label={`${t("common.edit")}: ${t(title)}`}
                onClick={() => onEdit(step)}
              >
                <Pencil /> {t("common.edit")}
              </Button>
            </div>

            {step === 3 && values.cv_file && <CvFile file={values.cv_file} />}

            {filled.length > 0 ? (
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {filled.map(([label, value], index) => (
                  <div key={index} className={value && value.length > 60 ? "sm:col-span-2" : undefined}>
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="wrap-anywhere whitespace-pre-line">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              step === 2 && <p className="text-sm text-muted-foreground">—</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
