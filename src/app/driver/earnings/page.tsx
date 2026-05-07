"use client";

import { useRouter } from "next/navigation";
import { useDriverStore } from "@/stores/driver-store";
import { motion } from "framer-motion";
import { ArrowLeft, TrendingUp, Calendar, Clock, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";

const DAILY_DATA = [
  { day: "Mon", earnings: 1450, trips: 7 },
  { day: "Tue", earnings: 1820, trips: 9 },
  { day: "Wed", earnings: 980, trips: 5 },
  { day: "Thu", earnings: 2100, trips: 11 },
  { day: "Fri", earnings: 2450, trips: 12 },
  { day: "Sat", earnings: 1800, trips: 8 },
  { day: "Sun", earnings: 1847, trips: 8 },
];

const RECENT_TRIPS = [
  { id: "1", time: "3:45 PM", from: "Hazratganj", to: "Gomti Nagar", fare: 187, earned: 150 },
  { id: "2", time: "2:10 PM", from: "Aliganj", to: "Charbagh", fare: 95, earned: 76 },
  { id: "3", time: "12:30 PM", from: "Indira Nagar", to: "Phoenix Mall", fare: 120, earned: 96 },
  { id: "4", time: "11:00 AM", from: "Aminabad", to: "SGPGI", fare: 155, earned: 124 },
  { id: "5", time: "9:20 AM", from: "Charbagh", to: "Amausi Airport", fare: 280, earned: 224 },
];

export default function EarningsPage() {
  const router = useRouter();
  const { todayEarnings, weekEarnings, tripsToday } = useDriverStore();

  const maxEarning = Math.max(...DAILY_DATA.map((d) => d.earnings));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b safe-top">
        <div className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-black tracking-tight">Earnings</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="bg-gradient-to-br from-primary/20 to-primary/5 border-primary/30">
              <CardContent className="p-4 text-center">
                <p className="text-xs text-muted-foreground">Today</p>
                <p className="text-2xl font-bold">{formatINR(todayEarnings)}</p>
                <p className="text-xs text-muted-foreground">{tripsToday} trips</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-xs text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{formatINR(weekEarnings)}</p>
                <p className="text-xs text-muted-foreground">60 trips</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Weekly chart (simple bar) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Weekly Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 h-32">
              {DAILY_DATA.map((d, i) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-muted-foreground">{formatINR(d.earnings)}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.earnings / maxEarning) * 100}%` }}
                    transition={{ delay: i * 0.08, duration: 0.4 }}
                    className={`w-full rounded-t-md ${
                      i === DAILY_DATA.length - 1 ? "bg-primary" : "bg-primary/40"
                    }`}
                  />
                  <span className="text-[10px] text-muted-foreground">{d.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Payout info */}
        <Card className="bg-muted/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Pending Payout</p>
              <p className="text-xs text-muted-foreground">Next payout: Monday</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold">{formatINR(weekEarnings)}</p>
              <Badge variant="outline" className="text-[10px]">Bank Transfer</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Recent trips */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Today&apos;s Trips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-0">
            {RECENT_TRIPS.map((trip, i) => (
              <div key={trip.id}>
                <div className="flex items-center gap-3 py-2.5">
                  <div className="text-xs text-muted-foreground w-14">{trip.time}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{trip.from} → {trip.to}</p>
                    <p className="text-xs text-muted-foreground">Fare: {formatINR(trip.fare)}</p>
                  </div>
                  <span className="text-sm font-semibold text-success">+{formatINR(trip.earned)}</span>
                </div>
                {i < RECENT_TRIPS.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Incentives */}
        <Card className="border-primary/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">Active Incentives</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Complete 15 rides today</span>
                <Badge variant="success">+₹200 bonus</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Peak hours (5-9 PM)</span>
                <Badge variant="surge">1.5x surge</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Refer a driver</span>
                <Badge variant="default">₹500 each</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Zap(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
    </svg>
  );
}
