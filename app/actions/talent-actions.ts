"use server";

import { cookies, headers } from "next/headers";

import { getCrm, getCrmPage, sendCrm, toQueryString } from "@/lib/crm-api";
import type { ScheduledAssessment, ScheduledPerson } from "@/app/(shell)/talent/assessments/scheduled";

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

export async function createJobCategoryAction(payload: { name: string; description?: string; is_active?: boolean }) {
  try {
    const response = await fetchWithAuth("/hr/job-categories", {
      method: "POST",
      body: JSON.stringify(payload),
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

export async function updateJobCategoryAction(id: number | string, payload: { name: string; description?: string; is_active?: boolean }) {
  try {
    const response = await fetchWithAuth(`/hr/job-categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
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

export async function deleteJobCategoryAction(id: number | string) {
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
  per_page?: number;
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
  quiz_id?: string | number | null;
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
  quiz_id?: string | number | null;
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

export async function deleteJobPostingAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/job-postings/${ulid}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete job posting" };
    }
    return { success: true };
  } catch (error: any) {
    console.error("deleteJobPostingAction error:", error);
    return { success: false, error: error.message || "Connection failure while deleting job posting" };
  }
}

/**
 * ----------------------------------------------------
 * CANDIDATES SECTION
 * ----------------------------------------------------
 */

export async function getCandidatesAction(filters?: {
  page?: number;
  per_page?: number;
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

export async function updateCandidateStatusAction(ulid: string, status: string) {
  try {
    const response = await fetchWithAuth(`/hr/candidates/${ulid}/status`, {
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
    const response = await fetchWithAuth("/hr/employees?compact=true&without_branch_isolation=true");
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

export async function getInterviewsAction(filters: { search?: string; status?: string; page?: number; per_page?: number } = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.search) params.append("search", filters.search);
    if (filters.status && filters.status !== "ALL") params.append("status", filters.status);
    if (filters.page) params.append("page", filters.page.toString());
    if (filters.per_page) params.append("per_page", filters.per_page.toString());

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await fetchWithAuth(`/hr/interviews${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load interviews" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getInterviewsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading interviews" };
  }
}

export async function sendInterviewTelegramAction(ulid: string, message: string) {
  try {
    const response = await fetchWithAuth(`/hr/interviews/${ulid}/send-telegram`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to send Telegram message" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("sendInterviewTelegramAction error:", error);
    return { success: false, error: error.message || "Connection error while sending Telegram message" };
  }
}

export async function sendInterviewEmailAction(ulid: string, subject: string, message: string) {
  try {
    const response = await fetchWithAuth(`/hr/interviews/${ulid}/send-email`, {
      method: "POST",
      body: JSON.stringify({ subject, message }),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to send Email" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("sendInterviewEmailAction error:", error);
    return { success: false, error: error.message || "Connection error while sending Email" };
  }
}

export async function getAssessmentsAction(filters: { 
  search?: string; 
  status?: string; 
  quiz_id?: string; 
  assessment_type_id?: string;
  employee_id?: string;
  start_date?: string; 
  end_date?: string; 
  page?: number; 
  per_page?: number 
} = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.search) params.append("search", filters.search);
    if (filters.status && filters.status !== "ALL") params.append("status", filters.status);
    if (filters.quiz_id && filters.quiz_id !== "ALL") params.append("quiz_id", filters.quiz_id);
    if (filters.assessment_type_id && filters.assessment_type_id !== "ALL") params.append("assessment_type_id", filters.assessment_type_id);
    if (filters.employee_id) params.append("employee_id", filters.employee_id);
    if (filters.start_date) params.append("start_date", filters.start_date);
    if (filters.end_date) params.append("end_date", filters.end_date);
    if (filters.page) params.append("page", filters.page.toString());
    if (filters.per_page) params.append("per_page", filters.per_page.toString());

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await fetchWithAuth(`/hr/assessments${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load assessments" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getAssessmentsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading assessments" };
  }
}

export async function assignAssessmentAction(payload: {
  assign_type: "individual" | "branch" | "department";
  quiz_id: number | string;
  employee_ids?: number[];
  branch_id?: number | string;
  department_id?: number | string;
  scheduled_at?: string;
}) {
  try {
    const response = await fetchWithAuth("/hr/assessments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to assign assessment" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("assignAssessmentAction error:", error);
    return { success: false, error: error.message || "Connection error while assigning assessment" };
  }
}

export async function getAssessmentDetailsAction(id: string | number) {
  try {
    const response = await fetchWithAuth(`/hr/assessments/${id}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load assessment details" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("getAssessmentDetailsAction error:", error);
    return { success: false, error: error.message || "Connection error while loading assessment details" };
  }
}

export async function deleteAssessmentAction(id: string | number) {
  try {
    const response = await fetchWithAuth(`/hr/assessments/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete assessment" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("deleteAssessmentAction error:", error);
    return { success: false, error: error.message || "Connection error while deleting assessment" };
  }
}

export async function updateAssessmentReviewAction(id: string | number, payload: { admin_note: string }) {
  try {
    const response = await fetchWithAuth(`/hr/assessments/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to update review remarks" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("updateAssessmentReviewAction error:", error);
    return { success: false, error: error.message || "Connection error while updating review remarks" };
  }
}

export async function getScheduledAssessmentsAction(filters: {
  search?: string;
  status?: string;
  page: number;
  per_page: number;
}) {
  return getCrmPage<ScheduledAssessment>(
    `/hr/scheduled-assessments${toQueryString(filters)}`,
    "Failed to load the scheduled assessments",
    (row) => ({
      id: row.id,
      quiz: row.quiz?.title ?? "",
      type: row.assessment_type?.name ?? "",
      assign_type: row.assign_type,
      group: (row.branch ?? row.department)?.name ?? "",
      employees_count: row.employee_ids?.length ?? 0,
      scheduled_at: row.scheduled_at,
      status: row.status,
    })
  );
}

/** By number: with a ulid the CRM can also find the schedule with number 1. */
export async function getScheduledPeopleAction(id: number) {
  const res = await getCrm(`/hr/scheduled-assessments/${Number(id)}`, "Failed to load the employees");
  if (!res.success) return { success: false, error: res.error };
  const people: ScheduledPerson[] = res.data.assigned_employees.map((row: ScheduledPerson) => ({
    id: row.id,
    full_name: row.full_name,
    employee_id: row.employee_id ?? "",
    branch: row.branch ?? "",
    department: row.department ?? "",
    profile_image_url: row.profile_image_url,
  }));
  return { success: true, data: people };
}

export async function cancelScheduledAssessmentAction(id: number) {
  const res = await sendCrm("DELETE", `/hr/scheduled-assessments/${Number(id)}`, "Failed to cancel the assessment");
  if (res.error?.includes("pending")) res.error = "Too late. This assessment was already sent or cancelled.";
  return res;
}

/** Points for written answers. The CRM works out the score, the result and the status, and returns the assessment. */
export async function gradeAssessmentAction(
  id: string | number,
  grades: { question_id: number; points: number }[]
) {
  try {
    const response = await fetchWithAuth(`/hr/assessments/${id}/grade`, {
      method: "POST",
      body: JSON.stringify({ grades }),
    });
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to save points" };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("gradeAssessmentAction error:", error);
    return { success: false, error: error.message || "Connection error while saving points" };
  }
}

// ============================================================================
// ASSESSMENT TYPES ACTIONS (SETTINGS)
// ============================================================================

export async function getAssessmentTypesAction(params?: { search?: string; compact?: boolean; all?: boolean }) {
  try {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          query.append(key, String(val));
        }
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";
    const response = await fetchWithAuth(`/hr/assessment-types${queryString}`);
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to load assessment types" };
    const data = result.data || result;
    return { success: true, data: Array.isArray(data) ? data : [] };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createAssessmentTypeAction(payload: { name: string; description?: string; is_active?: boolean }) {
  try {
    const response = await fetchWithAuth("/hr/assessment-types", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to create assessment type" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateAssessmentTypeAction(ulid: string, payload: { name: string; description?: string; is_active?: boolean }) {
  try {
    const response = await fetchWithAuth(`/hr/assessment-types/${ulid}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to update assessment type" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteAssessmentTypeAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/assessment-types/${ulid}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete assessment type" };
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getDepartmentsAction() {
  try {
    const response = await fetchWithAuth("/hr/departments?compact=true");
    const result = await response.json();
    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load departments" };
    }
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message || "Connection error while loading departments" };
  }
}

export async function getHrDashboardAction(filters: {
  start_date?: string;
  end_date?: string;
  branch_id?: string | number;
  department_id?: string | number;
}) {
  try {
    const params = new URLSearchParams();
    if (filters.start_date) params.append("start_date", filters.start_date);
    if (filters.end_date) params.append("end_date", filters.end_date);
    if (filters.branch_id && filters.branch_id !== "all") params.append("branch_id", String(filters.branch_id));
    if (filters.department_id && filters.department_id !== "all") params.append("department_id", String(filters.department_id));

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await fetchWithAuth(`/hr/dashboard${queryString}`);
    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.message || "Failed to load HR dashboard data" };
    }

    return { success: true, data: result.data || result };
  } catch (error: any) {
    console.error("getHrDashboardAction error:", error);
    return { success: false, error: error.message || "Failed to retrieve HR dashboard metrics" };
  }
}