"use client";

import React from "react";
import { ArrowUp, ArrowDown, Trash2, Plus } from "lucide-react";
import { DndContext, closestCorners, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/form-select";
import { Question, Option, QuestionType } from "../../../types/quiz";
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
}: QuestionCardProps) {
  return (
    <div className="bg-muted/10 border border-border/60 p-5 space-y-4 relative shadow-xs transition-all hover:border-border">
      
      {/* Question Toolbar */}
      <div className="flex justify-between items-center pb-3 border-b border-border/50">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Question {qIdx + 1}
        </span>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={qIdx === 0}
            onClick={() => moveQuestion(qIdx, "up")}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Move Up"
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={qIdx === questionsLength - 1}
            onClick={() => moveQuestion(qIdx, "down")}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Move Down"
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => handleRemoveQuestion(qIdx)}
            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 ml-1"
            title="Delete Question"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Question Configuration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 space-y-1.5">
          <Label className="text-xs text-muted-foreground">Question Text *</Label>
          <Input
            type="text"
            required
            value={q.question_text}
            onChange={(e) => handleQuestionChange(qIdx, "question_text", e.target.value)}
            className="h-10 bg-background"
            placeholder="Enter question text here..."
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Question Type</Label>
          <FormSelect
            value={q.question_type}
            onValueChange={(val) => handleQuestionChange(qIdx, "question_type", val as QuestionType)}
            options={[
              { value: "single_choice", label: "Single Choice" },
              { value: "multiple_choice", label: "Multiple Choice" },
              { value: "text", label: "Text Response" },
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Points *</Label>
          <Input
            type="number"
            required
            min={1}
            value={q.points}
            onChange={(e) => handleQuestionChange(qIdx, "points", parseInt(e.target.value, 10) || 0)}
            className="h-10 bg-background font-mono"
          />
        </div>
      </div>

      {/* Choices Section (Hidden if text explanation) */}
      {q.question_type !== "text" && (
        <div className="space-y-3 pt-2">
          <div className="flex justify-between items-center pb-1">
            <span className="text-xs font-semibold text-muted-foreground">Choices List</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleAddOption(qIdx)}
              className="h-7 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10 px-2"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Choice
            </Button>
          </div>

          <DndContext
            sensors={dndSensors}
            collisionDetection={closestCorners}
            onDragEnd={(event) => handleOptionsDragEnd(qIdx, event)}
            modifiers={[restrictToVerticalAxis]}
          >
            <SortableContext
              items={q.options.map((opt, oIdx) => opt.tempId || opt.ulid || opt.id?.toString() || `opt_${qIdx}_${oIdx}`)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {(q.options || []).map((opt, oIdx) => (
                  <SortableOptionItem
                    key={opt.tempId || opt.ulid || opt.id?.toString() || `opt_${qIdx}_${oIdx}`}
                    opt={opt}
                    oIdx={oIdx}
                    qIdx={qIdx}
                    questionType={q.question_type}
                    onOptionChange={handleOptionChange}
                    onRemoveOption={handleRemoveOption}
                    isDisableRemove={(q.options || []).length <= 2}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}