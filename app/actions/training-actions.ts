"use server";

import { cookies, headers } from "next/headers";
import { TrainingFilters, TrainingPayload } from "../(shell)/training/resource/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

// Reusable authenticated fetch wrapper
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

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: mergedHeaders,
    cache: "no-store",
  });
}

// ----------------------------------------------------
// TRAINING RESOURCES SECTION
// ----------------------------------------------------

export async function getTrainingResourcesAction(filters?: TrainingFilters) {
  try {
    const query = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          query.append(key, String(val));
        }
      });
    }

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const response = await fetchWithAuth(`/hr/training-resources${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load training resources" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getTrainingResourcesAction error:", error);
    return { success: false, error: error.message || "Connection error while loading resources" };
  }
}

export async function getDepartmentsAction() {
  try {
    const response = await fetchWithAuth("/hr/departments?compact=true");
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load departments" };
    }

    // Ensure we handle wrapping objects if the backend returns { data: [...] }
    const data = result.data || result;
    return { success: true, data: Array.isArray(data) ? data : [] };
  } catch (error: any) {
    console.error("getDepartmentsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading departments" };
  }
}



export async function getTrainingResourceAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/training-resources/${ulid}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load resource" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("getTrainingResourceAction error:", error);
    return { success: false, error: error.message || "Connection error while loading resource" };
  }
}

export async function createTrainingResourceAction(data: TrainingPayload) {
  try {
    const response = await fetchWithAuth("/hr/training-resources", {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to create resource" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("createTrainingResourceAction error:", error);
    return { success: false, error: error.message || "Connection failure while creating resource" };
  }
}

export async function updateTrainingResourceAction(ulid: string, data: TrainingPayload) {
  try {
    const response = await fetchWithAuth(`/hr/training-resources/${ulid}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to update resource" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("updateTrainingResourceAction error:", error);
    return { success: false, error: error.message || "Connection failure while updating resource" };
  }
}

export async function deleteTrainingResourceAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/training-resources/${ulid}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete resource" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("deleteTrainingResourceAction error:", error);
    return { success: false, error: error.message || "Connection failure while deleting resource" };
  }
}