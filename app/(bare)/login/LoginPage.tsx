"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, KeyRound, Loader2, ArrowLeft, ShieldCheck, Eye, EyeOff, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth } from "@/hooks/use-auth";
import logoSquare from "@/app/assets/logo-square.svg";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, verify2fa, isLoading } = useAuth();

  // Form states
  const [step, setStep] = useState<"login" | "2fa">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  // OTP Verification state
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [otpError, setOtpError] = useState(false);
  const otpInputsRef = useRef<HTMLInputElement[]>([]);

  // Check for redirected messages (e.g. Session expired)
  useEffect(() => {
    const message = searchParams.get("message");
    if (message) {
      toast.info(message);
    }
  }, [searchParams]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle Login submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(email, password, remember);
      if (res.success) {
        if (res.requires_2fa && res.user_id) {
          setUserId(res.user_id);
          setStep("2fa");
          setTimeout(() => {
            otpInputsRef.current[0]?.focus();
          }, 300);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle OTP digits input
  const handleOtpChange = (index: number, val: string) => {
    if (otpError) setOtpError(false);
    const numericVal = val.replace(/[^0-9]/g, "");

    const newOtp = [...otp];
    // Take the last digit typed
    newOtp[index] = numericVal.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (numericVal && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      // Focus previous input on backspace if current field is empty
      const newOtp = [...otp];
      newOtp[index - 1] = "";
      setOtp(newOtp);
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    
    if (pastedData.length === 6) {
      const newOtp = pastedData.split("");
      setOtp(newOtp);
      otpInputsRef.current[5]?.focus();
      // Automatically submit
      trigger2faVerification(newOtp.join(""));
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length < 6) {
      setOtpError(true);
      toast.error("Please enter the complete 6-digit verification code.");
      return;
    }
    await trigger2faVerification(otpCode);
  };

  const trigger2faVerification = async (code: string) => {
    if (!userId) return;
    const res = await verify2fa(userId, code, remember);
    if (!res.success) {
      setOtpError(true);
      // Reset OTP boxes on failure so user can try again
      setOtp(Array(6).fill(""));
      otpInputsRef.current[0]?.focus();
    }
  };

  const handleBackToLogin = () => {
    setStep("login");
    setOtp(Array(6).fill(""));
    setOtpError(false);
  };

  // Shake animation variations for OTP inputs
  const shakeVariants = {
    shake: {
      x: [-8, 8, -6, 6, -4, 4, -2, 2, 0],
      transition: { duration: 0.4 },
    },
    idle: { x: 0 },
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background">

      {/* Theme Toggle Button (Top-Right Corner) */}
      <div className="absolute top-6 right-6 z-50">
        <ModeToggle />
      </div>

      {/* Main Glassmorphic Form Card */}
      <Card className="w-full max-w-[440px] mx-4 overflow-hidden py-0">
    

        <CardHeader className="space-y-2 py-6 gap-0">
          <div className="flex justify-center mb-2">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5, type: "spring" }}
              className="relative p-1.5"
            >
              <Image
                src={logoSquare}
                alt="SCC Group Logo"
                width={56}
                height={56}
                className="select-none h-14 w-14"
                priority
              />
            </motion.div>
          </div>
          <CardTitle className="text-2xl font-bold text-center tracking-tight">
            {step === "login" ? "SCC Portal" : "Two-Step Verification"}
          </CardTitle>
          <CardDescription className="text-center text-muted-foreground">
            {step === "login" 
              ? "Access your employee workspace" 
              : "We sent a 6-digit OTP code to your Telegram"}
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 pt-0">
          <AnimatePresence mode="wait" initial={false}>
            {step === "login" ? (
              <motion.form
                key="login-form"
                onSubmit={handleLogin}
                initial={{ x: -80, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 80, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="space-y-4"
              >
                {/* Email Address */}
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="superadmin@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-11"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password">Password</Label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10 h-11"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-hidden"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center space-x-2 pt-1">
                  <Checkbox
                    id="remember"
                    checked={remember}
                    onCheckedChange={(checked) => setRemember(checked === true)}
                    className="h-4 w-4 cursor-pointer"
                  />
                  <Label htmlFor="remember" className="text-xs text-muted-foreground select-none cursor-pointer">
                    Remember this session for 30 days
                  </Label>
                </div>

                {/* Submit Login */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 mt-4 font-semibold active:scale-[0.98] transition-all duration-150 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </motion.form>
            ) : (
              <motion.form
                key="otp-form"
                onSubmit={handleOtpSubmit}
                initial={{ x: 80, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -80, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="space-y-5"
              >
                {/* Visual OTP Shield Emblem */}
                <div className="flex justify-center my-1">
                  <div className="p-3 bg-primary/10 rounded-full border border-primary/25 text-primary">
                    <ShieldCheck className="h-8 w-8" />
                  </div>
                </div>

                {/* 6 Boxes OTP Input Container */}
                <div className="space-y-2">
                  <Label className="text-center block text-sm font-medium text-foreground">
                    Enter Verification Code
                  </Label>
                  
                  <motion.div 
                    animate={otpError ? "shake" : "idle"}
                    variants={shakeVariants}
                    className="flex justify-between gap-2 max-w-sm mx-auto"
                  >
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-box-${index}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        ref={(el) => {
                          if (el) otpInputsRef.current[index] = el;
                        }}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={handleOtpPaste}
                        className={`w-12 h-14 text-center text-xl font-bold rounded-xl border bg-background/60 shadow-inner focus:outline-hidden focus:ring-2 transition-all ${
                          otpError 
                            ? "border-destructive/80 focus:ring-destructive/30" 
                            : "border-border/60 focus:border-primary focus:ring-primary/20"
                        }`}
                        autoFocus={index === 0}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="one-time-code"
                      />
                    ))}
                  </motion.div>
                </div>

                {/* Buttons Container */}
                <div className="space-y-3 pt-2">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition-all"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify & Authorize"
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleBackToLogin}
                    disabled={isLoading}
                    className="w-full h-11 text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to login
                  </Button>
                </div>

                <div className="text-center text-xs text-muted-foreground mt-4">
                  Did not receive Telegram code?{" "}
                  <button 
                    type="button" 
                    onClick={() => toast.info("A new code has been triggered via Telegram bot.")}
                    className="text-primary hover:underline font-medium focus:outline-hidden"
                  >
                    Resend Code
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </CardContent>

        <CardFooter className="bg-muted/30 dark:bg-muted/10 border-t border-border/50 py-4 flex flex-col justify-center items-center gap-1.5 text-center text-xs text-muted-foreground">
          <div>Keep Doing, Keep Creating</div>
          <div className="text-[10px] opacity-75"></div>
        </CardFooter>
      </Card>
    </div>
  );
}
