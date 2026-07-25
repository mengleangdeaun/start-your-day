"use client";

import React, { useState, useMemo } from "react";
import { Calendar as IconCalendar, X } from "lucide-react";
import { format, startOfDay, endOfDay, getYear, setMonth, setYear } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DateRangePreset {
  label: string;
  value: number | "today" | "yesterday" | "week" | "month" | "year";
  description?: string;
}

export interface DateRangePickerProps {
  value?: DateRange;
  onChange: (range: DateRange | undefined) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  align?: "start" | "center" | "end";
  presets?: DateRangePreset[];
  minDate?: Date;
  maxDate?: Date;
  fromYear?: number;
  toYear?: number;
  error?: string;
  showClear?: boolean;
}

const DEFAULT_PRESETS: DateRangePreset[] = [
  { label: "Today", value: "today", description: "Current day" },
  { label: "Yesterday", value: "yesterday", description: "Previous day" },
  { label: "Last 7 days", value: -7, description: "Week to date" },
  { label: "Last 30 days", value: -30, description: "Month to date" },
  { label: "This week", value: "week", description: "Monday to today" },
  { label: "This month", value: "month", description: "Month to date" },
  { label: "This year", value: "year", description: "Year to date" },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function DateRangePicker({
  value,
  onChange,
  label,
  placeholder = "Select date range",
  disabled = false,
  required = false,
  className,
  align = "start",
  presets = DEFAULT_PRESETS,
  minDate,
  maxDate = new Date(new Date().getFullYear() + 10, 11, 31),
  fromYear,
  toYear,
  error,
  showClear = true,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalRange, setInternalRange] = useState<DateRange | undefined>(value);
  const [selectedMonth, setSelectedMonth] = useState<Date | undefined>(
    value?.from || new Date()
  );

  const currentYear = getYear(new Date());
  const minYear = fromYear ?? currentYear - 80;
  const maxYear = toYear ?? currentYear + 20;

  const years = useMemo(
    () => Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i),
    [minYear, maxYear]
  );

  // Adjust state during rendering when prop value changes (avoids cascading render warning)
  const [prevValue, setPrevValue] = useState(value);
  if (
    value?.from?.getTime() !== prevValue?.from?.getTime() ||
    value?.to?.getTime() !== prevValue?.to?.getTime()
  ) {
    setPrevValue(value);
    setInternalRange(value);
    if (value?.from) {
      setSelectedMonth(value.from);
    }
  }

  const handlePresetSelect = (preset: DateRangePreset) => {
    const today = new Date();
    let from: Date;
    let to: Date = endOfDay(today);

    switch (preset.value) {
      case "today":
        from = startOfDay(today);
        to = endOfDay(today);
        break;
      case "yesterday": {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        from = startOfDay(yesterday);
        to = endOfDay(yesterday);
        break;
      }
      case "week": {
        const day = today.getDay();
        const diff = today.getDate() - day + (day === 0 ? -6 : 1);
        from = startOfDay(new Date(today.setDate(diff)));
        break;
      }
      case "month":
        from = startOfDay(new Date(today.getFullYear(), today.getMonth(), 1));
        break;
      case "year":
        from = startOfDay(new Date(today.getFullYear(), 0, 1));
        break;
      default:
        from = startOfDay(new Date(today.getTime() + preset.value * 24 * 60 * 60 * 1000));
        break;
    }

    const newRange = { from, to };
    setInternalRange(newRange);
    onChange(newRange);
    setIsOpen(false);
  };

  const handleCalendarSelect = (range: DateRange | undefined) => {
    setInternalRange(range);
  };

  const handleApply = () => {
    onChange(internalRange);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setInternalRange(value);
    setIsOpen(false);
  };

  const handleClear = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setInternalRange(undefined);
    onChange(undefined);
  };

  const formatDateDisplay = (date: Date | undefined) => {
    if (!date) return "";
    return format(date, "MMM dd, yyyy");
  };

  const formatRangeDisplay = () => {
    if (!internalRange?.from) return placeholder;

    const fromStr = formatDateDisplay(internalRange.from);
    const toStr = internalRange.to ? formatDateDisplay(internalRange.to) : "";

    if (!toStr) return fromStr;
    return `${fromStr} - ${toStr}`;
  };

  const calculateDayDifference = () => {
    if (!internalRange?.from || !internalRange?.to) return 0;
    const diffTime = Math.abs(internalRange.to.getTime() - internalRange.from.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const dayCount = calculateDayDifference();

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </Label>

          {internalRange?.from && (
            <Badge variant="outline" className="text-xs rounded-none">
              {dayCount} {dayCount === 1 ? "day" : "days"}
            </Badge>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger
            className={cn(
              "flex h-8.5 w-full items-center justify-start gap-2 border border-input bg-transparent dark:bg-input/30 dark:hover:bg-input/50 px-3 py-2 text-xs font-normal transition-colors focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 rounded-none cursor-pointer",
              !internalRange?.from && "text-muted-foreground",
              error && "border-destructive"
            )}
            disabled={disabled}
          >
            <IconCalendar className="mr-2 h-4 w-4 shrink-0" />
            <span className="truncate text-xs">{formatRangeDisplay()}</span>
          </PopoverTrigger>

          <PopoverContent
            className="w-auto p-0 rounded-none"
            align={align}
          >
            <div className="flex flex-col sm:flex-row">
              {/* Left Side: Presets */}
              <div className="w-full sm:w-36 flex flex-col p-2.5 border-r bg-muted/30">
                <h4 className="text-[11px] font-bold uppercase tracking-wider mb-2 text-muted-foreground px-1">
                  Quick Select
                </h4>
                <div className="space-y-1 max-h-[340px] overflow-y-auto">
                  {presets.map((preset) => (
                    <Button
                      key={`${preset.label}-${preset.value}`}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-xs rounded-none hover:border-l-2 hover:border-l-primary h-auto py-1 px-2"
                      onClick={() => handlePresetSelect(preset)}
                    >
                      <div className="text-left truncate">
                        <div className="font-medium truncate text-xs">{preset.label}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Right Side: Month/Year Dropdowns + Calendar + Actions */}
              <div className="w-full sm:w-auto p-4">
                {/* Month + Year selectors */}
                <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border">
                  <Select
                    value={selectedMonth ? MONTHS[selectedMonth.getMonth()] : MONTHS[new Date().getMonth()]}
                    onValueChange={(val) => {
                      const monthIdx = MONTHS.indexOf(val || "");
                      if (monthIdx !== -1) {
                        setSelectedMonth((prev) => setMonth(prev || new Date(), monthIdx));
                      }
                    }}
                  >
                    <SelectTrigger className="flex-1 h-8 text-xs rounded-none">
                      <SelectValue placeholder="Month" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none max-h-60 overflow-y-auto">
                      {MONTHS.map((m) => (
                        <SelectItem key={m} value={m} className="rounded-none">
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedMonth ? String(getYear(selectedMonth)) : String(getYear(new Date()))}
                    onValueChange={(val) =>
                      setSelectedMonth((prev) => setYear(prev || new Date(), Number(val || getYear(new Date()))))
                    }
                  >
                    <SelectTrigger className="w-[110px] h-8 text-xs rounded-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-60 overflow-y-auto w-[110px] rounded-none">
                      {years.map((y) => (
                        <SelectItem key={y} value={String(y)} className="rounded-none">
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Calendar */}
                <Calendar
                  mode="range"
                  selected={internalRange}
                  onSelect={handleCalendarSelect}
                  month={selectedMonth}
                  onMonthChange={setSelectedMonth}
                  numberOfMonths={1}
                  disabled={(date: Date) => {
                    if (minDate && date < minDate) return true;
                    if (maxDate && date > maxDate) return true;
                    return false;
                  }}
                  className="p-0 mt-2 mb-2 rounded-none"
                />

                {/* Selected Range Preview */}
                <div className="mt-3 p-2 bg-muted/40 rounded-none text-xs">
                  <div className="font-semibold">Selected Range:</div>
                  <div className="text-muted-foreground mt-0.5">
                    {internalRange?.from ? (
                      internalRange.to ? (
                        `${formatDateDisplay(internalRange.from)} - ${formatDateDisplay(internalRange.to)}`
                      ) : (
                        `${formatDateDisplay(internalRange.from)} (Select end date)`
                      )
                    ) : (
                      "Select start date"
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between items-center mt-4 pt-3 border-t">
                  <div>
                    {showClear && internalRange && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleClear(e)}
                        disabled={disabled}
                        className="h-8 text-xs rounded-none"
                      >
                        <X className="h-3.5 w-3.5 mr-1" />
                        Clear
                      </Button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCancel}
                      className="h-8 text-xs rounded-none"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleApply}
                      disabled={!internalRange?.from}
                      className="h-8 text-xs rounded-none"
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {showClear && value?.from && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-none"
            onClick={(e) => handleClear(e)}
            disabled={disabled}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {error && (
        <p className="text-xs font-medium text-destructive">{error}</p>
      )}
    </div>
  );
}

export default DateRangePicker;
