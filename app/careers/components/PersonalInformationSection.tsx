"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  return (
    <div className="space-y-4 p-5 border border-border bg-card">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2">
        1. Personal Details & Social Links
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs font-medium">
            Full Name <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="John Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            Email Address <span className="text-destructive">*</span>
          </Label>
          <Input
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            Phone Number <span className="text-destructive">*</span>
          </Label>
          <Input
            type="tel"
            placeholder="+855 12 345 678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Age</Label>
          <Input
            type="number"
            placeholder="25"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Telegram Username</Label>
          <Input
            placeholder="@username"
            value={telegram}
            onChange={(e) => setTelegram(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs font-medium">Current Address</Label>
          <Input
            placeholder="Phnom Penh, Cambodia"
            value={currentAddress}
            onChange={(e) => setCurrentAddress(e.target.value)}
            className="text-xs"
          />
        </div>
      </div>

      <div className="pt-2 border-t border-border/50">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-3">
          Social Media & Portfolio Links (Optional)
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label className="text-[11px] text-muted-foreground">LinkedIn Profile</Label>
            <Input
              placeholder="https://linkedin.com/in/username"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              className="text-xs"
            />
          </div>

          <div>
            <Label className="text-[11px] text-muted-foreground">Portfolio / Website</Label>
            <Input
              placeholder="https://myportfolio.com"
              value={portfolio}
              onChange={(e) => setPortfolio(e.target.value)}
              className="text-xs"
            />
          </div>

          <div>
            <Label className="text-[11px] text-muted-foreground">Facebook</Label>
            <Input
              placeholder="https://facebook.com/username"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className="text-xs"
            />
          </div>

          <div>
            <Label className="text-[11px] text-muted-foreground">Other Links</Label>
            <Input
              placeholder="GitHub, TikTok, Behance..."
              value={otherLinks}
              onChange={(e) => setOtherLinks(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
