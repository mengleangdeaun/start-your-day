"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/lib/i18n/use-translation";

interface PersonalInformationSectionProps {
  fullName: string;
  setFullName: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  age: string;
  setAge: (val: string) => void;
  currentAddress: string;
  setCurrentAddress: (val: string) => void;
  facebook: string;
  setFacebook: (val: string) => void;
  tiktok: string;
  setTiktok: (val: string) => void;
  linkedin: string;
  setLinkedin: (val: string) => void;
  portfolio: string;
  setPortfolio: (val: string) => void;
  otherLinks: string;
  setOtherLinks: (val: string) => void;
  telegram: string;
  setTelegram: (val: string) => void;
}

export default function PersonalInformationSection({
  fullName,
  setFullName,
  email,
  setEmail,
  phone,
  setPhone,
  age,
  setAge,
  currentAddress,
  setCurrentAddress,
  facebook,
  setFacebook,
  tiktok,
  setTiktok,
  linkedin,
  setLinkedin,
  portfolio,
  setPortfolio,
  otherLinks,
  setOtherLinks,
  telegram,
  setTelegram,
}: PersonalInformationSectionProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-5 p-6 border border-border bg-card">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-primary border-b border-border pb-2">
        {t("careers.apply.personalSection.title")}
      </h3>

      {/* General Personal Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">
            {t("careers.apply.personalSection.fullName")} <span className="text-destructive font-extrabold ml-0.5 text-xs">*</span>
          </Label>
          <Input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.personalSection.fullNamePlaceholder")}
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">
            {t("careers.apply.personalSection.email")}
          </Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.personalSection.emailPlaceholder")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2 space-y-1">
          <Label className="text-xs font-medium text-foreground">
            {t("careers.apply.personalSection.phone")} <span className="text-destructive font-extrabold ml-0.5 text-xs">*</span>
          </Label>
          <Input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.personalSection.phonePlaceholder")}
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">
            {t("careers.apply.personalSection.age")}
          </Label>
          <Input
            type="number"
            min="1"
            max="120"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="text-base sm:text-xs"
            placeholder="25"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs font-medium text-foreground">
          {t("careers.apply.personalSection.address")}
        </Label>
        <Textarea
          rows={2}
          value={currentAddress}
          onChange={(e) => setCurrentAddress(e.target.value)}
          className="text-base sm:text-xs resize-y"
          placeholder={t("careers.apply.personalSection.addressPlaceholder")}
        />
      </div>

      {/* Social Media Sub-Section */}
      <div className="pt-3 border-t border-border/50 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t("careers.apply.socialSection.title")}
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">{t("careers.apply.personalSection.facebook")}</Label>
            <Input
              type="text"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className="text-base sm:text-xs"
              placeholder="https://facebook.com/username"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">{t("careers.apply.personalSection.tiktok")}</Label>
            <Input
              type="text"
              value={tiktok}
              onChange={(e) => setTiktok(e.target.value)}
              className="text-base sm:text-xs"
              placeholder="https://tiktok.com/@username"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">{t("careers.apply.personalSection.linkedin")}</Label>
            <Input
              type="text"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              className="text-base sm:text-xs"
              placeholder="https://linkedin.com/in/username"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">{t("careers.apply.personalSection.telegram")}</Label>
            <Input
              type="text"
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              className="text-base sm:text-xs"
              placeholder="@username"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">{t("careers.apply.personalSection.portfolio")}</Label>
            <Input
              type="text"
              value={portfolio}
              onChange={(e) => setPortfolio(e.target.value)}
              className="text-base sm:text-xs"
              placeholder="https://portfolio.com"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">{t("careers.apply.personalSection.otherLinks")}</Label>
            <Input
              type="text"
              value={otherLinks}
              onChange={(e) => setOtherLinks(e.target.value)}
              className="text-base sm:text-xs"
              placeholder="https://github.com/username"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
