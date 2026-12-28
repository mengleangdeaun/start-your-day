"use client";

import React from "react";
import { GripVertical, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Option } from "../../../types/quiz";

export interface OptionWithTempId extends Option {
  tempId: string;
}

interface SortableOptionItemProps {
  opt: OptionWithTempId;
  oIdx: number;
  qIdx: number;
  questionType: string;
  onOptionChange: (qIdx: number, oIdx: number, field: keyof Option, value: any) => void;
  onRemoveOption: (qIdx: number, oIdx: number) => void;
  isDisableRemove: boolean;
  /** The checkbox is not a native control, so it does not follow a disabled fieldset */
  disabled: boolean;
}

export function SortableOptionItem({
  opt,
  oIdx,
  qIdx,
  questionType,
  onOptionChange,
  onRemoveOption,
  isDisableRemove,
  disabled,
}: SortableOptionItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: opt.tempId,
    disabled,
  });
  const letter = String.fromCharCode(65 + oIdx);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex items-center gap-2 rounded-lg",
        isDragging && "relative z-20 bg-card shadow-md"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Move option ${letter}`}
        className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing disabled:opacity-50"
      >
        <GripVertical className="size-4" />
      </button>

      <Checkbox
        checked={opt.is_correct}
        disabled={disabled}
        onCheckedChange={(checked) => onOptionChange(qIdx, oIdx, "is_correct", checked)}
        className={questionType === "single_choice" ? "rounded-full" : undefined}
        aria-label={`Option ${letter} is correct`}
      />

      <Input
        placeholder={`Option ${letter}`}
        aria-label={`Option ${letter}`}
        value={opt.option_text}
        onChange={(e) => onOptionChange(qIdx, oIdx, "option_text", e.target.value)}
        className="flex-1"
      />

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={isDisableRemove}
        onClick={() => onRemoveOption(qIdx, oIdx)}
        aria-label={`Remove option ${letter}`}
        className="text-muted-foreground"
      >
        <Trash2 />
      </Button>
    </div>
  );
}
