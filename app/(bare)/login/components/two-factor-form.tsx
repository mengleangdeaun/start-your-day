"use client";

import React, { useEffect, useRef, useState } from "react";
import { OTPField } from "@base-ui/react/otp-field";
import { ArrowLeft, Loader2, Send, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { controlClass } from "@/components/ui/control";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { sendTelegramCodeAction, type TwoFactorChallenge } from "@/app/actions/auth-actions";
import { LoginLayout } from "./login-layout";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_MS = 60_000; // the CRM refuses a new Telegram code sooner than this

const secondsUntil = (deadline: number, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));
const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

interface TwoFactorFormProps {
  challenge: TwoFactorChallenge;
  remember: boolean;
  /** Return to the password step, with the reason when it wasn't the user's choice. */
  onBack: (reason?: string) => void;
}

export function TwoFactorForm({ challenge, remember, onBack }: TwoFactorFormProps) {
  const { verify2fa } = useAuth();
  const [method, setMethod] = useState(challenge.method);
  const [code, setCode] = useState("");
  const [trustDevice, setTrustDevice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Deadlines, not counters: background tabs slow timers down, so counting by one drifts
  const [now, setNow] = useState(Date.now);
  const [challengeEndsAt] = useState(() => now + challenge.expires_in * 1000);
  const [codeEndsAt, setCodeEndsAt] = useState(() => now + (challenge.code_expires_in ?? 0) * 1000);
  const [resendAt, setResendAt] = useState(() => (challenge.code_expires_in ? now + RESEND_COOLDOWN_MS : 0));

  useEffect(() => {
    const timer = setInterval(() => {
      if (Date.now() >= challengeEndsAt) onBack("This sign-in timed out. Please sign in again.");
      else setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [challengeEndsAt, onBack]);

  const isTelegram = method === "telegram";
  const codeLeft = secondsUntil(Math.min(codeEndsAt, challengeEndsAt), now);
  const resendIn = secondsUntil(resendAt, now);

  const restart = (message: string | null = null) => {
    setError(message);
    setCode("");
    firstInputRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < CODE_LENGTH || isVerifying) return;

    setError(null);
    setIsVerifying(true);
    const res = await verify2fa({
      challenge: challenge.challenge,
      method,
      code,
      trust_device: trustDevice,
      remember,
    });
    // On success stay busy: the portal is loading
    if (res.success) return;

    setIsVerifying(false);
    if (res.expired) onBack(res.error);
    else restart(res.error);
  };

  const handleSendTelegram = async () => {
    setError(null);
    setIsSending(true);
    const res = await sendTelegramCodeAction(challenge.challenge);
    setIsSending(false);

    if (res.success) {
      const sentAt = Date.now();
      setMethod("telegram");
      setNow(sentAt);
      setCodeEndsAt(sentAt + (res.code_expires_in ?? 300) * 1000);
      setResendAt(sentAt + RESEND_COOLDOWN_MS);
      restart();
    } else if (res.expired) {
      onBack(res.error);
    } else {
      setError(res.error ?? "Couldn't send the code.");
    }
  };

  return (
    <LoginLayout
      title="Two-step verification"
      description={
        isTelegram
          ? "Enter the 6-digit code we sent to your Telegram."
          : "Enter the 6-digit code from your authenticator app."
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {error && <Alert variant="destructive">{error}</Alert>}

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="otp" className="text-sm font-medium">Verification code</Label>
            {isTelegram && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {codeLeft > 0 ? `Expires in ${formatTime(codeLeft)}` : "Code expired"}
              </span>
            )}
          </div>

          <OTPField.Root
            id="otp"
            length={CODE_LENGTH}
            value={code}
            onValueChange={setCode}
            className="grid grid-cols-6 gap-2"
          >
            {Array.from({ length: CODE_LENGTH }, (_, index) => (
              <OTPField.Input
                key={index}
                ref={index === 0 ? firstInputRef : undefined}
                autoFocus={index === 0}
                aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
                aria-invalid={error ? true : undefined}
                className={cn(controlClass, "h-12 w-full text-center text-xl font-semibold tabular-nums pointer-coarse:text-xl")}
              />
            ))}
          </OTPField.Root>

          <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              {isTelegram ? <Send aria-hidden className="size-3.5" /> : <ShieldCheck aria-hidden className="size-3.5" />}
              {isTelegram ? "Sent by Telegram bot" : "Authenticator app"}
            </span>

            <span className="flex items-center gap-1">
              {isTelegram && challenge.methods.includes("totp") && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="px-1"
                  onClick={() => { setMethod("totp"); restart(); }}
                >
                  Use authenticator app
                </Button>
              )}
              {challenge.methods.includes("telegram") &&
                (resendIn > 0 ? (
                  <span className="tabular-nums">New code in {resendIn}s</span>
                ) : (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="px-1"
                    onClick={handleSendTelegram}
                    disabled={isSending}
                  >
                    {isTelegram ? "Resend code" : "Send a code to Telegram instead"}
                  </Button>
                ))}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="trust-device"
            checked={trustDevice}
            onCheckedChange={(checked) => setTrustDevice(checked === true)}
          />
          <Label htmlFor="trust-device" className="cursor-pointer text-sm text-muted-foreground">
            Don&apos;t ask for a code on this device for 7 days
          </Label>
        </div>

        <div className="flex flex-col gap-2">
          <Button type="submit" className="h-10 w-full text-sm" disabled={isVerifying || code.length < CODE_LENGTH}>
            {isVerifying && <Loader2 className="animate-spin" />}
            Verify and continue
          </Button>
          <Button type="button" variant="ghost" className="h-10 w-full text-sm" onClick={() => onBack()} disabled={isVerifying}>
            <ArrowLeft />
            Back to sign in
          </Button>
        </div>
      </form>
    </LoginLayout>
  );
}
