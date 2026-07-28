"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n/use-translation";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

export function Navbar() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Smart Sticky Logic:
      // 1. If scrolling down and past 80px, hide navbar.
      // 2. If scrolling up, show navbar.
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setVisible(false);
      } else {
        setVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-border bg-white/95 backdrop-blur transition-transform duration-300 ${
        visible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/careers" className="flex items-center gap-2.5 font-bold text-foreground select-none">
          <span className="text-lg tracking-tight font-extrabold uppercase">
            SCC Group <span className="text-primary font-bold">Careers</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-xs font-medium">
          <Link
            href="/careers"
            className="text-muted-foreground hover:text-foreground transition-colors hidden sm:inline-block"
          >
            {t("careers.nav.allOpenings")}
          </Link>

          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
