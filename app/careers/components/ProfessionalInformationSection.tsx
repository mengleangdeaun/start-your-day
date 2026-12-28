"use client";

import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { FormSelect } from "@/components/form-select";
import { DatePicker } from "@/components/shared/date-picker";
import { useTranslation } from "@/lib/i18n/use-translation";
import { getToday } from "@/lib/today";
import { ApplicationValues } from "../types";
import { FieldRow, TextField } from "./FormFields";

/** What the CRM stores, and its name under `professionalSection.sources`. */
export const SOURCES = {
  Facebook: "facebook",
  TikTok: "tiktok",
  Telegram: "telegram",
  LinkedIn: "linkedin",
  "Job Board": "jobBoard",
  "Company Website": "companyWebsite",
  Khmer24: "khmer24",
  Referral: "referral",
  Other: "other",
};

const MAX_SALARY = 1_000_000;

export default function ProfessionalInformationSection() {
  const { t } = useTranslation();
  const { control } = useFormContext<ApplicationValues>();
  const text = (key: string) => t(`careers.apply.professionalSection.${key}`);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="current_position" placeholder={text("currentPositionPlaceholder")} />
        <TextField name="current_company" placeholder={text("currentCompanyPlaceholder")} />
      </div>

      <div className="grid items-end gap-5 sm:grid-cols-3">
        <TextField
          name="years_experience"
          range={[0, 99.9]}
          placeholder={text("yearsOfExperiencePlaceholder")}
        />
        <TextField
          name="current_salary"
          range={[0, MAX_SALARY]}
          placeholder={text("currentSalaryPlaceholder")}
        />
        <TextField
          name="expected_salary"
          range={[0, MAX_SALARY]}
          placeholder={text("expectedSalaryPlaceholder")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldRow name="how_heard_about">
          <Controller
            control={control}
            name="how_heard_about"
            render={({ field }) => (
              <FormSelect
                id="how_heard_about"
                value={field.value}
                onValueChange={(value) => field.onChange(value ?? "")}
                placeholder={text("selectSource")}
                options={Object.entries(SOURCES).map(([value, key]) => ({
                  value,
                  label: text(`sources.${key}`),
                }))}
              />
            )}
          />
        </FieldRow>
        <FieldRow name="available_start_date">
          <Controller
            control={control}
            name="available_start_date"
            render={({ field }) => (
              <DatePicker
                id="available_start_date"
                value={field.value}
                onChange={field.onChange}
                minDate={getToday().from}
                placeholder={text("pickDate")}
                allowClear
              />
            )}
          />
        </FieldRow>
      </div>
    </>
  );
}
