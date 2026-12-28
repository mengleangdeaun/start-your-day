"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginAction, verify2faAction, logoutAction, User, type TwoFactorChallenge } from "@/app/actions/auth-actions";
import { toast } from "sonner";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  /** Resolves with `twoFactor` when a code is still needed. The caller shows `error`. */
  login: (
    email: string,
    password: string,
    remember: boolean
  ) => Promise<{ success: boolean; twoFactor?: TwoFactorChallenge; error?: string }>;
  verify2fa: (
    data: Parameters<typeof verify2faAction>[0]
  ) => Promise<{ success: boolean; expired?: boolean; error?: string }>;
  logout: () => Promise<void>;
  hasPermission: (permission: string | string[]) => boolean;
  hasRole: (roleSlug: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialUser?: User | null;
}) {
  const [user, setUser] = useState<User | null>(initialUser);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();

  // Sync state if initialUser changes (e.g. on SSR navigation or page transitions)
  useEffect(() => {
    if (initialUser) {
      setUser(initialUser);
    }
  }, [initialUser]);

  const enterPortal = (signedInUser: User) => {
    setUser(signedInUser);
    router.push("/");
    router.refresh();
  };

  const login = async (email: string, password: string, remember: boolean) => {
    setIsLoading(true);
    try {
      const result = await loginAction({ email, password, remember });
      if (result.user) enterPortal(result.user);
      return result;
    } catch {
      return { success: false, error: "An unexpected error occurred during login." };
    } finally {
      setIsLoading(false);
    }
  };

  const verify2fa = async (data: Parameters<typeof verify2faAction>[0]) => {
    setIsLoading(true);
    try {
      const result = await verify2faAction(data);
      if (result.user) enterPortal(result.user);
      return result;
    } catch {
      return { success: false, error: "An unexpected error occurred during 2FA verification." };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await logoutAction();
      setUser(null);
      toast.success("Logged out successfully.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error("Logout failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const hasPermission = (permission: string | string[]): boolean => {
    if (!user) return false;
    if (user.roles.some((role) => role.slug === "super-admin")) return true;
    if (Array.isArray(permission)) {
      return permission.some((p) => user.permissions.includes(p));
    }
    return user.permissions.includes(permission);
  };

  const hasRole = (roleSlug: string): boolean => {
    if (!user) return false;
    return user.roles.some((role) => role.slug === roleSlug);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        verify2fa,
        logout,
        hasPermission,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
