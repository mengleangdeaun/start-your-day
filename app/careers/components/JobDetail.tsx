"use client";

import React from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { km } from "date-fns/locale/km";
import { ArrowLeft, Banknote, Briefcase, Building2, Calendar, Folder, MapPin } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cambodiaDay, isPastDay } from "@/lib/today";
import { usePublicJob } from "../hooks/useCareersJobs";
import { EmptyState } from "./EmptyState";
import { PriorityBadge } from "./PriorityBadge";
import { useTranslation } from "@/lib/i18n/use-translation";

interface JobDetailProps {
  slug: string;
}

const pageClass = "mx-auto max-w-4xl space-y-6 px-4 py-8";

export function JobDetail({ slug }: JobDetailProps) {
  const { t, locale } = useTranslation();
  const { data: job, isLoading, isError } = usePublicJob(slug);

  if (isLoading) {
    return (
      <div className={pageClass}>
        <Skeleton className="h-5 w-40" />
        <div className="space-y-4 rounded-xl bg-card p-5 sm:p-6">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
        </div>
        <div className="space-y-3 rounded-xl bg-card p-5 sm:p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className={pageClass}>
        <EmptyState
          icon={<Briefcase className="size-8" />}
          title={t(isError ? "careers.jobList.fetchError" : "careers.jobDetail.notFound")}
          actionText={t("careers.jobDetail.backToVacancies")}
          actionLink="/careers"
        />
      </div>
    );
  }

  const closed = isPastDay(job.expiry_date);

  // The CRM stores a salary nobody filled in as 0.00
  const salary = [...new Set([job.salary_min, job.salary_max].map(Number).filter(Boolean))]
    .map((amount) => `$${amount.toLocaleString("en-US")}`)
    .join(" – ");

  const facts = [
    [MapPin, job.branch?.name || t("careers.jobList.toBeDiscussed")],
    [Briefcase, t(`careers.employmentTypes.${job.employment_type}`)],
    [
      Banknote,
      salary
        ? t("careers.jobDetail.salaryRange", { range: salary })
        : t("careers.jobDetail.competitiveSalary"),
    ],
    [
      Calendar,
      job.expiry_date &&
        t("careers.jobDetail.applyBefore", {
          // Not toLocaleDateString: Chrome has no Khmer month names
          date: format(
            parseISO(cambodiaDay(new Date(job.expiry_date))),
            locale === "km" ? "d MMMM yyyy" : "MMM d, yyyy",
            { locale: locale === "km" ? km : undefined },
          ),
        }),
    ],
    [Folder, job.category?.name],
    [Building2, job.department?.name],
  ] as const;

  const sections = (
    [
      ["jobDescription", job.description],
      ["requirements", job.requirements],
      ["benefits", job.benefits],
    ] as const
  ).filter(([, html]) => html);

  const applyLink = (className: string) => (
    <Link href={`/careers/${job.slug}/apply`} className={buttonVariants({ className })}>
      {t("careers.jobDetail.applyForPosition")}
    </Link>
  );

  return (
    <div className={pageClass}>
      <Link
        href="/careers"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm text-muted-foreground transition-colors duration-120 hover:text-foreground pointer-coarse:min-h-11"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("careers.jobDetail.backToVacancies")}
      </Link>

      <div className="space-y-5 rounded-xl bg-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0 space-y-2">
            <h1 className="text-2xl font-semibold text-balance wrap-break-word">{job.title}</h1>
            <PriorityBadge priority={job.priority} />
          </div>
          {!closed && applyLink("max-sm:hidden")}
        </div>

        <ul className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
          {facts.map(
            ([Icon, text], index) =>
              text && (
                <li key={index} className="flex items-start gap-2">
                  <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0">{text}</span>
                </li>
              )
          )}
        </ul>

        {closed && <Alert>{t("careers.jobDetail.closed")}</Alert>}
      </div>

      {sections.length > 0 && (
        <div className="space-y-8 rounded-xl bg-card p-5 sm:p-6">
          {sections.map(([key, html]) => (
            <section key={key} className="space-y-3">
              <h2 className="text-base font-semibold">{t(`careers.jobDetail.${key}`)}</h2>
              <div className="rich-text" dangerouslySetInnerHTML={{ __html: html! }} />
            </section>
          ))}
        </div>
      )}

      {/* Stays at the bottom of a phone screen until the footer */}
      {!closed && (
        <div className="sticky bottom-0 -mx-4 border-t bg-card p-4 sm:hidden">
          {applyLink("w-full")}
        </div>
      )}
    </div>
  );
}
