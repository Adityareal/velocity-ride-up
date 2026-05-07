"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { motion } from "framer-motion";
import { Car, User, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setRole } = useAuthStore();

  const handleRoleSelect = (role: UserRole) => {
    setRole(role);
    if (role === "driver") {
      router.push("/driver/documents");
    } else {
      router.push("/ride");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12 relative">
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute inset-0 mesh-gradient" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Header */}
        <div className="mb-10">
          <p className="text-primary font-mono text-xs tracking-widest uppercase mb-3">Choose your mode</p>
          <h1 className="text-3xl font-black tracking-tight">
            {user?.fullName ? `Hey ${user.fullName.split(" ")[0]}.` : "Almost there."}
          </h1>
          <p className="text-muted-foreground text-sm mt-2">What brings you to VelocityRide?</p>
        </div>

        {/* Role Cards */}
        <div className="space-y-4">
          {/* Rider */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleRoleSelect("rider")}
            className="w-full p-5 rounded-2xl border-2 border-border bg-card hover:border-primary transition-colors text-left flex items-center gap-4"
          >
            <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <User className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg">Ride</h3>
              <p className="text-sm text-muted-foreground">
                Book affordable rides across Uttar Pradesh — Bike, Auto, Car & more
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
          </motion.button>

          {/* Driver */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleRoleSelect("driver")}
            className="w-full p-5 rounded-2xl border-2 border-border bg-card hover:border-primary transition-colors text-left flex items-center gap-4"
          >
            <div className="h-14 w-14 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
              <Car className="h-7 w-7 text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg">Drive & Earn</h3>
              <p className="text-sm text-muted-foreground">
                Earn money by driving in your city. Flexible hours, good pay.
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
          </motion.button>
        </div>

        {/* Trust line */}
        <div className="mt-10 pt-6 border-t border-border/50">
          <p className="text-xs text-muted-foreground text-center">
            Verified drivers &middot; Transparent pricing &middot; 24/7 safety support
          </p>
        </div>
      </motion.div>
    </div>
  );
}
