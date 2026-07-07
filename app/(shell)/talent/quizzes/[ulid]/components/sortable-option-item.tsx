"use client";

import React from "react";
import { GripVertical, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Option } from "../../../types/quiz";

export interface OptionWithTempId extends Option {
  tempId?: string;
}

interface SortableOptionItemProps {
  opt: OptionWithTempId;
  oIdx: number;
  qIdx: number;
  questionType: string;
  onOptionChange: (qIdx: number, oIdx: number, field: keyof Option, value: any) => void;
  onRemoveOption: (qIdx: number, oIdx: number) => void;
  isDisableRemove: boolean;
}

export function SortableOptionItem({
  opt,
  oIdx,
  qIdx,
  questionType,
  onOptionChange,
  onRemoveOption,
  isDisableRemove,
}: SortableOptionItemProps) {
  const id = opt.tempId || opt.ulid || opt.id?.toString() || `opt_${qIdx}_${oIdx}`;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex gap-3 items-center p-2.5 bg-background border border-border/60 transition-all ${
        isDragging
          ? "shadow-lg border-primary/50 opacity-80 scale-[1.01] z-20 bg-muted/50"
          : "hover:shadow-xs hover:border-border"
      }`}
    >
      <div
        {...attributes}
        {...listeners}
        className="text-muted-foreground hover:text-foreground transition-colors cursor-grab active:cursor-grabbing p-1.5 hover:bg-muted shrink-0"
        title="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" />
      </div>

      <Checkbox
        checked={opt.is_correct}
        onCheckedChange={(checked) => onOptionChange(qIdx, oIdx, "is_correct", !!checked)}
        className={questionType === "single_choice" ? "rounded-full" : ""}
        title="Mark as correct answer"
      />

      <Input
        type="text"
        required
        placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
        value={opt.option_text}
        onChange={(e) => onOptionChange(qIdx, oIdx, "option_text", e.target.value)}
        className="h-9 flex-1 bg-background text-sm"
      />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={isDisableRemove}
        onClick={() => onRemoveOption(qIdx, oIdx)}
        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
        title="Remove Option"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}