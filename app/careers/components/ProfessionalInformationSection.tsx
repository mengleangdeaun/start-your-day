"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  return (
    <div className="space-y-4 p-5 border border-border bg-card">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2">
        2. Professional Background & Expectation
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Current Position / Title</Label>
          <Input
            placeholder="Frontend Developer"
            value={currentPosition}
            onChange={(e) => setCurrentPosition(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Current Employer / Company</Label>
          <Input
            placeholder="Tech Solutions Co."
            value={currentCompany}
            onChange={(e) => setCurrentCompany(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Years of Experience</Label>
          <Input
            placeholder="3 years"
            value={yearsExperience}
            onChange={(e) => setYearsExperience(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Earliest Available Start Date</Label>
          <Input
            type="date"
            value={availableStartDate}
            onChange={(e) => setAvailableStartDate(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Current Salary ($)</Label>
          <Input
            placeholder="e.g. $800"
            value={currentSalary}
            onChange={(e) => setCurrentSalary(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Expected Salary ($)</Label>
          <Input
            placeholder="e.g. $1,200"
            value={expectedSalary}
            onChange={(e) => setExpectedSalary(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs font-medium">How did you hear about this position?</Label>
          <Input
            placeholder="LinkedIn, Referral, Facebook, Job Board..."
            value={howHeardAbout}
            onChange={(e) => setHowHeardAbout(e.target.value)}
            className="text-xs"
          />
        </div>
      </div>
    </div>
  );
}
