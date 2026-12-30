// For server actions only: it reads the session cookie
import { cookies, headers } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

// Reusable authenticated fetch wrapper forwarding credentials and audit headers
export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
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
    // fetch writes the header of a form itself, with its boundary
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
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

export const errorMessage = (error: unknown, fallback: string) =>
  (error instanceof Error && error.message) || fallback;

export function toQueryString(filters: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== "") query.append(key, String(val));
  });
  return query.toString() ? `?${query.toString()}` : "";
}

export async function getCrm(endpoint: string, fallback: string) {
  try {
    const response = await fetchWithAuth(endpoint);
    const result = await response.json();

    if (!response.ok) return { success: false, error: result.message || fallback };

    return { success: true, data: result };
  } catch (error) {
    console.error(`GET ${endpoint} error:`, error);
    return { success: false, error: errorMessage(error, fallback) };
  }
}

type CrmRequest = [method: "POST" | "PUT" | "DELETE", endpoint: string, fallback: string, body?: object | FormData];

/** Keeps the answer of the CRM on the server: it can hold more than the browser should get. */
export async function sendCrm(...request: CrmRequest): Promise<{ success: boolean; error?: string }> {
  const { success, error } = await sendCrmForData(...request);
  return { success, error };
}

export async function sendCrmForData(
  ...[method, endpoint, fallback, body]: CrmRequest
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- as the CRM sends it
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const response = await fetchWithAuth(endpoint, {
      method,
      body: body instanceof FormData ? body : body && JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    if (response.ok) return { success: true, data: result };

    // The message of a server error is technical, such as an SQL statement
    return { success: false, error: (response.status < 500 && result.message) || fallback };
  } catch (error) {
    console.error(`${method} ${endpoint} error:`, error);
    return { success: false, error: errorMessage(error, fallback) };
  }
}
