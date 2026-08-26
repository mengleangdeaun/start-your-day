"use client";

import React from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ArrowLeft, Briefcase, MapPin, Calendar, Folder, Flag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePublicJob } from "../hooks/useCareersJobs";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/lib/i18n/use-translation";

interface JobDetailProps {
  slug: string;
}

const PRIORITY_LABELS: Record<number, { labelKey: string; className: string }> = {
  1: { labelKey: "careers.jobList.urgent", className: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
  2: { labelKey: "careers.jobList.highPriority", className: "bg-rose-500/10 text-rose-600 border-rose-500/30" },
};

export function JobDetail({ slug }: JobDetailProps) {
  const { t } = useTranslation();
  const { data: job, isLoading, isError } = usePublicJob(slug);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={<Briefcase className="h-8 w-8" />}
          title={t("careers.jobDetail.notFound")}
          description={t("careers.jobDetail.notFound")}
          actionText={t("careers.jobDetail.backToVacancies")}
          actionLink="/careers"
        />
      </div>
    );
  }

  const formatType = (type: string) => {
    return type.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const formatDateDisplay = (dateString?: string | null) => {
    if (!dateString) return "—";
    try {
      const date = parseISO(dateString);
      if (isNaN(date.getTime())) return dateString;
      return format(date, "MMM dd, yyyy");
    } catch {
      return dateString;
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      {/* Back Link */}
      <Link
        href="/careers"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {t("careers.jobDetail.backToVacancies")}
      </Link>

      {/* Header Specification Box */}
      <div className="p-5 sm:p-8 border border-border/50 shadow-xs bg-card mb-8">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {job.category?.name && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium bg-muted text-muted-foreground">
                <Folder className="h-3 w-3 shrink-0" />
                {job.category.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium bg-muted text-muted-foreground">
              <Briefcase className="h-3 w-3 shrink-0" />
              {formatType(job.employment_type)}
            </span>
            {job.priority != null && job.priority > 0 && PRIORITY_LABELS[job.priority] && (
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold ${PRIORITY_LABELS[job.priority].className}`}>
                <Flag className="h-3 w-3 shrink-0" />
                {t(PRIORITY_LABELS[job.priority].labelKey)}
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-light text-foreground">{job.title}</h1>

          <div className="flex flex-wrap gap-4 sm:gap-6 text-xs text-muted-foreground pt-2">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              {job.branch?.name || t("careers.jobList.toBeDiscussed")}
            </span>
            {job.department && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                {job.department.name}
              </span>
            )}
            {job.expiry_date && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                {t("careers.jobDetail.applyBefore", { date: formatDateDisplay(job.expiry_date) })}
              </span>
            )}
          </div>

          <div className="pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              {job.salary_min || job.salary_max ? (
                <p className="text-sm font-medium text-foreground">
                  {t("careers.jobDetail.salaryRange", {
                    min: Number(job.salary_min || 0).toLocaleString(),
                    max: Number(job.salary_max || 0).toLocaleString(),
                  })}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {t("careers.jobDetail.competitiveSalary")}
                </p>
              )}
            </div>
            <Link
              href={`/careers/${job.slug}/apply`}
              className={cn(buttonVariants({ variant: "default" }), "px-6 py-2.5 text-xs font-semibold w-full sm:w-auto text-center cursor-pointer")}
            >
              {t("careers.jobDetail.applyForPosition")}
            </Link>
          </div>
        </div>
      </div>

      {/* Description Section */}
      {job.description && (
        <div className="p-4 sm:p-6 border border-border/50 bg-card shadow-xs space-y-3 overflow-hidden">
          <h3 className="text-sm font-bold text-foreground uppercase border-b border-border pb-2">
            {t("careers.jobDetail.jobDescription")}
          </h3>
          <div
            className="quill-content prose dark:prose-invert max-w-none text-xs sm:text-sm text-foreground/90 leading-relaxed overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: job.description }}
          />
        </div>
      )}

      {/* Requirements Section */}
      {job.requirements && (
        <div className="p-4 sm:p-6 border border-border/50 bg-card shadow-xs space-y-3 overflow-hidden">
          <h3 className="text-sm font-bold text-foreground uppercase border-b border-border pb-2">
            {t("careers.jobDetail.requirements")}
          </h3>
          <div
            className="quill-content prose dark:prose-invert max-w-none text-xs sm:text-sm text-foreground/90 leading-relaxed overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: job.requirements }}
          />
        </div>
      )}

      {/* Benefits Section */}
      {job.benefits && (
        <div className="p-4 sm:p-6 border border-border/50 bg-card shadow-2xs space-y-3 overflow-hidden">
          <h3 className="text-sm font-bold text-foreground uppercase border-b border-border pb-2">
            {t("careers.jobDetail.benefits")}
          </h3>
          <div
            className="quill-content prose dark:prose-invert max-w-none text-xs sm:text-sm text-foreground/90 leading-relaxed overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: job.benefits }}
          />
        </div>
      )}

      {/* Footer Apply CTA */}
      <div className="p-6 border border-border bg-card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-foreground">{t("careers.jobDetail.applyForPosition")}</h4>
          <p className="text-xs text-muted-foreground">{t("careers.jobList.bannerDescription")}</p>
        </div>
        <Link
          href={`/careers/${job.slug}/apply`}
          className={cn(buttonVariants({ variant: "default" }), "w-full sm:w-auto text-xs font-bold uppercase tracking-wider")}
        >
          {t("careers.jobDetail.applyForPosition")}
        </Link>
      </div>
    </div>
  );
}
