"use server";

import { getCrmPage, sendCrm, toQueryString } from "@/lib/crm-api";

export interface Feedback {
  id: number;
  type: string;
  message: string;
  recommendation: string;
  created_at: string;
}

export async function getFeedbacksAction(filters: { type?: string; page: number }) {
  return getCrmPage<Feedback>(`/hr/company-feedbacks${toQueryString(filters)}`, "Failed to load feedback", (row) => ({
    id: row.id,
    type: row.type,
    message: row.message ?? "",
    recommendation: row.recommendation ?? "",
    created_at: row.created_at,
  }));
}

export async function deleteFeedbackAction(id: number) {
  return sendCrm("DELETE", `/hr/company-feedbacks/${Number(id)}`, "Failed to delete the feedback");
}
