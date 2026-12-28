"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, ChevronRight, Folder, MapPin, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isPastDay } from "@/lib/today";
import { usePublicJobs } from "../hooks/useCareersJobs";
import { EmptyState } from "./EmptyState";
import { PriorityBadge } from "./PriorityBadge";
import JobListSkeleton from "./skeletons/JobListSkeleton";
import { useTranslation } from "@/lib/i18n/use-translation";

const metaClass = "flex items-center gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0";

export function JobList() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { data = [], isLoading, isError } = usePublicJobs();
  const jobs = data.filter((job) => !isPastDay(job.expiry_date));

  const categories = [
    "All",
    ...new Set(jobs.flatMap((job) => (job.category?.name ? [job.category.name] : []))),
  ];

  const query = search.trim().toLowerCase();
  const filteredJobs = jobs
    .filter((job) => {
      // Without its tags, or "p" and "span" would match every job
      const description = job.description?.replace(/<[^>]*>|&nbsp;|\u00a0/g, " ") ?? "";
      const matchesSearch = `${job.title} ${description}`.toLowerCase().includes(query);
      const matchesCategory =
        selectedCategory === "All" || job.category?.name === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-balance">{t("careers.jobList.bannerTitle")}</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          {t("careers.jobList.bannerDescription")}
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="text"
            aria-label={t("careers.jobList.searchPlaceholder")}
            placeholder={t("careers.jobList.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-9 pointer-coarse:pr-12"
          />
          {search && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t("common.clearFilters")}
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-1 -translate-y-1/2"
            >
              <X />
            </Button>
          )}
        </div>

        {categories.length > 2 && (
          // One line to swipe on a phone, wrapped on a wider screen. The padding is room for the focus ring.
          <div
            role="group"
            aria-label={t("careers.jobDetail.category")}
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:flex-wrap"
          >
            {categories.map((category) => (
              <Button
                key={category}
                variant="secondary"
                size="sm"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "bg-card text-muted-foreground hover:bg-secondary",
                  "aria-pressed:bg-sidebar-active aria-pressed:text-sidebar-active-foreground"
                )}
              >
                {category === "All" ? t("careers.jobList.allCategory") : category}
              </Button>
            ))}
          </div>
        )}
      </div>

      {isLoading ? (
        <JobListSkeleton />
      ) : isError ? (
        <EmptyState icon={<Briefcase className="size-8" />} title={t("careers.jobList.fetchError")} />
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="size-8" />}
          title={t(jobs.length ? "careers.jobList.noVacanciesTitle" : "careers.jobList.noOpenings")}
        />
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl bg-card">
          {filteredJobs.map((job) => (
            <li key={job.id}>
              <Link
                href={`/careers/${job.slug}`}
                className="flex items-center gap-4 p-5 transition-colors duration-120 hover:bg-muted focus-visible:-outline-offset-2"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h2 className="text-base font-semibold wrap-break-word">{job.title}</h2>
                    <PriorityBadge priority={job.priority} />
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {job.category?.name && (
                      <span className={metaClass}>
                        <Folder aria-hidden />
                        {job.category.name}
                      </span>
                    )}
                    <span className={metaClass}>
                      <MapPin aria-hidden />
                      {job.branch?.name || t("careers.jobList.toBeDiscussed")}
                    </span>
                    <span className={metaClass}>
                      <Briefcase aria-hidden />
                      {t(`careers.employmentTypes.${job.employment_type}`)}
                    </span>
                  </div>
                </div>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
