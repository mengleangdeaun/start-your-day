"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Clock } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface TimePickerProps {
  value?: string; // 24-hr format "HH:mm", e.g. "09:00" or "14:30"
  onChange?: (time: string) => void; // returns "HH:mm"
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  align?: "start" | "center" | "end";
}

const parseTimeTo24h = (inputStr: string): string | null => {
  const str = inputStr.trim().toUpperCase();
  if (!str) return null;

  const isPM = str.includes("PM");
  const isAM = str.includes("AM");
  const cleanStr = str.replace(/(AM|PM)/g, "").trim();

  const parts = cleanStr.split(":");
  let h = parseInt(parts[0], 10);
  let m = parts.length > 1 ? parseInt(parts[1], 10) : 0;

  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }

  if (isPM) {
    if (h < 12) h += 12;
  } else if (isAM) {
    if (h === 12) h = 0;
  }

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const ITEM_HEIGHT = 28; // height in px of each item
const VISIBLE_ITEMS = 5; // 2 items above, 1 selected in middle, 2 items below
const CONTAINER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS; // 140px
const PADDING = (CONTAINER_HEIGHT - ITEM_HEIGHT) / 2; // 56px

export function TimePicker({
  value = "09:00",
  onChange,
  placeholder = "09:00 AM",
  disabled = false,
  className,
  align = "end",
}: TimePickerProps) {
  const [open, setOpen] = useState(false);

  const hoursScrollRef = useRef<HTMLDivElement>(null);
  const minutesScrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);
  const hoursTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const minutesTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const hoursList = useMemo(
    () => Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
    []
  );
  const minutesList = useMemo(
    () => Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0")),
    []
  );

  // Parse 24-hr "HH:mm" into 12-hr parts
  const { hour12, minute, period } = useMemo(() => {
    if (!value || !value.includes(":")) {
      return { hour12: "09", minute: "00", period: "AM" as const };
    }
    const [hStr, mStr] = value.split(":");
    let h = parseInt(hStr, 10);
    if (isNaN(h)) h = 9;
    const m = mStr ? mStr.padStart(2, "0") : "00";

    const periodVal = h >= 12 ? ("PM" as const) : ("AM" as const);
    let h12 = h % 12;
    if (h12 === 0) h12 = 12;

    return {
      hour12: String(h12).padStart(2, "0"),
      minute: m,
      period: periodVal,
    };
  }, [value]);

  const displayTime = useMemo(() => {
    if (!value) return "";
    return `${hour12}:${minute} ${period}`;
  }, [hour12, minute, period, value]);

  const [inputValue, setInputValue] = useState(displayTime);

  useEffect(() => {
    setInputValue(displayTime);
  }, [displayTime]);

  // Center scroll position when popover opens or value changes externally
  useEffect(() => {
    if (open) {
      isProgrammaticScrollRef.current = true;
      const hIdx = hoursList.indexOf(hour12);
      if (hIdx !== -1 && hoursScrollRef.current) {
        hoursScrollRef.current.scrollTop = hIdx * ITEM_HEIGHT;
      }

      const mIdx = minutesList.indexOf(minute);
      if (mIdx !== -1 && minutesScrollRef.current) {
        minutesScrollRef.current.scrollTop = mIdx * ITEM_HEIGHT;
      }

      const timer = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [open, hour12, minute, hoursList, minutesList]);

  const updateTime = (newH12: string, newM: string, newPeriod: "AM" | "PM") => {
    let h = parseInt(newH12, 10);
    if (isNaN(h)) h = 12;

    if (newPeriod === "PM" && h < 12) {
      h += 12;
    } else if (newPeriod === "AM" && h === 12) {
      h = 0;
    }

    const h24Str = String(h).padStart(2, "0");
    const formatted = `${h24Str}:${newM}`;
    if (onChange) {
      onChange(formatted);
    }
  };

  const handleHoursScroll = () => {
    if (isProgrammaticScrollRef.current) return;
    if (!hoursScrollRef.current) return;

    if (hoursTimeoutRef.current) clearTimeout(hoursTimeoutRef.current);

    hoursTimeoutRef.current = setTimeout(() => {
      if (!hoursScrollRef.current) return;
      const scrollTop = hoursScrollRef.current.scrollTop;
      const idx = Math.round(scrollTop / ITEM_HEIGHT);
      const clampedIdx = Math.max(0, Math.min(hoursList.length - 1, idx));
      const selectedH = hoursList[clampedIdx];
      if (selectedH && selectedH !== hour12) {
        updateTime(selectedH, minute, period);
      }
    }, 80);
  };

  const handleMinutesScroll = () => {
    if (isProgrammaticScrollRef.current) return;
    if (!minutesScrollRef.current) return;

    if (minutesTimeoutRef.current) clearTimeout(minutesTimeoutRef.current);

    minutesTimeoutRef.current = setTimeout(() => {
      if (!minutesScrollRef.current) return;
      const scrollTop = minutesScrollRef.current.scrollTop;
      const idx = Math.round(scrollTop / ITEM_HEIGHT);
      const clampedIdx = Math.max(0, Math.min(minutesList.length - 1, idx));
      const selectedM = minutesList[clampedIdx];
      if (selectedM && selectedM !== minute) {
        updateTime(hour12, selectedM, period);
      }
    }, 80);
  };

  const scrollToHourIndex = (index: number) => {
    isProgrammaticScrollRef.current = true;
    if (hoursScrollRef.current) {
      hoursScrollRef.current.scrollTo({
        top: index * ITEM_HEIGHT,
        behavior: "smooth",
      });
    }
    updateTime(hoursList[index], minute, period);
    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 200);
  };

  const scrollToMinuteIndex = (index: number) => {
    isProgrammaticScrollRef.current = true;
    if (minutesScrollRef.current) {
      minutesScrollRef.current.scrollTo({
        top: index * ITEM_HEIGHT,
        behavior: "smooth",
      });
    }
    updateTime(hour12, minutesList[index], period);
    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 200);
  };

  const handlePeriodChange = (val: "AM" | "PM") => {
    updateTime(hour12, minute, val);
  };

  const handleInputBlur = () => {
    const parsed = parseTimeTo24h(inputValue);
    if (parsed) {
      if (onChange) onChange(parsed);
    } else {
      setInputValue(displayTime);
    }
  };

  return (
    <div className={cn("relative flex items-center w-full", className)}>
      <Input
        type="text"
        value={inputValue}
        disabled={disabled}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleInputBlur}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleInputBlur();
        }}
        placeholder={placeholder}
        className="h-8 text-xs pr-8 rounded-none"
      />

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          disabled={disabled}
          tabIndex={-1}
          className="absolute right-0 top-0 bottom-0 px-2.5 flex items-center justify-center text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer disabled:pointer-events-none disabled:opacity-50"
          aria-label="Open time picker"
        >
          <Clock className="h-3.5 w-3.5" />
        </PopoverTrigger>

        <PopoverContent className="w-auto p-3 rounded-none" align={align} side="bottom" sideOffset={4}>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              {/* Hours Wheel Column */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-muted-foreground font-semibold mb-1">HH</span>
                <div className="relative border border-border bg-background rounded-none select-none overflow-hidden">
                  {/* Fixed Center Selection Highlight Bar */}
                  <div
                    className="absolute left-0 right-0 pointer-events-none bg-primary/10 border-y border-primary/40 z-0"
                    style={{
                      top: PADDING,
                      height: ITEM_HEIGHT,
                    }}
                  />

                  {/* Scrollable Wheel Container */}
                  <div
                    ref={hoursScrollRef}
                    onScroll={handleHoursScroll}
                    className="w-11 overflow-y-auto snap-y snap-mandatory relative z-10 no-scrollbar!"
                    style={{
                      height: CONTAINER_HEIGHT,
                      paddingTop: PADDING,
                      paddingBottom: PADDING,
                    }}
                  >
                    {hoursList.map((h, idx) => {
                      const isSelected = hour12 === h;
                      return (
                        <div
                          key={h}
                          onClick={() => scrollToHourIndex(idx)}
                          className={cn(
                            "h-[28px] text-xs flex items-center justify-center snap-center cursor-pointer transition-all duration-150 font-medium",
                            isSelected
                              ? "text-primary font-bold text-sm"
                              : "text-muted-foreground/60 hover:text-foreground"
                          )}
                        >
                          {h}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <span className="font-bold text-xs text-muted-foreground mt-4">:</span>

              {/* Minutes Wheel Column */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-muted-foreground font-semibold mb-1">MM</span>
                <div className="relative border border-border bg-background rounded-none select-none overflow-hidden">
                  {/* Fixed Center Selection Highlight Bar */}
                  <div
                    className="absolute left-0 right-0 pointer-events-none bg-primary/10 border-y border-primary/40 z-0"
                    style={{
                      top: PADDING,
                      height: ITEM_HEIGHT,
                    }}
                  />

                  {/* Scrollable Wheel Container */}
                  <div
                    ref={minutesScrollRef}
                    onScroll={handleMinutesScroll}
                    className="w-11 overflow-y-auto snap-y snap-mandatory relative z-10 no-scrollbar!"
                    style={{
                      height: CONTAINER_HEIGHT,
                      paddingTop: PADDING,
                      paddingBottom: PADDING,
                    }}
                  >
                    {minutesList.map((m, idx) => {
                      const isSelected = minute === m;
                      return (
                        <div
                          key={m}
                          onClick={() => scrollToMinuteIndex(idx)}
                          className={cn(
                            "h-[28px] text-xs flex items-center justify-center snap-center cursor-pointer transition-all duration-150 font-medium",
                            isSelected
                              ? "text-primary font-bold text-sm"
                              : "text-muted-foreground/60 hover:text-foreground"
                          )}
                        >
                          {m}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* AM / PM Segmented Control */}
              <div className="flex flex-col items-center ml-1">
                <span className="text-[10px] text-muted-foreground font-semibold mb-1">Period</span>
                <div className="flex flex-col gap-1.5 border border-border p-1 bg-muted/20">
                  <Button
                    type="button"
                    variant={period === "AM" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handlePeriodChange("AM")}
                    className="h-7 px-2.5 text-xs font-semibold rounded-none"
                  >
                    AM
                  </Button>
                  <Button
                    type="button"
                    variant={period === "PM" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handlePeriodChange("PM")}
                    className="h-7 px-2.5 text-xs font-semibold rounded-none"
                  >
                    PM
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t mt-1">
              <Button
                type="button"
                size="sm"
                onClick={() => setOpen(false)}
                className="h-7 text-xs rounded-none px-3"
              >
                Done
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default TimePicker;
