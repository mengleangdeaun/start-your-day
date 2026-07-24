import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectTrigger,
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
  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)),
    [options, value]
  );

  return (
    <Select value={value || ""} onValueChange={(val) => onValueChange?.(val)}>
      <SelectTrigger
        className={cn(
          "w-full bg-input/40 border-border/50 text-left justify-between rounded-none h-10 px-3.5",
          error && "border-destructive! focus-visible:ring-destructive!",
          className
        )}
      >
        {selectedOption ? (
          <span className="flex-1 text-left">{selectedOption.label}</span>
        ) : (
          <span className="flex-1 text-left text-muted-foreground">{placeholder}</span>
        )}
      </SelectTrigger>
      <SelectContent className="bg-popover rounded-none shadow-lg min-w-[200px] p-1.5 z-50">
        {options.map((opt) => (
          <SelectItem key={opt.value} value={String(opt.value)}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
