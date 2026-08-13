"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginAction, verify2faAction, logoutAction, User } from "@/app/actions/auth-actions";
import { toast } from "sonner";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    remember: boolean
  ) => Promise<{
    success: boolean;
    requires_2fa?: boolean;
    user_id?: number;
    message?: string;
    error?: string;
  }>;
  verify2fa: (
    userId: number,
    otp: string,
    remember: boolean
  ) => Promise<{
    success: boolean;
    error?: string;
  }>;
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

  const login = async (email: string, password: string, remember: boolean) => {
    setIsLoading(true);
    try {
      const result = await loginAction({ email, password, remember });
      if (result.success) {
        if (!result.requires_2fa && result.user) {
          setUser(result.user);
          toast.success("Login successful! Redirecting...");
          router.push("/");
          router.refresh();
        } else if (result.requires_2fa) {
          toast.info(result.message || "Telegram 2FA verification required.");
        }
      } else {
        toast.error(result.error || "Login failed");
      }
      return result;
    } catch (error) {
      const msg = "An unexpected error occurred during login.";
      toast.error(msg);
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  };

  const verify2fa = async (userId: number, otp: string, remember: boolean) => {
    setIsLoading(true);
    try {
      const result = await verify2faAction({ user_id: userId, otp, remember });
      if (result.success && result.user) {
        setUser(result.user);
        toast.success("Verification successful! Welcome back.");
        router.push("/");
        router.refresh();
      } else {
        toast.error(result.error || "Verification failed");
      }
      return result;
    } catch (error) {
      const msg = "An unexpected error occurred during 2FA verification.";
      toast.error(msg);
      return { success: false, error: msg };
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
