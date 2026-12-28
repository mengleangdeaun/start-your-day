"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import logoSquare from "@/app/assets/logo-square.svg";
import { useTranslation } from "@/lib/i18n/use-translation";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

export function Navbar() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Hidden while scrolling down, back as soon as the visitor scrolls up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setVisible(currentScrollY <= lastScrollY || currentScrollY <= 80);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b bg-card transition-transform duration-300 focus-within:translate-y-0 ${
        visible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4">
        <Link href="/careers" className="flex items-center gap-2.5 rounded-lg text-sm font-semibold">
          <Image src={logoSquare} alt="" className="size-8 select-none" priority />
          <span>
            {t("careers.nav.title")} <span className="text-primary">{t("careers.nav.subtitle")}</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            href="/careers"
            className="hidden rounded-lg text-sm font-medium text-muted-foreground transition-colors duration-120 hover:text-foreground sm:block"
          >
            {t("careers.nav.allOpenings")}
          </Link>
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
