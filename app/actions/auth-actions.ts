"use server";

import { cookies, headers } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export interface Role {
  id: number;
  name: string;
  slug: string;
  permissions?: string[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
  is_active?: boolean;
  roles: Role[];
  permissions: string[];
}

// Normalize user payload from different backend endpoints into a uniform type
function normalizeUser(rawUser: any, topLevelPermissions?: string[]): User {
  const permissionsSet = new Set<string>();

  // If backend provided a computed permissions array (which incorporates role permissions + explicit user grants/denials), use it as primary
  const explicitPermissions = topLevelPermissions || (Array.isArray(rawUser.permissions) ? rawUser.permissions : null);

  if (Array.isArray(explicitPermissions)) {
    explicitPermissions.forEach((p: any) => {
      if (typeof p === "string") {
        permissionsSet.add(p);
      } else if (p && typeof p === "object" && p.slug) {
        permissionsSet.add(p.slug);
      }
    });
  } else if (Array.isArray(rawUser.roles)) {
    // Fallback: extract from role permissions if no pre-computed permissions array exists
    rawUser.roles.forEach((role: any) => {
      if (Array.isArray(role.permissions)) {
        role.permissions.forEach((p: any) => {
          if (typeof p === "string") {
            permissionsSet.add(p);
          } else if (p && typeof p === "object" && p.slug) {
            permissionsSet.add(p.slug);
          } else if (p && typeof p === "object" && p.name) {
            permissionsSet.add(p.name);
          }
        });
      }
    });
  }

  return {
    id: rawUser.id,
    name: rawUser.name,
    email: rawUser.email,
    avatar_url: rawUser.avatar_url,
    is_active: rawUser.is_active ?? true,
    roles: rawUser.roles || [],
    permissions: Array.from(permissionsSet),
  };
}

/**
 * Perform login request
 */
export async function loginAction(data: {
  email: string;
  password: string;
  remember?: boolean;
}) {
  try {
    const headerStore = await headers();
    const userAgent = headerStore.get("user-agent") || "";
    const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";

    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "User-Agent": userAgent,
        "X-Forwarded-For": clientIp,
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
        remember: data.remember ?? false,
      }),
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Invalid credentials",
      };
    }

    // Check if 2FA is required
    if (result.requires_2fa) {
      return {
        success: true,
        requires_2fa: true,
        user_id: result.user_id,
        message: result.message,
      };
    }

    // Success (No 2FA)
    if (result.token && result.user) {
      const cookieStore = await cookies();
      const maxAge = data.remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days vs 1 day

      cookieStore.set("auth_token", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge,
      });

      return {
        success: true,
        requires_2fa: false,
        user: normalizeUser(result.user),
      };
    }

    return {
      success: false,
      error: "Unexpected response format from authentication server",
    };
  } catch (error) {
    console.error("Login Server Action Error:", error);
    return {
      success: false,
      error: "Failed to connect to authentication server. Please check your connection.",
    };
  }
}

/**
 * Verify 2FA code (Telegram OTP)
 */
export async function verify2faAction(data: {
  user_id: number;
  otp: string;
  remember?: boolean;
}) {
  try {
    const headerStore = await headers();
    const userAgent = headerStore.get("user-agent") || "";
    const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";

    const response = await fetch(`${API_URL}/login/verify-2fa`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "User-Agent": userAgent,
        "X-Forwarded-For": clientIp,
      },
      body: JSON.stringify({
        user_id: data.user_id,
        otp: data.otp,
      }),
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Invalid or expired verification code.",
      };
    }

    if (result.token && result.user) {
      const cookieStore = await cookies();
      const maxAge = data.remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days vs 1 day

      cookieStore.set("auth_token", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge,
      });

      return {
        success: true,
        user: normalizeUser(result.user),
      };
    }

    return {
      success: false,
      error: "Unexpected response format from verification server",
    };
  } catch (error) {
    console.error("Verify 2FA Server Action Error:", error);
    return {
      success: false,
      error: "Failed to connect to verification server. Please check your connection.",
    };
  }
}

/**
 * Retrieve current user from token session
 */
export async function getCurrentUserAction() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    console.log("[Debug] getCurrentUserAction - Token retrieved:", token ? `${token.substring(0, 10)}...` : "NONE");

    if (!token) {
      console.log("[Debug] getCurrentUserAction - No token found in cookies.");
      return null;
    }

    const headerStore = await headers();
    const userAgent = headerStore.get("user-agent") || "";
    const clientIp = headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "";

    const response = await fetch(`${API_URL}/user`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "User-Agent": userAgent,
        "X-Forwarded-For": clientIp,
      },
      cache: "no-store",
    });

    console.log("[Debug] getCurrentUserAction - Response Status:", response.status);

    if (!response.ok) {
      const errorText = await response.clone().text();
      console.error("[Debug] getCurrentUserAction - Request failed. Response body:", errorText);
      return null;
    }

    const result = await response.json();
    const userData = result.data || result;
    
    console.log("[Debug] getCurrentUserAction - Success. User data retrieved:", userData && userData.id ? "YES" : "NO");

    if (userData && userData.id) {
      return normalizeUser(userData, userData.permissions);
    }

    return null;
  } catch (error) {
    console.error("Get Current User Server Action Error:", error);
    return null;
  }
}

/**
 * Logout the user by deleting session cookie
 */
export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
  return { success: true };
}
