"use client";

import { useQuery } from "@tanstack/react-query";
import { Job } from "../types";
import { getPublicJobsAction, getPublicJobAction } from "@/app/actions/career-actions";

/**
 * Fetches all published job vacancies.
 */
export const usePublicJobs = () => {
  return useQuery<Job[]>({
    queryKey: ["public_careers_jobs"],
    queryFn: async () => {
      const res = await getPublicJobsAction();
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Fetches a single job vacancy detail by slug.
 */
export const usePublicJob = (slug: string | undefined) => {
  return useQuery<Job>({
    queryKey: ["public_careers_job", slug],
    queryFn: async () => {
      if (!slug) throw new Error("Job slug is required");
      const res = await getPublicJobAction(slug);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: Boolean(slug),
  });
};
