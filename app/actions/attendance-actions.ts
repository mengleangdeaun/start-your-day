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

export async function getAttendanceRecordsAction(filters?: {
  start_date?: string;
  end_date?: string;
  employee_id?: string;
  branch_id?: string;
  department_id?: string;
  in_status?: string;
  out_status?: string;
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_direction?: string;
  scope?: string;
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

    const response = await fetchWithAuth(`/attendance/records${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load attendance records" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getAttendanceRecordsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading attendance records" };
  }
}

export async function deleteAttendanceRecordAction(id: number | string) {
  try {
    const response = await fetchWithAuth(`/attendance/records/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete attendance record" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("deleteAttendanceRecordAction error:", error);
    return { success: false, error: error.message || "Connection error while deleting attendance record" };
  }
}

export async function exportAttendanceRecordsAction(filters?: Record<string, any>) {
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

    const response = await fetchWithAuth(`/attendance/records/export${queryString}`);

    if (!response.ok) {
      return { success: false, error: "Failed to export attendance records" };
    }

    const csvText = await response.text();
    return { success: true, csvText };
  } catch (error: any) {
    console.error("exportAttendanceRecordsAction error:", error);
    return { success: false, error: error.message || "Connection error while exporting attendance records" };
  }
}
