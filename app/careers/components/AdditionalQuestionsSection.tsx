"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CustomQuestion } from "../types";

interface AdditionalQuestionsSectionProps {
  customQuestions: CustomQuestion[];
  customAnswers: Record<string, any>;
  onAnswerChange: (label: string, value: any) => void;
}

import { useTranslation } from "@/lib/i18n/use-translation";

export default function AdditionalQuestionsSection({
  customQuestions = [],
  customAnswers,
  onAnswerChange,
}: AdditionalQuestionsSectionProps) {
  const { t } = useTranslation();
  if (customQuestions.length === 0) return null;

  return (
    <div className="space-y-4 p-5 border border-border bg-card">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2">
        {t("careers.apply.questionsSection.title")}
      </h3>

      <div className="space-y-4">
        {customQuestions.map((q, idx) => {
          const value = customAnswers[q.label];

          return (
            <div key={idx} className="space-y-1.5">
              <Label className="text-xs font-medium">
                {q.label} {q.required && <span className="text-destructive">*</span>}
              </Label>

              {q.type === "text" && (
                <Input
                  value={value || ""}
                  onChange={(e) => onAnswerChange(q.label, e.target.value)}
                  className="text-base sm:text-xs"
                />
              )}

              {q.type === "paragraph" && (
                <Textarea
                  value={value || ""}
                  onChange={(e) => onAnswerChange(q.label, e.target.value)}
                  rows={3}
                  className="text-base sm:text-xs"
                />
              )}

              {q.type === "select" && (
                <Select value={value || ""} onValueChange={(val) => onAnswerChange(q.label, val)}>
                  <SelectTrigger className="h-9 text-base sm:text-xs rounded-none">
                    <SelectValue placeholder={t("careers.apply.questionsSection.selectOption")} />
                  </SelectTrigger>
                  <SelectContent className="rounded-none">
                    {(q.options || []).map((opt) => (
                      <SelectItem key={opt} value={opt} className="text-xs">
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {q.type === "checkbox" && (
                <div className="space-y-1.5 pt-1">
                  {(q.options || []).map((opt) => {
                    const currentArr: string[] = Array.isArray(value) ? value : [];
                    const isChecked = currentArr.includes(opt);

                    return (
                      <div key={opt} className="flex items-center gap-2">
                        <Checkbox
                          id={`chk-${idx}-${opt}`}
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              onAnswerChange(q.label, [...currentArr, opt]);
                            } else {
                              onAnswerChange(
                                q.label,
                                currentArr.filter((item) => item !== opt)
                              );
                            }
                          }}
                        />
                        <label htmlFor={`chk-${idx}-${opt}`} className="text-xs text-foreground cursor-pointer">
                          {opt}
                        </label>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
