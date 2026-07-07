import React from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface FormSelectProps {
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  options: { value: string | number; label: string }[];
  className?: string;
  error?: boolean;
}

export function FormSelect({
  value,
  onValueChange,
  placeholder,
  options,
  className,
  error,
}: FormSelectProps) {
  // Base UI Select trigger has a w-fit by default. We style it as w-full for consistent form sizing.
  return (
    <Select value={value || ""} onValueChange={(val) => onValueChange?.(val)}>
      <SelectTrigger
        className={cn(
          "w-full bg-input/40 border-border/50 text-left justify-between rounded-none h-10 px-3.5",
          error && "border-destructive! focus-visible:ring-destructive!",
          className
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="bg-popover border border-border/80 rounded-none shadow-lg min-w-[200px] p-1.5 z-50">
        {options.map((opt) => (
          <SelectItem key={opt.value} value={String(opt.value)}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
