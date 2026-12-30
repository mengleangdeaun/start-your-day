import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface FormSelectProps {
  /** For the `htmlFor` of its label */
  id?: string;
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  options: { value: string | number; label: string }[];
  className?: string;
  error?: boolean;
}

export function FormSelect({
  id,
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
      <SelectTrigger id={id} aria-invalid={error || undefined} className={cn("w-full", className)}
      >
        {selectedOption ? (
          <span className="flex-1 text-left">{selectedOption.label}</span>
        ) : (
          <span className="flex-1 text-left text-subtle-foreground">{placeholder}</span>
        )}
      </SelectTrigger>
      <SelectContent align="end" side="bottom" className="min-w-50">
        {options.map((opt) => (
          <SelectItem key={opt.value} value={String(opt.value)}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
