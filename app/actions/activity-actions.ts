"use server";

import { cookies, headers } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

// Reusable authenticated fetch wrapper forwarding credentials and audit headers
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    throw new Error("Unauthorized: No session token found");
  }

  const headerStore = await headers();
  const userAgent = headerStore.get("user-agent") || "";
  const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";

  const mergedHeaders = {
    Accept: "application/json",
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "User-Agent": userAgent,
    "X-Forwarded-For": clientIp,
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: mergedHeaders,
    cache: "no-store",
  });

  return response;
}

export async function getHrActivitiesAction(filters?: {
  date_from?: string;
  date_to?: string;
  employee_id?: string;
  branch_id?: string;
  status?: string;
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_dir?: string;
}) {
  try {
    const query = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "" && val !== "all") {
          query.append(key, String(val));
        }
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";

    const response = await fetchWithAuth(`/hr/activities${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load HR activities" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getHrActivitiesAction error:", error);
    return { success: false, error: error.message || "Connection error while loading HR activities" };
  }
}

export async function updateHrActivityStatusAction(
  id: number | string,
  payload: { status: "submitted" | "reviewed" | "flagged"; admin_note?: string }
) {
  try {
    const response = await fetchWithAuth(`/hr/activities/${id}/status`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to update activity status" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("updateHrActivityStatusAction error:", error);
    return { success: false, error: error.message || "Connection error while updating status" };
  }
}

export async function deleteHrActivityAction(id: number | string) {
  try {
    const response = await fetchWithAuth(`/hr/activities/${id}`, {
      method: "DELETE",
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to delete activity" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("deleteHrActivityAction error:", error);
    return { success: false, error: error.message || "Connection error while deleting activity" };
  }
}

export async function exportHrActivitiesAction(filters?: Record<string, any>) {
  try {
    const query = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "" && val !== "all") {
          query.append(key, String(val));
        }
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";

    const response = await fetchWithAuth(`/hr/activities/export${queryString}`);

    if (!response.ok) {
      return { success: false, error: "Failed to export HR activities" };
    }

    const csvText = await response.text();
    return { success: true, csvText };
  } catch (error: any) {
    console.error("exportHrActivitiesAction error:", error);
    return { success: false, error: error.message || "Connection error while exporting activities" };
  }
}
