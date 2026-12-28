"use client";

import React from "react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { TextField } from "./FormFields";

export default function PersonalInformationSection() {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="full_name"
          required
          autoComplete="name"
          placeholder={t("careers.apply.personalSection.fullNamePlaceholder")}
        />
        <TextField
          name="phone"
          type="tel"
          required
          maxLength={50}
          autoComplete="tel"
          placeholder={t("careers.apply.personalSection.phonePlaceholder")}
        />
        <TextField
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("careers.apply.personalSection.emailPlaceholder")}
        />
        <TextField name="age" range={[1, 120]} placeholder="25" />
        <TextField
          name="current_address"
          multiline
          className="sm:col-span-2"
          placeholder={t("careers.apply.personalSection.addressPlaceholder")}
        />
      </div>

      <div className="space-y-4 border-t pt-6">
        <h3 className="text-sm font-semibold">
          {t("careers.apply.socialSection.title")}{" "}
          <span className="font-normal text-muted-foreground">({t("common.optional")})</span>
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="telegram" placeholder="@username" />
          <TextField name="facebook" placeholder="https://facebook.com/username" />
          <TextField name="tiktok" placeholder="https://tiktok.com/@username" />
          <TextField name="linkedin" placeholder="https://linkedin.com/in/username" />
          <TextField name="portfolio" placeholder="https://portfolio.com" />
          <TextField name="other_links" placeholder="https://github.com/username" />
        </div>
      </div>
    </>
  );
}
