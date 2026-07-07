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

/**
 * ----------------------------------------------------
 * JOB CATEGORIES SECTION
 * ----------------------------------------------------
 */

export async function getJobCategoriesAction() {
  try {
    const response = await fetchWithAuth("/hr/job-categories?all=true");
    const result = await response.json();
    
    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load categories" };
    }
    
    // Support data wrapping if present
    const data = result.data || result;
    return { success: true, data: Array.isArray(data) ? data : [] };
  } catch (error: any) {
    console.error("getJobCategoriesAction error:", error);
    return { success: false, error: error.message || "Failed to retrieve job categories" };
  }
}

export async function createJobCategoryAction(name: string) {
  try {
    const response = await fetchWithAuth("/hr/job-categories", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to create category" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("createJobCategoryAction error:", error);
    return { success: false, error: error.message || "Connection failure while creating category" };
  }
}

export async function updateJobCategoryAction(id: number, name: string) {
  try {
    const response = await fetchWithAuth(`/hr/job-categories/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to update category" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("updateJobCategoryAction error:", error);
    return { success: false, error: error.message || "Connection failure while updating category" };
  }
}

export async function deleteJobCategoryAction(id: number) {
  try {
    const response = await fetchWithAuth(`/hr/job-categories/${id}`, {
      method: "DELETE",
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to delete category" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("deleteJobCategoryAction error:", error);
    return { success: false, error: error.message || "Connection failure while deleting category" };
  }
}

/**
 * ----------------------------------------------------
 * JOB POSTINGS SECTION
 * ----------------------------------------------------
 */

export async function getJobPostingsAction(filters?: {
  page?: number;
  search?: string;
  job_category_id?: string;
  status?: string;
}) {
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
    
    const response = await fetchWithAuth(`/hr/job-postings${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load job postings" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getJobPostingsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading job postings" };
  }
}

export async function createJobPostingAction(data: {
  title: string;
  job_category_id: string;
  branch_id?: string;
  employment_type: string;
  description: string;
  requirements?: string;
  salary_min?: string;
  salary_max?: string;
  status?: string;
}) {
  try {
    const response = await fetchWithAuth("/hr/job-postings", {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to create job posting" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("createJobPostingAction error:", error);
    return { success: false, error: error.message || "Connection failure while creating job" };
  }
}

export async function updateJobPostingAction(ulid: string, data: {
  title: string;
  job_category_id: string;
  branch_id?: string;
  employment_type: string;
  description: string;
  requirements?: string;
  salary_min?: string;
  salary_max?: string;
  status?: string;
}) {
  try {
    const response = await fetchWithAuth(`/hr/job-postings/${ulid}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to update job posting" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("updateJobPostingAction error:", error);
    return { success: false, error: error.message || "Connection failure while updating job" };
  }
}

export async function updateJobPostingStatusAction(ulid: string, status: string) {
  try {
    const response = await fetchWithAuth(`/hr/job-postings/${ulid}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to update job status" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("updateJobPostingStatusAction error:", error);
    return { success: false, error: error.message || "Connection failure while updating job status" };
  }
}

/**
 * ----------------------------------------------------
 * CANDIDATES SECTION
 * ----------------------------------------------------
 */

export async function getCandidatesAction(filters?: {
  page?: number;
  search?: string;
  job_posting_id?: string;
  status?: string;
}) {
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

    const response = await fetchWithAuth(`/hr/candidates${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load candidates" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getCandidatesAction error:", error);
    return { success: false, error: error.message || "Connection error while loading candidates" };
  }
}

export async function updateCandidateStatusAction(id: number, status: string) {
  try {
    const response = await fetchWithAuth(`/hr/candidates/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to update candidate status" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("updateCandidateStatusAction error:", error);
    return { success: false, error: error.message || "Connection failure while updating candidate status" };
  }
}

export async function getBranchesAction() {
  try {
    const response = await fetchWithAuth("/hr/branches");
    const result = await response.json();
    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load branches" };
    }
    const data = result.data || result;
    return { success: true, data: Array.isArray(data) ? data : [] };
  } catch (error: any) {
    console.error("getBranchesAction error:", error);
    return { success: false, error: error.message || "Failed to retrieve branches" };
  }
}


// ----------------------------------------------------
// EXTENDED CANDIDATES & INTERVIEWS SECTION
// ----------------------------------------------------

export async function getCandidateDetailsAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/candidates/${ulid}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load candidate details" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("getCandidateDetailsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading candidate details" };
  }
}

export async function deleteCandidateAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/candidates/${ulid}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete candidate" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("deleteCandidateAction error:", error);
    return { success: false, error: error.message || "Connection error while deleting candidate" };
  }
}

export async function saveInterviewFeedbackAction(payload: any) {
  try {
    const response = await fetchWithAuth("/hr/interview-feedbacks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to save interview feedback" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("saveInterviewFeedbackAction error:", error);
    return { success: false, error: error.message || "Connection error while saving feedback" };
  }
}

export async function saveInterviewAction(payload: any) {
  try {
    const { ulid, candidateUlid, ...data } = payload;
    
    // If ulid is provided, it's an update. Otherwise, it's a create.
    const endpoint = ulid ? `/hr/interviews/${ulid}` : "/hr/interviews";
    const method = ulid ? "PUT" : "POST";

    const response = await fetchWithAuth(endpoint, {
      method,
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to schedule interview" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("saveInterviewAction error:", error);
    return { success: false, error: error.message || "Connection error while scheduling interview" };
  }
}

export async function deleteInterviewAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/interviews/${ulid}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete interview" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("deleteInterviewAction error:", error);
    return { success: false, error: error.message || "Connection error while deleting interview" };
  }
}

export async function getActiveEmployeesCompactAction() {
  try {
    const response = await fetchWithAuth("/hr/employees?compact=true");
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load employees" };
    }

    const data = result.data || result;
    return { success: true, data: Array.isArray(data) ? data : [] };
  } catch (error: any) {
    console.error("getActiveEmployeesCompactAction error:", error);
    return { success: false, error: error.message || "Connection error while loading employees" };
  }
}