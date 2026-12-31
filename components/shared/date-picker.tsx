"use client";

import * as React from "react";
import { format, parseISO, isValid } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { controlClass } from "@/components/ui/control";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  /** For the `htmlFor` of its label */
  id?: string;
  value?: string | Date;
  onChange?: (date: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
  align?: "start" | "center" | "end";
  allowClear?: boolean;
  /** Lists of months and years, for dates that are far away such as a birthday */
  chooseYear?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  disabled = false,
  minDate,
  maxDate,
  className,
  align = "start",
  allowClear = false,
  chooseYear = false,
}: DatePickerProps) {
  const isMobile = useIsMobile();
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
    // While open, the popover adds hidden elements next to the button. The div keeps them out of
    // the spacing of the form around it.
    <div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={id}
          disabled={disabled}
          className={cn(
            controlClass,
            "flex h-9 w-full items-center justify-between px-3 pointer-coarse:min-h-11",
            !parsedDate && "text-subtle-foreground",
            className
          )}
        >
          <div className="flex items-center gap-2 truncate">
            <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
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

        <PopoverContent
          className="max-h-(--available-height) w-auto overflow-y-auto p-0"
          align={align}
          // A phone has no room above or below the field, so the calendar may cover it
          collisionAvoidance={isMobile ? { side: "shift" } : undefined}
        >
          <Calendar
            mode="single"
            captionLayout={chooseYear ? "dropdown" : "label"}
            selected={parsedDate}
            onSelect={handleSelect}
            defaultMonth={parsedDate || new Date()}
            disabled={(date) => {
              if (minDate && date < minDate) return true;
              if (maxDate && date > maxDate) return true;
              return false;
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
