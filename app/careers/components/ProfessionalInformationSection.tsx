"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/lib/i18n/use-translation";

interface ProfessionalInformationSectionProps {
  currentPosition: string;
  setCurrentPosition: (val: string) => void;
  currentCompany: string;
  setCurrentCompany: (val: string) => void;
  yearsExperience: string;
  setYearsExperience: (val: string) => void;
  currentSalary: string;
  setCurrentSalary: (val: string) => void;
  expectedSalary: string;
  setExpectedSalary: (val: string) => void;
  howHeardAbout: string;
  setHowHeardAbout: (val: string) => void;
  availableStartDate: string;
  setAvailableStartDate: (val: string) => void;
}

export default function ProfessionalInformationSection({
  currentPosition,
  setCurrentPosition,
  currentCompany,
  setCurrentCompany,
  yearsExperience,
  setYearsExperience,
  currentSalary,
  setCurrentSalary,
  expectedSalary,
  setExpectedSalary,
  howHeardAbout,
  setHowHeardAbout,
  availableStartDate,
  setAvailableStartDate,
}: ProfessionalInformationSectionProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4 p-6 border border-border bg-card">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-primary border-b border-border pb-2">
        {t("careers.apply.professionalSection.title")}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">{t("careers.apply.professionalSection.currentPosition")}</Label>
          <Input
            type="text"
            value={currentPosition}
            onChange={(e) => setCurrentPosition(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.professionalSection.currentPositionPlaceholder")}
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">{t("careers.apply.professionalSection.currentCompany")}</Label>
          <Input
            type="text"
            value={currentCompany}
            onChange={(e) => setCurrentCompany(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.professionalSection.currentCompanyPlaceholder")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">{t("careers.apply.professionalSection.yearsOfExperience")}</Label>
          <Input
            type="number"
            step="0.1"
            min="0"
            value={yearsExperience}
            onChange={(e) => setYearsExperience(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.professionalSection.yearsOfExperiencePlaceholder")}
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">{t("careers.apply.professionalSection.currentSalary")}</Label>
          <Input
            type="number"
            min="0"
            value={currentSalary}
            onChange={(e) => setCurrentSalary(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.professionalSection.currentSalaryPlaceholder")}
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">{t("careers.apply.professionalSection.expectedSalary")}</Label>
          <Input
            type="number"
            min="0"
            value={expectedSalary}
            onChange={(e) => setExpectedSalary(e.target.value)}
            className="text-base sm:text-xs"
            placeholder={t("careers.apply.professionalSection.expectedSalaryPlaceholder")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">
            {t("careers.apply.professionalSection.howHeardAbout")}
          </Label>
          <select
            value={howHeardAbout}
            onChange={(e) => setHowHeardAbout(e.target.value)}
            className="w-full bg-background border border-border px-3 py-2 text-base sm:text-xs focus:outline-none focus:border-primary transition-colors cursor-pointer rounded-none"
          >
            <option value="">{t("careers.apply.professionalSection.selectSource")}</option>
            <option value="Facebook">{t("careers.apply.professionalSection.sources.facebook")}</option>
            <option value="TikTok">{t("careers.apply.professionalSection.sources.tiktok")}</option>
            <option value="Telegram">{t("careers.apply.professionalSection.sources.telegram")}</option>
            <option value="LinkedIn">{t("careers.apply.professionalSection.sources.linkedin")}</option>
            <option value="Job Board">{t("careers.apply.professionalSection.sources.jobBoard")}</option>
            <option value="Company Website">{t("careers.apply.professionalSection.sources.companyWebsite")}</option>
            <option value="Khmer24">{t("careers.apply.professionalSection.sources.khmer24")}</option>
            <option value="Referral">{t("careers.apply.professionalSection.sources.referral")}</option>
            <option value="Other">{t("careers.apply.professionalSection.sources.other")}</option>
          </select>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-medium text-foreground">
            {t("careers.apply.professionalSection.availableStartDate")}
          </Label>
          <Input
            type="date"
            value={availableStartDate}
            onChange={(e) => setAvailableStartDate(e.target.value)}
            className="text-base sm:text-xs cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
