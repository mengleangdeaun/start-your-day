"use client";

import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { FormSelect } from "@/components/form-select";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/lib/i18n/use-translation";
import { ApplicationValues, CustomQuestion } from "../types";
import { FieldRow, TextField, fieldId } from "./FormFields";

export default function AdditionalQuestionsSection({ questions }: { questions: CustomQuestion[] }) {
  const { t } = useTranslation();
  const { control, clearErrors } = useFormContext<ApplicationValues>();
  if (questions.length === 0) return null;

  return (
    <div className="space-y-5 border-t pt-6">
      <h3 className="text-sm font-semibold">{t("careers.apply.questionsSection.title")}</h3>

      {questions.map((question, index) => {
        const name = `answers.${index}` as const;
        const options = question.options ?? [];

        if (question.type === "text" || question.type === "paragraph") {
          return (
            <TextField
              key={index}
              name={name}
              label={question.label}
              required={question.required}
              multiline={question.type === "paragraph"}
            />
          );
        }

        return (
          <FieldRow key={index} name={name} label={question.label} required={question.required}>
            <Controller
              control={control}
              name={name}
              rules={{
                validate: (value) =>
                  !question.required || Boolean(value?.length) || t("careers.apply.validation.required"),
              }}
              render={({ field, fieldState }) => {
                const change = (value: string | string[]) => {
                  field.onChange(value);
                  clearErrors(name);
                };

                if (question.type === "select") {
                  return (
                    <FormSelect
                      id={fieldId(name)}
                      value={field.value as string}
                      onValueChange={(value) => change(value ?? "")}
                      placeholder={t("careers.apply.questionsSection.selectOption")}
                      options={options.map((option) => ({ value: option, label: option }))}
                      error={fieldState.invalid}
                    />
                  );
                }

                const chosen = Array.isArray(field.value) ? field.value : [];
                return (
                  <div role="group" aria-label={question.label}>
                    {options.map((option, optionIndex) => (
                      <label
                        key={option}
                        className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm pointer-coarse:min-h-11"
                      >
                        <Checkbox
                          id={optionIndex === 0 ? fieldId(name) : undefined}
                          aria-invalid={fieldState.invalid || undefined}
                          checked={chosen.includes(option)}
                          onCheckedChange={(checked) =>
                            change(checked ? [...chosen, option] : chosen.filter((item) => item !== option))
                          }
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                );
              }}
            />
          </FieldRow>
        );
      })}
    </div>
  );
}
