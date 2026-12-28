"use client";

import React, { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import type { TwoFactorChallenge } from "@/app/actions/auth-actions";
import { LoginLayout } from "./components/login-layout";
import { TwoFactorForm } from "./components/two-factor-form";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const res = await login(email, password, remember);
    // Signed in: stay busy while the portal loads
    if (res.success && !res.twoFactor) return;

    setIsSubmitting(false);
    if (res.twoFactor) setChallenge(res.twoFactor);
    else setError(res.error ?? "Login failed");
  };

  const backToPassword = useCallback((reason?: string) => {
    setChallenge(null);
    setPassword("");
    setError(reason ?? null);
  }, []);

  if (challenge) {
    return <TwoFactorForm challenge={challenge} remember={remember} onBack={backToPassword} />;
  }

  return (
    <LoginLayout title="Sign in" description="Use your SCC Group account to open the staff portal.">
      <form onSubmit={handleLogin} className="flex flex-col gap-6">
        {error ? (
          <Alert variant="destructive">{error}</Alert>
        ) : (
          // Fixed text on purpose: the URL must not be able to put its own words on the sign-in page
          searchParams.has("message") && <Alert>Your session expired. Please sign in again.</Alert>
        )}

        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 px-3 text-sm md:text-sm"
            required
            autoFocus
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className="text-sm font-medium">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 px-3 pr-10 text-sm md:text-sm"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1 right-1 text-muted-foreground"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="remember" checked={remember} onCheckedChange={(checked) => setRemember(checked === true)} />
          <Label htmlFor="remember" className="cursor-pointer text-sm text-muted-foreground">
            Keep me signed in for 7 days
          </Label>
        </div>

        <Button type="submit" className="h-10 w-full text-sm" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          Sign in
        </Button>
      </form>
    </LoginLayout>
  );
}
