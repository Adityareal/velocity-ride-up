"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Phone, ArrowLeft, User, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

type AuthMode = "login" | "signup" | "otp";

export default function LoginPage() {
  const router = useRouter();
  const { login, signup, loginWithGoogle, loginWithOTP, isLoading } = useAuthStore();
  const { toast } = useToast();

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const handleEmailAuth = async () => {
    if (!email || !password) {
      toast({ title: "Missing fields", description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    try {
      if (mode === "signup") {
        if (!fullName) {
          toast({ title: "Name required", description: "Please enter your full name", variant: "destructive" });
          return;
        }
        await signup(email, password, fullName);
      } else {
        await login(email, password);
      }
      router.push("/onboarding");
    } catch {
      toast({ title: "Auth failed", description: "Please try again", variant: "destructive" });
    }
  };

  const handleGoogleAuth = async () => {
    try {
      await loginWithGoogle();
      router.push("/onboarding");
    } catch {
      toast({ title: "Google auth failed", variant: "destructive" });
    }
  };

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      toast({ title: "Invalid phone", description: "Enter a valid 10-digit Indian number", variant: "destructive" });
      return;
    }
    setOtpSent(true);
    toast({ title: "OTP Sent", description: `OTP sent to +91${phone} (demo: 1234)`, variant: "success" });
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 4) {
      toast({ title: "Invalid OTP", description: "Enter 4-digit OTP", variant: "destructive" });
      return;
    }
    try {
      await loginWithOTP(`+91${phone}`);
      router.push("/onboarding");
    } catch {
      toast({ title: "OTP verification failed", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute inset-0 mesh-gradient" />

      {/* Header */}
      <div className="relative z-10 p-4 safe-top">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </div>

      <div className="relative z-10 flex-1 flex flex-col px-6 pb-8 max-w-md mx-auto w-full">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-black text-sm">V</span>
          </div>
          <span className="font-bold text-sm tracking-tight">VelocityRide</span>
        </div>

        <AnimatePresence mode="wait">
          {mode === "otp" ? (
            <motion.div
              key="otp"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-black tracking-tight">Phone Login</h2>
                <p className="text-muted-foreground text-sm mt-1">Enter your Indian mobile number</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <div className="flex gap-2">
                    <div className="flex items-center px-3 rounded-lg border bg-muted text-sm font-medium">
                      +91
                    </div>
                    <Input
                      type="tel"
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      maxLength={10}
                    />
                  </div>
                </div>

                {otpSent && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-2"
                  >
                    <Label>OTP</Label>
                    <Input
                      type="text"
                      placeholder="Enter 4-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      maxLength={4}
                      className="text-center text-2xl tracking-[0.5em] font-mono"
                    />
                    <p className="text-xs text-muted-foreground">Demo OTP: 1234</p>
                  </motion.div>
                )}

                <Button
                  size="lg"
                  className="w-full"
                  onClick={otpSent ? handleVerifyOTP : handleSendOTP}
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {otpSent ? "Verify OTP" : "Send OTP"}
                </Button>

                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => { setMode("login"); setOtpSent(false); }}
                >
                  Use email instead
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="email"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-black tracking-tight">
                  {mode === "signup" ? "Join the ride" : "Welcome back"}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {mode === "signup"
                    ? "Create an account to ride across UP"
                    : "Pick up where you left off"}
                </p>
              </div>

              <div className="space-y-4">
                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Rajesh Kumar"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleEmailAuth}
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === "signup" ? "Create Account" : "Log In"}
                </Button>

                <div className="flex items-center gap-3">
                  <Separator className="flex-1" />
                  <span className="text-xs text-muted-foreground">or</span>
                  <Separator className="flex-1" />
                </div>

                <Button
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={handleGoogleAuth}
                  disabled={isLoading}
                >
                  <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={() => setMode("otp")}
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Continue with Phone OTP
                </Button>

                <div className="text-center text-sm">
                  {mode === "login" ? (
                    <p className="text-muted-foreground">
                      Don&apos;t have an account?{" "}
                      <button className="text-primary font-medium hover:underline" onClick={() => setMode("signup")}>
                        Sign Up
                      </button>
                    </p>
                  ) : (
                    <p className="text-muted-foreground">
                      Already have an account?{" "}
                      <button className="text-primary font-medium hover:underline" onClick={() => setMode("login")}>
                        Log In
                      </button>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
