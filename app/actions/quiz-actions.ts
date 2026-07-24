"use server";

import { cookies, headers } from "next/headers";
import { 
  BankQuestionPayload, 
  QuestionBankQueryParams, 
  QuizPayload, 
  QuizQueryParams, 
  Question 
} from "@/app/(shell)/talent/types/quiz";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

// Reusable authenticated fetch wrapper
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) throw new Error("Unauthorized: No session token found");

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

// Helper to build query strings
const buildQueryString = (params?: Record<string, any>) => {
  if (!params) return "";
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "" && val !== "all") {
      query.append(key, String(val));
    }
  });
  const str = query.toString();
  return str ? `?${str}` : "";
};

// ============================================================================
// QUESTION BANK ACTIONS
// ============================================================================

export async function getQuestionBankAction(params?: QuestionBankQueryParams) {
  try {
    const response = await fetchWithAuth(`/hr/question-bank${buildQueryString(params)}`);
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to load questions" };
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getQuestionBankMetadataAction() {
  try {
    const response = await fetchWithAuth(`/hr/question-bank?metadata=true`);
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to load metadata" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createBankQuestionAction(payload: BankQuestionPayload) {
  try {
    const response = await fetchWithAuth("/hr/question-bank", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to create question" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateBankQuestionAction(ulid: string, payload: BankQuestionPayload) {
  try {
    const response = await fetchWithAuth(`/hr/question-bank/${ulid}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to update question" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteBankQuestionAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/question-bank/${ulid}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete question" };
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function importBankQuestionsAction(payload: any) {
  try {
    const response = await fetchWithAuth("/hr/question-bank/import", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to import questions" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// QUIZZES ACTIONS
// ============================================================================

export async function getQuizzesAction(params?: QuizQueryParams) {
  try {
    const response = await fetchWithAuth(`/hr/quizzes${buildQueryString(params)}`);
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to load quizzes" };
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getQuizDetailsAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/quizzes/${ulid}`);
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to load quiz details" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createQuizAction(payload: QuizPayload) {
  try {
    const response = await fetchWithAuth("/hr/quizzes", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to create quiz" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateQuizAction(ulid: string, payload: QuizPayload) {
  try {
    const response = await fetchWithAuth(`/hr/quizzes/${ulid}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to update quiz" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteQuizAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/quizzes/${ulid}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete quiz" };
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function saveQuizQuestionsAction(ulid: string, questions: Question[]) {
  try {
    const response = await fetchWithAuth(`/hr/quizzes/${ulid}/questions`, {
      method: "POST",
      body: JSON.stringify({ questions }),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to save questions" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function importQuizQuestionsAction(ulid: string, questions: any[]) {
  try {
    const response = await fetchWithAuth(`/hr/quizzes/${ulid}/import`, {
      method: "POST",
      body: JSON.stringify({ questions }),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to import questions" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// QUIZ TYPES ACTIONS (SETTINGS)
// ============================================================================

export async function getQuizTypesAction(params?: { search?: string; compact?: boolean; all?: boolean }) {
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
    const response = await fetchWithAuth(`/hr/quiz-types${queryString}`);
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to load quiz types" };
    const data = result.data || result;
    return { success: true, data: Array.isArray(data) ? data : [] };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createQuizTypeAction(payload: { name: string; description?: string; is_active?: boolean }) {
  try {
    const response = await fetchWithAuth("/hr/quiz-types", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to create quiz type" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateQuizTypeAction(ulid: string, payload: { name: string; description?: string; is_active?: boolean }) {
  try {
    const response = await fetchWithAuth(`/hr/quiz-types/${ulid}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) return { success: false, error: result.message || "Failed to update quiz type" };
    return { success: true, data: result.data || result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteQuizTypeAction(ulid: string) {
  try {
    const response = await fetchWithAuth(`/hr/quiz-types/${ulid}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return { success: false, error: result.message || "Failed to delete quiz type" };
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}