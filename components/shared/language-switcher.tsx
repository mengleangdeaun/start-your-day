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
        className={`inline-flex h-8 items-center justify-center gap-2 rounded-lg bg-secondary px-2.5 text-sm font-medium transition-colors duration-120 hover:bg-secondary-hover pointer-coarse:min-h-11 ${className || ""}`}
      >
        <img
          src={activeLang.flagSrc}
          alt={activeLang.label}
          width={20}
          height={14}
          className="h-3.5 w-5 object-cover shrink-0 rounded-xs"
        />
        <span className="hidden sm:inline-block">{activeLang.label}</span>
        <span className="sm:hidden uppercase">{activeLang.code}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-[130px]">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLocale(lang.code)}
            className={`cursor-pointer ${locale === lang.code ? "font-medium text-primary" : ""}`}
          >
            <img
              src={lang.flagSrc}
              alt={lang.label}
              width={20}
              height={14}
              className="h-3.5 w-5 object-cover shrink-0 rounded-xs"
            />
            <span>{lang.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
