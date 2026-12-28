"use client";

import React from "react";
import { Phone, Send } from "lucide-react";
import { useTranslation } from "@/lib/i18n/use-translation";

const linkClass =
  "inline-flex items-center gap-2 rounded-lg text-muted-foreground transition-colors duration-120 hover:text-foreground pointer-coarse:min-h-11";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-16 w-full border-t bg-card">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 text-sm">
        <div className="flex flex-col justify-between gap-6 sm:flex-row">
          <div className="space-y-1">
            <p className="font-semibold">{t("careers.footer.hiring")}</p>
            <p className="text-muted-foreground">{t("careers.footer.joinTeam")}</p>
          </div>

          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {t("careers.footer.contactPhones")
              .split(" / ")
              .map((phone) => (
                <li key={phone}>
                  <a href={`tel:${phone.replaceAll(" ", "")}`} className={`${linkClass} tabular-nums`}>
                    <Phone aria-hidden className="size-4 shrink-0" />
                    {phone}
                  </a>
                </li>
              ))}
            {[t("careers.footer.telegram1"), t("careers.footer.telegram2")].map((name) => (
              <li key={name}>
                <a
                  href={`https://t.me/${name.replace("@", "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  <Send aria-hidden className="size-4 shrink-0" />
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t pt-6 text-xs text-muted-foreground">
          {t("careers.footer.copyright", { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
