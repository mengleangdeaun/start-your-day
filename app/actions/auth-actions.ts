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
  /** How much of the company the CRM lets this person reach, such as "global" or "branch" */
  data_scope_level?: string;
}

export type TwoFactorMethod = "totp" | "telegram";

/** The CRM's record of a login that passed the password step. We only hold its random id. */
export interface TwoFactorChallenge {
  challenge: string;
  methods: TwoFactorMethod[];
  method: TwoFactorMethod;
  /** Seconds left to finish signing in */
  expires_in: number;
  /** Seconds the Telegram code stays valid; null when none was sent */
  code_expires_in: number | null;
}

const DAY = 24 * 60 * 60;
// Same lifetimes as the CRM: its token lasts 7 days with "remember me", otherwise 1 day
const REMEMBER_DAYS = 7;
const TRUST_DAYS = 7;

// The CRM's trusted-device cookie and our copy of it. Ours has another name because in local
// development both apps share the host, and therefore the cookies.
const CRM_TRUST_COOKIE = "2fa_trust";
const TRUST_COOKIE = "hr_2fa_trust";

const CONNECTION_ERROR = "Can't reach the sign-in server. Check your connection and try again.";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

async function clientHeaders() {
  const headerStore = await headers();
  return {
    Accept: "application/json",
    "User-Agent": headerStore.get("user-agent") || "",
    "X-Forwarded-For": headerStore.get("x-forwarded-for") || headerStore.get("x-real-ip") || "",
  };
}

async function postAuth(path: string, body: unknown, extraHeaders: Record<string, string> = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { ...(await clientHeaders()), "Content-Type": "application/json", ...extraHeaders },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return { response, result: await response.json() };
}

async function startSession(result: { token: string; user: unknown }, remember?: boolean) {
  const cookieStore = await cookies();
  cookieStore.set("auth_token", result.token, {
    ...cookieOptions,
    maxAge: (remember ? REMEMBER_DAYS : 1) * DAY,
  });
  return normalizeUser(result.user);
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
    data_scope_level: rawUser.data_scope_level,
  };
}

/**
 * Perform login request
 */
export async function loginAction(data: {
  email: string;
  password: string;
  remember?: boolean;
}): Promise<{ success: boolean; user?: User; twoFactor?: TwoFactorChallenge; error?: string }> {
  try {
    const trust = (await cookies()).get(TRUST_COOKIE)?.value;

    const { response, result } = await postAuth(
      "/login",
      { email: data.email, password: data.password, remember: data.remember ?? false },
      trust ? { Cookie: `${CRM_TRUST_COOKIE}=${encodeURIComponent(trust)}` } : {}
    );

    if (!response.ok) {
      return { success: false, error: result.message || "Invalid credentials" };
    }

    if (result.requires_2fa) {
      return {
        success: true,
        twoFactor: {
          challenge: result.challenge,
          methods: result.methods,
          method: result.method,
          expires_in: result.expires_in,
          code_expires_in: result.code_expires_in,
        },
      };
    }

    if (result.token && result.user) {
      return { success: true, user: await startSession(result, data.remember) };
    }

    return { success: false, error: "Unexpected response format from authentication server" };
  } catch (error) {
    console.error("Login Server Action Error:", error);
    return { success: false, error: CONNECTION_ERROR };
  }
}

/**
 * Finish a login with an authenticator or Telegram code.
 * `expired` means the challenge is gone and the user must enter the password again.
 */
export async function verify2faAction(data: {
  challenge: string;
  method: TwoFactorMethod;
  code: string;
  trust_device: boolean;
  remember?: boolean;
}): Promise<{ success: boolean; user?: User; expired?: boolean; error?: string }> {
  try {
    const { response, result } = await postAuth("/login/verify-2fa", {
      challenge: data.challenge,
      method: data.method,
      code: data.code,
      trust_device: data.trust_device,
    });

    if (!response.ok) {
      return {
        success: false,
        expired: result.code === "challenge_expired",
        error: result.message || "Invalid or expired verification code.",
      };
    }

    if (result.token && result.user) {
      const user = await startSession(result, data.remember);

      const trust = response.headers
        .getSetCookie()
        .find((cookie) => cookie.startsWith(`${CRM_TRUST_COOKIE}=`))
        ?.split(";")[0]
        .slice(CRM_TRUST_COOKIE.length + 1);
      if (trust) {
        (await cookies()).set(TRUST_COOKIE, decodeURIComponent(trust), { ...cookieOptions, maxAge: TRUST_DAYS * DAY });
      }

      return { success: true, user };
    }

    return { success: false, error: "Unexpected response format from verification server" };
  } catch (error) {
    console.error("Verify 2FA Server Action Error:", error);
    return { success: false, error: CONNECTION_ERROR };
  }
}

/**
 * Send (or resend) the backup code to the user's Telegram
 */
export async function sendTelegramCodeAction(
  challenge: string
): Promise<{ success: boolean; code_expires_in?: number; expired?: boolean; error?: string }> {
  try {
    const { response, result } = await postAuth("/login/2fa/telegram", { challenge });

    if (!response.ok) {
      return {
        success: false,
        expired: result.code === "challenge_expired",
        error: result.message || "Couldn't send the code.",
      };
    }

    return { success: true, code_expires_in: result.code_expires_in };
  } catch (error) {
    console.error("Send Telegram Code Server Action Error:", error);
    return { success: false, error: CONNECTION_ERROR };
  }
}

/**
 * Retrieve current user from token session.
 * Returns null only when the CRM rejects the token. Any other failure throws,
 * so an outage shows an error page instead of signing everyone out.
 */
export async function getCurrentUserAction() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;

  const response = await fetch(`${API_URL}/user`, {
    headers: { ...(await clientHeaders()), Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Loading the current user failed with status ${response.status}`);

  const result = await response.json();
  const userData = result.data || result;
  if (!userData?.id) throw new Error("Unexpected response format while loading the current user");

  return normalizeUser(userData, userData.permissions);
}

/**
 * Sign out: revoke the token in the CRM, then delete the session cookie
 */
export async function logoutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (token) {
    try {
      await fetch(`${API_URL}/logout`, {
        method: "POST",
        headers: { ...(await clientHeaders()), Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
    } catch (error) {
      // Still sign out here; the token expires on its own
      console.error("Token revoke failed:", error);
    }
  }

  cookieStore.delete("auth_token");
  return { success: true };
}
