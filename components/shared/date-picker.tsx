"use client";

import * as React from "react";
import { format, parseISO, isValid } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  value?: string | Date;
  onChange?: (date: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
  align?: "start" | "center" | "end";
  allowClear?: boolean;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled = false,
  minDate,
  maxDate,
  className,
  align = "start",
  allowClear = false,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const parsedDate = React.useMemo(() => {
    if (!value) return undefined;
    if (value instanceof Date) return value;
    const d = parseISO(value);
    return isValid(d) ? d : undefined;
  }, [value]);

  const handleSelect = (date: Date | undefined) => {
    if (onChange) {
      if (date) {
        onChange(format(date, "yyyy-MM-dd"));
      } else {
        onChange("");
      }
    }
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onChange) onChange("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        className={cn(
          "flex h-8 w-full items-center justify-between border border-input bg-transparent dark:bg-input/30 dark:hover:bg-input/50 px-3 py-1.5 text-xs font-normal transition-colors focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 rounded-none cursor-pointer",
          !parsedDate && "text-muted-foreground",
          className
        )}
      >
        <div className="flex items-center gap-2 truncate">
          <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <span className="truncate">
            {parsedDate ? format(parsedDate, "MMM dd, yyyy") : placeholder}
          </span>
        </div>
        {allowClear && parsedDate && !disabled && (
          <X
            className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
            onClick={handleClear}
          />
        )}
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0 rounded-none" align={align}>
        <Calendar
          mode="single"
          selected={parsedDate}
          onSelect={handleSelect}
          defaultMonth={parsedDate || new Date()}
          disabled={(date) => {
            if (minDate && date < minDate) return true;
            if (maxDate && date > maxDate) return true;
            return false;
          }}
          className="rounded-none p-2"
        />
      </PopoverContent>
    </Popover>
  );
}
