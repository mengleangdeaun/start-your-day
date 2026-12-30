"use client";

import React, { useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { controlClass } from "@/components/ui/control";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface MultiSelectProps {
  /** For the `htmlFor` of its label */
  id?: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  searchPlaceholder?: string;
  disabled?: boolean;
}

/** Choose several from a list. What is chosen stays in view under the field. */
export function MultiSelect({
  id,
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = "Search...",
  disabled,
}: MultiSelectProps) {
  const [search, setSearch] = useState("");
  const found = options.filter((option) => option.label.toLowerCase().includes(search.trim().toLowerCase()));

  const toggle = (item: string) =>
    onChange(value.includes(item) ? value.filter((other) => other !== item) : [...value, item]);

  return (
    <div className="space-y-2">
      <Popover onOpenChange={() => setSearch("")}>
        <PopoverTrigger
          id={id}
          disabled={disabled}
          className={cn(
            controlClass,
            "flex h-9 w-full items-center justify-between gap-2 px-3 text-left pointer-coarse:min-h-11"
          )}
        >
          <span className={cn("truncate", value.length === 0 && "text-subtle-foreground")}>
            {value.length ? `${value.length} chosen` : placeholder}
          </span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent className="max-h-(--available-height) w-(--anchor-width) gap-0 overflow-hidden p-0">
          <div className="flex shrink-0 items-center border-b px-3">
            <Search aria-hidden className="mr-2 size-4 shrink-0 text-muted-foreground" />
            <input
              className="flex h-10 w-full bg-transparent text-sm outline-none placeholder:text-subtle-foreground pointer-coarse:h-11 pointer-coarse:text-base"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-60 min-h-0 overflow-y-auto overscroll-contain p-1">
            {found.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">No results found.</p>
            )}
            {found.map((option) => (
              <label
                key={option.value}
                className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-sm hover:bg-accent pointer-coarse:min-h-11"
              >
                <Checkbox checked={value.includes(option.value)} onCheckedChange={() => toggle(option.value)} />
                {option.label}
              </label>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <ul className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
          {value.map((item) => {
            const label = options.find((option) => option.value === item)?.label ?? "No longer in the list";
            return (
              <li key={item} className="max-w-full">
                <Badge variant="secondary" className="max-w-full pr-0.5 text-foreground">
                  <span className="truncate">{label}</span>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`Remove ${label}`}
                    onClick={() => toggle(item)}
                    className="rounded-full p-1 text-muted-foreground hover:text-foreground pointer-coarse:p-2"
                  >
                    <X aria-hidden className="size-3" />
                  </button>
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
