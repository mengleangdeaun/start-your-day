"use server";

import { cookies, headers } from "next/headers";

import { getCrm, getCrmList, sendCrmForData, toQueryString } from "@/lib/crm-api";
import { cambodiaDay } from "@/lib/today";
import {
  type BoardKey,
  type BoardPerson,
  type DayPerson,
  type DaySummary,
  type DayType,
  type PeriodSummary,
  boards,
} from "@/app/(shell)/attendance-dashboard/attendance-dashboard";
import { type Period } from "@/app/(shell)/reports/attendance/report";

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

const getDashboard = (period: Period, branchId: string) =>
  getCrm(
    `/attendance/dashboard-stats${toQueryString({ ...period, branch_id: branchId })}`,
    "Failed to load the attendance numbers"
  );

/** One day only: over more days the CRM counts each person once, and then the lists don't match the numbers. */
export async function getDaySummaryAction(
  day: string,
  branchId: string
): Promise<{ success: boolean; data?: DaySummary; error?: string }> {
  const res = await getDashboard({ start_date: day, end_date: day }, branchId);
  if (!res.success) return { success: false, error: res.error };

  const { stats, trend, departments } = res.data;
  return {
    success: true,
    data: {
      total: stats.total_employees,
      counts: { present: stats.present, absent: stats.absent, day_off: stats.day_off, holiday: stats.holiday },
      departments: departments.map(({ name, count }: { name: string; count: number }) => ({ name, count })),
      trend: trend.map(({ date, count }: { date: string; count: number }) => ({ name: date, count })),
    },
  };
}

export async function getPeriodSummaryAction(
  { start_date, end_date }: Period,
  branchId: string
): Promise<{ success: boolean; data?: PeriodSummary; error?: string }> {
  const res = await getDashboard({ start_date, end_date }, branchId);
  if (!res.success) return { success: false, error: res.error };

  const { leaderboards, heatmap_checkin, heatmap_checkout, status_heatmap } = res.data;
  const toPeople = (key: BoardKey): BoardPerson[] =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- as the CRM sends it
    leaderboards[key].map(({ employee, score, present_days }: any) => ({
      full_name: employee.full_name,
      employee_id: employee.employee_id ?? "",
      profile_image_url: employee.profile_image_url ?? null,
      score,
      present_days,
    }));
  return {
    success: true,
    data: {
      boards: Object.fromEntries(boards.map(({ key }) => [key, toPeople(key)])) as PeriodSummary["boards"],
      clock_in: heatmap_checkin,
      clock_out: heatmap_checkout,
      statuses: status_heatmap,
    },
  };
}

/** The people behind one number of a day */
export async function getDayPeopleAction(type: DayType, day: string, branchId: string) {
  return getCrmList<DayPerson>(
    `/attendance/dashboard-stat-drilldown${toQueryString({ type, date: day, branch_id: branchId })}`,
    "Failed to load the list",
    (row) => ({
      id: row.id,
      full_name: row.full_name,
      employee_id: row.employee_id ?? "",
      profile_image_url: row.profile_image_url ?? null,
      department: row.department?.name ?? "",
      branch: row.branch?.name ?? "",
      clock_in: row.check_in_time ?? null,
    })
  );
}

/** Sends the names to the main Telegram group. Only for today, because the message always says "Today". */
export async function sendDayPeopleAction(type: DayType, branchId: string) {
  const fallback = "Could not send to Telegram";
  const { success, data, error } = await sendCrmForData("POST", "/attendance/dashboard-send-notification", fallback, {
    type,
    date: cambodiaDay(),
    branch_id: branchId || null,
  });
  // The CRM also answers "sent" when Telegram refused it
  return success && data?.success ? { success: true } : { success: false, error: error ?? fallback };
}
