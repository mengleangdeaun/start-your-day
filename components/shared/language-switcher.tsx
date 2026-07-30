"use client";

import React from "react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { Locale } from "@/lib/i18n/context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LANGUAGES: { code: Locale; label: string; flagSrc: string }[] = [
  { code: "en", label: "English", flagSrc: "/images/us.svg" },
  { code: "km", label: "ភាសាខ្មែរ", flagSrc: "/images/kh.svg" },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useTranslation();

  const activeLang = LANGUAGES.find((l) => l.code === locale) || LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`h-8 gap-2 px-2.5 text-xs font-medium border border-border bg-card hover:bg-accent cursor-pointer inline-flex items-center justify-center rounded-none transition-colors ${className || ""}`}
      >
        <img
          src={activeLang.flagSrc}
          alt={activeLang.label}
          width={20}
          height={14}
          className="h-3.5 w-5 object-cover shrink-0 rounded-xs border border-border/40"
        />
        <span className="hidden sm:inline-block font-semibold text-foreground">{activeLang.label}</span>
        <span className="sm:hidden uppercase font-semibold text-foreground">{activeLang.code}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-[130px]">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLocale(lang.code)}
            className={`flex items-center gap-2.5 text-xs cursor-pointer py-1.5 ${
              locale === lang.code ? "font-bold text-primary bg-accent/50" : ""
            }`}
          >
            <img
              src={lang.flagSrc}
              alt={lang.label}
              width={20}
              height={14}
              className="h-3.5 w-5 object-cover shrink-0 rounded-xs border border-border/40"
            />
            <span>{lang.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
