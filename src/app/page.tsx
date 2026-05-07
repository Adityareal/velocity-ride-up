"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { motion } from "framer-motion";
import { ArrowRight, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATS = [
  { value: "30K+", label: "rides/day" },
  { value: "15", label: "UP cities" },
  { value: "4.8", label: "avg rating" },
];

const VEHICLES = [
  { name: "Bike", desc: "Fastest for one" },
  { name: "Auto", desc: "The classic three-wheeler" },
  { name: "Mini", desc: "Affordable AC sedan" },
  { name: "Prime", desc: "Premium comfort" },
  { name: "XL", desc: "Room for the group" },
  { name: "EV", desc: "Zero emission rides" },
];

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [hoveredVehicle, setHoveredVehicle] = useState<number | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "driver") router.replace("/driver");
      else if (user.role === "admin") router.replace("/admin");
      else router.replace("/ride");
    }
  }, [isAuthenticated, user, router]);

  if (isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* Background grid + mesh */}
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute inset-0 mesh-gradient" />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Nav */}
        <header className="flex items-center justify-between px-6 py-5 safe-top">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-black text-sm">V</span>
            </div>
            <span className="font-bold text-sm tracking-tight">VelocityRide</span>
          </div>
          <button
            onClick={() => router.push("/login")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Log in
          </button>
        </header>

        {/* Hero */}
        <main className="flex-1 flex flex-col justify-center px-6 pb-12">
          <div className="max-w-lg">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-primary font-mono text-xs tracking-widest uppercase mb-4">
                Uttar Pradesh only
              </p>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-[0.9] tracking-tighter mb-6">
                Move fast.<br />
                <span className="text-primary">Pay less.</span>
              </h1>

              <p className="text-muted-foreground text-base sm:text-lg max-w-sm mb-8 leading-relaxed">
                Ride-hailing built for UP roads. From Hazratganj to Sector 18,
                we know these streets.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex flex-col sm:flex-row gap-3 mb-12"
            >
              <Button
                size="xl"
                className="glow-primary group"
                onClick={() => router.push("/login")}
              >
                Start riding
                <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => router.push("/login")}
                className="border-border/50"
              >
                Drive & earn
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex gap-8"
            >
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <p className="text-xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </main>

        {/* Vehicle strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="border-t border-border/50 px-6 py-5 safe-bottom"
        >
          <div className="flex gap-4 overflow-x-auto scrollbar-none pb-1">
            {VEHICLES.map((v, i) => (
              <button
                key={v.name}
                onMouseEnter={() => setHoveredVehicle(i)}
                onMouseLeave={() => setHoveredVehicle(null)}
                className="shrink-0 group"
              >
                <div className={`px-4 py-2.5 rounded-lg border transition-all duration-200 ${
                  hoveredVehicle === i
                    ? "border-primary/50 bg-primary/5"
                    : "border-transparent bg-secondary/50 hover:bg-secondary"
                }`}>
                  <p className={`text-sm font-semibold transition-colors ${
                    hoveredVehicle === i ? "text-primary" : ""
                  }`}>
                    {v.name}
                  </p>
                  <p className="text-xs text-muted-foreground whitespace-nowrap">{v.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
