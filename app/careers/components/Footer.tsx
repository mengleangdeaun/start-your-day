"use client";

import React from "react";
import { Phone, Send } from "lucide-react";
import { useTranslation } from "@/lib/i18n/use-translation";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="w-full border-t-2 border-primary/60 bg-card mt-16 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left side: Branding */}
        <div className="text-center md:text-left space-y-1">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <h3 className="font-extrabold text-primary text-lg tracking-tight">
              SCC Hiring
            </h3>
          </div>
          <p className="text-xs text-muted-foreground font-medium">
            {t("careers.footer.joinTeam")}
          </p>
        </div>

        {/* Right side: Contact Details */}
        <div className="flex flex-col sm:flex-row items-center gap-3 text-xs text-muted-foreground w-full sm:w-auto">
          {/* Phone block */}
          <div className="flex items-center gap-2 px-3 py-2 bg-muted border-none w-full sm:w-auto justify-center sm:justify-start">
            <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="font-semibold text-foreground">
              {t("careers.footer.contactPhones")}
            </span>
          </div>

          {/* Telegram Links */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <a
              href="https://t.me/SCCHiring"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 px-3 py-2 bg-muted border-none hover:bg-accent transition-all duration-200 w-full sm:w-auto justify-center sm:justify-start"
            >
              <Send className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors duration-200 shrink-0" />
              <span className="font-medium text-foreground">{t("careers.footer.telegram1")}</span>
            </a>

            <a
              href="https://t.me/sccrecruitment"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 px-3 py-2 bg-muted border-none hover:bg-accent transition-all duration-200 w-full sm:w-auto justify-center sm:justify-start"
            >
              <Send className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors duration-200 shrink-0" />
              <span className="font-medium text-foreground">{t("careers.footer.telegram2")}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-8 pt-6 border-t border-border/50">
        <p className="text-center text-[11px] text-muted-foreground">
          {t("careers.footer.copyright", { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
