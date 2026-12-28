"use client";

import React from "react";
import { ArrowUp, ArrowDown, Trash2, Plus } from "lucide-react";
import { DndContext, closestCorners, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/form-select";
import { Question, Option, questionTypeOptions } from "../../../types/quiz";
import { SortableOptionItem, OptionWithTempId } from "./sortable-option-item";

export interface QuestionWithTempIdOptions extends Omit<Question, "options"> {
  options: OptionWithTempId[];
}

interface QuestionCardProps {
  q: QuestionWithTempIdOptions;
  qIdx: number;
  questionsLength: number;
  moveQuestion: (index: number, direction: "up" | "down") => void;
  handleRemoveQuestion: (qIdx: number) => void;
  handleQuestionChange: (qIdx: number, field: keyof Question, value: any) => void;
  handleAddOption: (qIdx: number) => void;
  handleRemoveOption: (qIdx: number, oIdx: number) => void;
  handleOptionChange: (qIdx: number, oIdx: number, field: keyof Option, value: any) => void;
  dndSensors: any;
  handleOptionsDragEnd: (qIdx: number, event: DragEndEvent) => void;
  disabled: boolean;
}

export function QuestionCard({
  q,
  qIdx,
  questionsLength,
  moveQuestion,
  handleRemoveQuestion,
  handleQuestionChange,
  handleAddOption,
  handleRemoveOption,
  handleOptionChange,
  dndSensors,
  handleOptionsDragEnd,
  disabled,
}: QuestionCardProps) {
  const number = qIdx + 1;

  return (
    // Visible, so a list below the last option is not cut off
    <Card className="overflow-visible">
      <CardContent className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Question {number}</h2>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={qIdx === 0}
              onClick={() => moveQuestion(qIdx, "up")}
              aria-label={`Move question ${number} up`}
            >
              <ArrowUp />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={qIdx === questionsLength - 1}
              onClick={() => moveQuestion(qIdx, "down")}
              aria-label={`Move question ${number} down`}
            >
              <ArrowDown />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => handleRemoveQuestion(qIdx)}
              aria-label={`Remove question ${number}`}
            >
              <Trash2 />
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`question-${number}`}>Question text *</Label>
          <Textarea
            id={`question-${number}`}
            value={q.question_text}
            onChange={(e) => handleQuestionChange(qIdx, "question_text", e.target.value)}
            className="min-h-9"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Type</Label>
            <FormSelect
              value={q.question_type}
              onValueChange={(val) => handleQuestionChange(qIdx, "question_type", val)}
              options={questionTypeOptions}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`question-${number}-points`}>Points *</Label>
            <Input
              id={`question-${number}-points`}
              type="number"
              min={0}
              value={q.points}
              onChange={(e) =>
                handleQuestionChange(qIdx, "points", parseInt(e.target.value, 10) || 0)
              }
            />
          </div>
        </div>

        {q.question_type !== "text" && (
          <div className="space-y-2">
            <p className="font-medium">Options *</p>
            <p className="text-xs text-muted-foreground">
              {q.question_type === "single_choice"
                ? "Tick the correct option."
                : "Tick every correct option."}
            </p>
            <DndContext
              id={`options-${qIdx}`}
              sensors={dndSensors}
              collisionDetection={closestCorners}
              onDragEnd={(event) => handleOptionsDragEnd(qIdx, event)}
              modifiers={[restrictToVerticalAxis]}
            >
              <SortableContext
                items={q.options.map((opt) => opt.tempId)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => (
                    <SortableOptionItem
                      key={opt.tempId}
                      opt={opt}
                      oIdx={oIdx}
                      qIdx={qIdx}
                      questionType={q.question_type}
                      onOptionChange={handleOptionChange}
                      onRemoveOption={handleRemoveOption}
                      isDisableRemove={q.options.length <= 2}
                      disabled={disabled}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleAddOption(qIdx)}
            >
              <Plus />
              Add option
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
