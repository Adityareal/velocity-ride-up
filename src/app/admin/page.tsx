"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Users, Car, MapPin, TrendingUp, IndianRupee,
  Activity, Shield, LogOut, ChevronRight, ArrowLeft, CheckCircle,
  Clock, XCircle, Eye, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { formatINR, getInitials } from "@/lib/utils";

const STATS = {
  totalRiders: 12450,
  totalDrivers: 3280,
  activeRides: 184,
  completedToday: 2847,
  revenueToday: 487500,
  revenueThisWeek: 3245000,
  avgRating: 4.6,
  cancellationRate: 8.2,
};

const TOP_CITIES = [
  { city: "Lucknow", rides: 1240, revenue: 198400 },
  { city: "Noida", rides: 680, revenue: 115600 },
  { city: "Kanpur", rides: 420, revenue: 58800 },
  { city: "Varanasi", rides: 310, revenue: 43400 },
  { city: "Agra", rides: 290, revenue: 37700 },
  { city: "Prayagraj", rides: 180, revenue: 21600 },
];

const RECENT_USERS = [
  { id: "1", name: "Priya Sharma", role: "rider", email: "priya@email.com", joined: "2 hours ago", status: "active" },
  { id: "2", name: "Amit Kumar", role: "driver", email: "amit@email.com", joined: "5 hours ago", status: "pending_verification" },
  { id: "3", name: "Ravi Singh", role: "rider", email: "ravi@email.com", joined: "1 day ago", status: "active" },
  { id: "4", name: "Deepak Verma", role: "driver", email: "deepak@email.com", joined: "1 day ago", status: "verified" },
  { id: "5", name: "Sunita Yadav", role: "rider", email: "sunita@email.com", joined: "2 days ago", status: "active" },
];

const DRIVER_VERIFICATIONS = [
  { id: "1", name: "Mohammad Irfan", docs: 5, verified: 3, status: "pending" },
  { id: "2", name: "Rajesh Tiwari", docs: 5, verified: 5, status: "verified" },
  { id: "3", name: "Suresh Pandey", docs: 5, verified: 4, status: "pending" },
  { id: "4", name: "Ajay Chauhan", docs: 5, verified: 1, status: "pending" },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [tab, setTab] = useState("overview");

  const maxCityRides = Math.max(...TOP_CITIES.map((c) => c.rides));

  return (
    <div className="min-h-screen bg-background relative">
      <div className="absolute inset-0 grid-bg" />
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b safe-top relative">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-lg font-black tracking-tight">Operations</h1>
              <p className="text-xs text-muted-foreground font-mono">UP state — live</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => { logout(); router.push("/"); }}>
            <LogOut className="h-4 w-4 mr-1" /> Logout
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 pt-3">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full">
            <TabsTrigger value="overview" className="flex-1">Overview</TabsTrigger>
            <TabsTrigger value="users" className="flex-1">Users</TabsTrigger>
            <TabsTrigger value="drivers" className="flex-1">Drivers</TabsTrigger>
            <TabsTrigger value="cities" className="flex-1">Cities</TabsTrigger>
          </TabsList>

          {/* OVERVIEW */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Active Rides", value: STATS.activeRides, icon: Activity, color: "text-primary" },
                { label: "Completed Today", value: STATS.completedToday.toLocaleString(), icon: CheckCircle, color: "text-success" },
                { label: "Revenue Today", value: formatINR(STATS.revenueToday), icon: IndianRupee, color: "text-primary" },
                { label: "Revenue This Week", value: formatINR(STATS.revenueThisWeek), icon: TrendingUp, color: "text-success" },
                { label: "Total Riders", value: STATS.totalRiders.toLocaleString(), icon: Users, color: "text-blue-400" },
                { label: "Total Drivers", value: STATS.totalDrivers.toLocaleString(), icon: Car, color: "text-orange-400" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        <span className="text-xs text-muted-foreground">{stat.label}</span>
                      </div>
                      <p className="text-xl font-bold">{stat.value}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Top cities mini */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Top Cities Today</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {TOP_CITIES.slice(0, 4).map((city) => (
                  <div key={city.city} className="flex items-center gap-3">
                    <span className="text-sm w-20">{city.city}</span>
                    <div className="flex-1">
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(city.rides / maxCityRides) * 100}%` }}
                          className="h-full bg-primary rounded-full"
                        />
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground w-16 text-right">{city.rides} rides</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Avg Rating</p>
                  <p className="text-2xl font-bold">⭐ {STATS.avgRating}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Cancellation</p>
                  <p className="text-2xl font-bold">{STATS.cancellationRate}%</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* USERS */}
          <TabsContent value="users" className="space-y-3 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent Users</CardTitle>
                <CardDescription className="text-xs">Latest registrations</CardDescription>
              </CardHeader>
              <CardContent>
                {RECENT_USERS.map((u, i) => (
                  <div key={u.id}>
                    <div className="flex items-center gap-3 py-2.5">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="text-xs bg-muted">{getInitials(u.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email} · {u.joined}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={u.role === "driver" ? "default" : "secondary"} className="text-[10px]">
                          {u.role}
                        </Badge>
                        {u.status === "active" && <CheckCircle className="h-4 w-4 text-success" />}
                        {u.status === "pending_verification" && <Clock className="h-4 w-4 text-warning" />}
                        {u.status === "verified" && <Shield className="h-4 w-4 text-primary" />}
                      </div>
                    </div>
                    {i < RECENT_USERS.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* DRIVERS */}
          <TabsContent value="drivers" className="space-y-3 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Driver Verifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {DRIVER_VERIFICATIONS.map((driver) => (
                  <div key={driver.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-xs">{getInitials(driver.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{driver.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={(driver.verified / driver.docs) * 100} className="h-1.5 flex-1" />
                        <span className="text-xs text-muted-foreground">{driver.verified}/{driver.docs}</span>
                      </div>
                    </div>
                    <Badge variant={driver.status === "verified" ? "success" : "warning"} className="text-[10px]">
                      {driver.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* CITIES */}
          <TabsContent value="cities" className="space-y-3 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">City-wise Analytics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {TOP_CITIES.map((city, i) => (
                  <motion.div
                    key={city.city}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted"
                  >
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{city.city}</p>
                      <p className="text-xs text-muted-foreground">{city.rides} rides today</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatINR(city.revenue)}</p>
                      <p className="text-xs text-muted-foreground">revenue</p>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <div className="h-20" /> {/* Bottom padding */}
    </div>
  );
}
