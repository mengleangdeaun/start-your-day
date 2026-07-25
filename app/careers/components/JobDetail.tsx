"use client";

import React from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ArrowLeft, Briefcase, MapPin, DollarSign, Calendar } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePublicJob } from "../hooks/useCareersJobs";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

interface JobDetailProps {
  slug: string;
}

export function JobDetail({ slug }: JobDetailProps) {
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
          title="Vacancy details not found"
          description="The requested position might have expired or been removed."
          actionText="Back to all positions"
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
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all positions
      </Link>

      {/* Header Specification Box */}
      <div className="p-6 border border-border bg-card space-y-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            {job.category?.name || "Career Opportunity"}
          </span>
          <h1 className="text-2xl font-extrabold text-foreground">{job.title}</h1>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-t border-border pt-4 text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-primary shrink-0" />
            <span>{job.branch?.name || "To be discussed"}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Briefcase className="h-4 w-4 text-primary shrink-0" />
            <span>{formatType(job.employment_type)}</span>
          </div>

          {(job.salary_min || job.salary_max) && (
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-primary shrink-0" />
              <span>
                ${job.salary_min || 0} - ${job.salary_max || "DOE"}
              </span>
            </div>
          )}

          {job.expiry_date && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary shrink-0" />
              <span>Expires: {formatDateDisplay(job.expiry_date)}</span>
            </div>
          )}
        </div>

        <div className="pt-2">
          <Link
            href={`/careers/${job.slug}/apply`}
            className={cn(buttonVariants({ variant: "default", size: "lg" }), "w-full sm:w-auto text-xs font-bold uppercase tracking-wider")}
          >
            Apply Now
          </Link>
        </div>
      </div>

      {/* Description Section */}
      {job.description && (
        <div className="p-6 border border-border bg-card space-y-3">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
            Role Description
          </h3>
          <div
            className="prose dark:prose-invert max-w-none text-xs text-foreground/90 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: job.description }}
          />
        </div>
      )}

      {/* Requirements Section */}
      {job.requirements && (
        <div className="p-6 border border-border bg-card space-y-3">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
            Requirements & Qualifications
          </h3>
          <div
            className="prose dark:prose-invert max-w-none text-xs text-foreground/90 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: job.requirements }}
          />
        </div>
      )}

      {/* Benefits Section */}
      {job.benefits && (
        <div className="p-6 border border-border bg-card space-y-3">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
            Benefits & Compensation
          </h3>
          <div
            className="prose dark:prose-invert max-w-none text-xs text-foreground/90 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: job.benefits }}
          />
        </div>
      )}

      {/* Footer Apply CTA */}
      <div className="p-6 border border-border bg-card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-foreground">Interested in this role?</h4>
          <p className="text-xs text-muted-foreground">Submit your application and complete our capacity assessment.</p>
        </div>
        <Link
          href={`/careers/${job.slug}/apply`}
          className={cn(buttonVariants({ variant: "default" }), "w-full sm:w-auto text-xs font-bold uppercase tracking-wider")}
        >
          Apply for Position
        </Link>
      </div>
    </div>
  );
}
