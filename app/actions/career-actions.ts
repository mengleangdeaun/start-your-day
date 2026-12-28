"use server";

import { headers } from "next/headers";
import { cleanHtml } from "@/lib/clean-html";
import { fromQuillHtml } from "@/lib/quill-html";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

/** The status is only there when the CRM answered. */
type ActionResult = { success: boolean; data?: any; error?: string; status?: number };

// Public fetch helper (no Auth token required for public candidate portal)
async function fetchPublic(endpoint: string, options: RequestInit = {}) {
  const clientHeaders: Record<string, string> = {};
  try {
    const headerStore = await headers();
    const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";
    const userAgent = headerStore.get("user-agent") || "";
    if (clientIp) clientHeaders["X-Forwarded-For"] = clientIp;
    if (userAgent) clientHeaders["User-Agent"] = userAgent;
  } catch (e) {
    // Ignore if called outside request context
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...clientHeaders,
      ...options.headers,
    },
    cache: "no-store",
  });
  return response;
}

async function parseJsonResponse(response: Response, defaultError: string): Promise<ActionResult> {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.message || defaultError, status: response.status };
      }
      return { success: true, data };
    } catch {
      return { success: false, error: `${defaultError} (Invalid JSON format)`, status: response.status };
    }
  }

  const text = await response.text();
  console.error(`Non-JSON response [${response.status}]:`, text.substring(0, 300));
  return {
    success: false,
    error: `Server returned an error (${response.status}). Please try again later.`,
    status: response.status,
  };
}

/** How long ago the quiz started by our clock, because the clock on the candidate's device may be wrong. */
function withElapsed(result: ActionResult) {
  const startedAt = result.data?.started_at;
  if (startedAt) result.data.elapsed_ms = Math.max(0, Date.now() - Date.parse(startedAt));
  return result;
}

export async function getPublicJobsAction(): Promise<ActionResult> {
  try {
    const response = await fetchPublic("/public/careers/jobs");
    return await parseJsonResponse(response, "Failed to load job vacancies");
  } catch (error: any) {
    console.error("getPublicJobsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading job vacancies" };
  }
}

export async function getPublicJobAction(slug: string): Promise<ActionResult> {
  try {
    if (!slug) return { success: false, error: "Job slug is required" };
    const response = await fetchPublic(`/public/careers/jobs/${encodeURIComponent(slug)}`);
    const result = await parseJsonResponse(response, "Failed to load job details");
    if (result.success) {
      for (const field of ["description", "requirements", "benefits"]) {
        result.data[field] = cleanHtml(fromQuillHtml(result.data[field] ?? ""));
      }
    }
    return result;
  } catch (error: any) {
    console.error("getPublicJobAction error:", error);
    return { success: false, error: error.message || "Connection error while loading job details" };
  }
}

export async function applyJobAction(formData: FormData): Promise<ActionResult> {
  try {
    const clientHeaders: Record<string, string> = {};
    try {
      const headerStore = await headers();
      const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";
      const userAgent = headerStore.get("user-agent") || "";
      if (clientIp) clientHeaders["X-Forwarded-For"] = clientIp;
      if (userAgent) clientHeaders["User-Agent"] = userAgent;
    } catch (e) {
      // Ignore
    }

    const response = await fetch(`${API_URL}/public/careers/apply`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...clientHeaders,
      },
      body: formData,
      cache: "no-store",
    });

    return await parseJsonResponse(response, "Failed to submit job application");
  } catch (error: any) {
    console.error("applyJobAction error:", error);
    return { success: false, error: error.message || "Connection error while submitting application" };
  }
}

export async function getQuizByTokenAction(token: string): Promise<ActionResult> {
  try {
    if (!token) return { success: false, error: "Quiz token is required" };
    const response = await fetchPublic(`/public/careers/quiz/${encodeURIComponent(token)}`);
    return withElapsed(await parseJsonResponse(response, "Invalid or expired quiz session"));
  } catch (error: any) {
    console.error("getQuizByTokenAction error:", error);
    return { success: false, error: error.message || "Connection error while loading quiz session" };
  }
}

export async function startQuizAction(token: string): Promise<ActionResult> {
  try {
    const response = await fetchPublic(`/public/careers/quiz/${encodeURIComponent(token)}/start`, {
      method: "POST",
    });
    return withElapsed(await parseJsonResponse(response, "Failed to start quiz session"));
  } catch (error: any) {
    console.error("startQuizAction error:", error);
    return { success: false, error: error.message || "Connection error while starting quiz" };
  }
}

export async function submitQuizAction(token: string, answers: any[]): Promise<ActionResult> {
  try {
    const response = await fetchPublic(`/public/careers/quiz/${encodeURIComponent(token)}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ answers }),
    });
    return await parseJsonResponse(response, "Failed to submit quiz answers");
  } catch (error: any) {
    console.error("submitQuizAction error:", error);
    return { success: false, error: error.message || "Connection error while submitting quiz" };
  }
}

