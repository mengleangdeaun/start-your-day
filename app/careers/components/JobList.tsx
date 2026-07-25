"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, Flag, Folder, MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePublicJobs } from "../hooks/useCareersJobs";
import JobListSkeleton from "./skeletons/JobListSkeleton";

const PRIORITY_LABELS: Record<number, { label: string; className: string }> = {
  1: { label: "Urgent", className: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
  2: { label: "High Priority", className: "bg-rose-500/10 text-rose-600 border-rose-500/30" },
};

export function JobList() {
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden border border-border bg-card px-8 py-12 text-center">
        <div className="absolute left-0 top-0 h-full w-1.5 bg-primary" />
        <div className="mx-auto max-w-2xl space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Join Our Team
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Discover open positions, learn more about each role, and complete our capacity assessment to begin your application.
          </p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder="Search positions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat as string)}
              className={`px-3.5 py-1.5 text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Vacancy Listing */}
      {isLoading ? (
        <JobListSkeleton />
      ) : isError ? (
        <div className="text-center py-12 border border-border bg-card p-6">
          <p className="text-xs text-muted-foreground">Failed to load vacancies. Please try again later.</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-12 border border-border bg-card p-8 flex flex-col items-center justify-center space-y-2">
          <Briefcase className="h-10 w-10 text-muted-foreground opacity-40" />
          <p className="text-xs font-semibold text-foreground">No vacancies match your search criteria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="border border-border bg-card p-6 transition-all hover:border-primary/50 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {job.category?.name && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold bg-muted text-muted-foreground border border-border">
                      <Folder className="h-3 w-3" />
                      {job.category.name}
                    </span>
                  )}
                  {job.priority != null && job.priority > 0 && PRIORITY_LABELS[job.priority] && (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold border ${PRIORITY_LABELS[job.priority].className}`}>
                      <Flag className="h-3 w-3" />
                      {PRIORITY_LABELS[job.priority].label}
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-bold text-foreground">{job.title}</h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.branch?.name || "To be discussed"}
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
                  View Vacancy
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
