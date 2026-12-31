"use client";

import React, { useState, useMemo } from "react";
import { ChevronDown, Search, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClass } from "@/components/ui/control";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface Option {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  /** For the `htmlFor` of its label */
  id?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  error?: boolean;
  disabled?: boolean;
  allowClear?: boolean;
  /** The id of its hint or error */
  describedBy?: string;
}

export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = "Select an option",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  className,
  error,
  disabled = false,
  allowClear = true,
  describedBy,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    const lowerSearch = search.toLowerCase();
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(lowerSearch)
    );
  }, [options, search]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    setSearch("");
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    handleOpenChange(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setSearch("");
  };

  return (
    // While open, the popover adds hidden elements next to the button. The div keeps them out of
    // the spacing around it.
    <div className={cn("w-full", className)}>
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          id={id}
          disabled={disabled}
          aria-invalid={error || undefined}
          aria-describedby={describedBy}
          className={cn(
            controlClass,
            "flex h-9 w-full items-center justify-between gap-2 px-3 text-left pointer-coarse:min-h-11",
            className
          )}
        >
          <span className={cn("truncate", !selectedOption && "text-subtle-foreground")}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
            {allowClear && value && selectedOption && !disabled && (
              <X
                className="h-3.5 w-3.5 hover:text-foreground cursor-pointer"
                onClick={handleClear}
              />
            )}
            <ChevronDown className="h-4 w-4" />
          </div>
        </PopoverTrigger>

        <PopoverContent className="max-h-(--available-height) w-(--anchor-width) gap-0 overflow-hidden p-0">
          <div className="flex shrink-0 items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              className="flex h-10 w-full bg-transparent text-sm outline-none placeholder:text-subtle-foreground pointer-coarse:h-11 pointer-coarse:text-base"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="max-h-60 min-h-0 overflow-y-auto overscroll-contain p-1">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {emptyMessage}
              </div>
            ) : (
              filteredOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  className={cn(
                    "relative flex min-h-9 w-full select-none items-center rounded-lg px-2 py-1 text-left text-sm hover:bg-accent focus-visible:-outline-offset-2 pointer-coarse:min-h-11",
                    value === opt.value && "bg-accent"
                  )}
                >
                  <Check
                    className={cn(
                      "mr-1.5 h-4 w-4 shrink-0",
                      value === opt.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {opt.label}
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
