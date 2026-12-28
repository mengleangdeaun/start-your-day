"use client";

import React from "react";
import Link from "next/link";
import { Check, Send } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";

interface SuccessPanelProps {
  candidateUlid?: string | null;
  botUsername: string;
}

/** The end of an application, with or without a quiz. */
export function SuccessPanel({ candidateUlid, botUsername }: SuccessPanelProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      <div className="space-y-6 rounded-xl bg-card p-6 text-center text-sm sm:p-8">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          <Check aria-hidden className="size-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-balance">{t("careers.apply.success.title")}</h1>
          <p className="text-muted-foreground">{t("careers.apply.success.description")}</p>
        </div>

        {candidateUlid && (
          <div className="space-y-3 rounded-lg bg-muted p-4 text-left">
            <h2 className="font-semibold">{t("careers.apply.telegramUpdates.title")}</h2>
            <p className="text-muted-foreground">{t("careers.apply.telegramUpdates.description")}</p>
            <a
              href={`https://t.me/${botUsername}?start=cand_${candidateUlid}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ className: "w-full" })}
            >
              <Send aria-hidden /> {t("careers.apply.telegramUpdates.linkButton")}
            </a>
          </div>
        )}

        <Link href="/careers" className={buttonVariants({ variant: "secondary", className: "w-full" })}>
          {t("careers.apply.success.backHome")}
        </Link>
      </div>
    </div>
  );
}
