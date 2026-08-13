"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, Flag, Folder, MapPin, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePublicJobs } from "../hooks/useCareersJobs";
import JobListSkeleton from "./skeletons/JobListSkeleton";
import { useTranslation } from "@/lib/i18n/use-translation";

export function JobList() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { data: jobs = [], isLoading, isError } = usePublicJobs();

  const categories = [
    "All",
    ...Array.from(new Set(jobs.map((j) => j.category?.name).filter(Boolean))),
  ];

  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.description?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || job.category?.name === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  const formatType = (type: string) => {
    return type.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getPriorityLabel = (priority: number) => {
    if (priority === 1) return t("careers.jobList.urgent");
    if (priority === 2) return t("careers.jobList.highPriority");
    return "";
  };

  const priorityClasses: Record<number, string> = {
    1: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    2: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden border border-border/50 bg-card shadow-xs px-4 py-8 sm:px-8 sm:py-12 text-center">
        <div className="absolute left-4 sm:left-6 top-0 h-10 sm:h-12 w-4 sm:w-6 bg-primary" />
        <div className="mx-auto max-w-2xl space-y-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("careers.jobList.bannerTitle")}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {t("careers.jobList.bannerDescription")}
          </p>
        </div>
      </div>

      {/* Filter Controls (Stacked 2-Row Layout for Spacious & Clean UX) */}
      <div className="space-y-4">
        {/* Row 1: Search Bar */}
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder={t("careers.jobList.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-9 h-10 text-base sm:text-xs w-full bg-card border-border/50 shadow-xs focus-visible:ring-1"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Row 2: Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar touch-pan-x border-b border-border/40">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat as string)}
              className={`px-4 py-2 text-xs font-medium border transition-all whitespace-nowrap cursor-pointer shrink-0 rounded-none ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground border-primary font-bold"
                  : "bg-card text-muted-foreground border-border/50 shadow-xs hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {cat === "All" ? t("careers.jobList.allCategory") : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Vacancy Listing */}
      {isLoading ? (
        <JobListSkeleton />
      ) : isError ? (
        <div className="text-center py-12 border border-border bg-card p-6">
          <p className="text-xs text-muted-foreground">{t("careers.jobList.fetchError")}</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-12 border border-border bg-card p-8 flex flex-col items-center justify-center space-y-2">
          <Briefcase className="h-10 w-10 text-muted-foreground opacity-40" />
          <p className="text-xs font-semibold text-foreground">{t("careers.jobList.noVacanciesTitle")}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="border border-border/50 shadow-xs bg-card p-4 sm:p-6 transition-all hover:border-primary/50 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {job.category?.name && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold bg-muted text-muted-foreground">
                      <Folder className="h-3 w-3" />
                      {job.category.name}
                    </span>
                  )}
                  {job.priority != null && job.priority > 0 && priorityClasses[job.priority] && (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold ${priorityClasses[job.priority]}`}>
                      <Flag className="h-3 w-3" />
                      {getPriorityLabel(job.priority)}
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-bold text-foreground">{job.title}</h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.branch?.name || t("careers.jobList.toBeDiscussed")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5" />
                    {formatType(job.employment_type)}
                  </span>
                </div>
              </div>

              <div>
                <Link
                  href={`/careers/${job.slug}`}
                  className={cn(buttonVariants({ variant: "default" }), "text-xs font-semibold w-full md:w-auto")}
                >
                  {t("careers.jobList.viewVacancy")}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
