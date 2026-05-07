"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useDriverStore } from "@/stores/driver-store";
import { useRideStore } from "@/stores/ride-store";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Power, MapPin, Star, Clock, Navigation, Phone, MessageCircle,
  ChevronRight, TrendingUp, Wallet, Menu, User, FileText,
  LogOut, Zap, X, Check, AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { formatINR, getInitials } from "@/lib/utils";
import { VEHICLE_TYPES, POPULAR_LOCATIONS, SIM_DRIVER_UPDATE_INTERVAL } from "@/lib/constants";
import { isPointInUP } from "@/lib/geo";

const MapboxMap = dynamic(() => import("@/components/map/mapbox-map"), { ssr: false });

type DriverPanel = "idle" | "incoming" | "navigating" | "at_pickup" | "in_ride";

export default function DriverDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const {
    isOnline, setOnline, todayEarnings, weekEarnings, tripsToday,
    incomingRide, activeRide, acceptRide, declineRide,
    arrivedAtPickup, startRide, endRide,
  } = useDriverStore();
  const { drivers, initDrivers, tickDrivers } = useRideStore();
  const { toast } = useToast();

  const [panel, setPanel] = useState<DriverPanel>("idle");
  const [menuOpen, setMenuOpen] = useState(false);
  const tickRef = useRef<NodeJS.Timeout | undefined>(undefined);

  useEffect(() => {
    initDrivers();
    tickRef.current = setInterval(tickDrivers, SIM_DRIVER_UPDATE_INTERVAL);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simulate incoming ride requests when online
  useEffect(() => {
    if (!isOnline) return;
    const timer = setTimeout(() => {
      if (!activeRide && !incomingRide) {
        // Generate a fake incoming ride
        const pickup = POPULAR_LOCATIONS[Math.floor(Math.random() * 5)];
        const dropoff = POPULAR_LOCATIONS[5 + Math.floor(Math.random() * 5)];
        const fakeRide = {
          id: `ride-${Date.now()}`,
          riderId: "rider-sim",
          status: "searching" as const,
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          pickupAddress: pickup.name,
          dropoffLat: dropoff.lat,
          dropoffLng: dropoff.lng,
          dropoffAddress: dropoff.name,
          vehicleType: "mini",
          rideType: "instant" as const,
          estimatedFare: Math.round(80 + Math.random() * 200),
          fareBreakdown: {
            baseFare: 40, distanceCharge: 80, timeCharge: 20,
            surgeCharge: 0, waitingCharge: 0, bookingFee: 10,
            discount: 0, subtotal: 150, gst: 8, total: 158,
          },
          surgeMultiplier: 1,
          distanceKm: 5 + Math.random() * 10,
          pickupPin: String(Math.floor(1000 + Math.random() * 9000)),
          requestedAt: new Date().toISOString(),
          paymentMethod: "wallet" as const,
          paymentStatus: "pending" as const,
        };
        useDriverStore.getState().receiveRideRequest(fakeRide);
        setPanel("incoming");
      }
    }, 5000 + Math.random() * 10000);
    return () => clearTimeout(timer);
  }, [isOnline, activeRide, incomingRide]);

  // Sync active ride to panel
  useEffect(() => {
    if (activeRide) {
      if (activeRide.status === "driver_arriving") setPanel("navigating");
      else if (activeRide.status === "arrived") setPanel("at_pickup");
      else if (activeRide.status === "in_progress") setPanel("in_ride");
    } else if (!incomingRide) {
      setPanel("idle");
    }
  }, [activeRide, incomingRide]);

  const handleToggleOnline = () => {
    if (!isOnline) {
      // Simulate being in Lucknow
      useDriverStore.getState().updateLocation(26.8467, 80.9462);
      const success = setOnline(true);
      if (!success) {
        toast({ title: "Outside Uttar Pradesh", description: "You can only go online within UP", variant: "destructive" });
        return;
      }
      toast({ title: "You're online!", description: "Waiting for ride requests...", variant: "success" });
    } else {
      setOnline(false);
      toast({ title: "You're offline", description: "You won't receive ride requests" });
    }
  };

  const handleAccept = () => {
    acceptRide();
    toast({ title: "Ride accepted!", variant: "success" });
  };

  const handleDecline = () => {
    declineRide();
    setPanel("idle");
  };

  const handleArrivedPickup = () => {
    arrivedAtPickup();
  };

  const handleStartRide = () => {
    startRide();
  };

  const handleEndRide = () => {
    endRide();
    toast({
      title: "Ride completed!",
      description: `Earned ${formatINR(activeRide?.estimatedFare ? Math.round(activeRide.estimatedFare * 0.8) : 0)}`,
      variant: "success",
    });
    setPanel("idle");
  };

  return (
    <div className="h-screen w-screen relative overflow-hidden bg-background">
      {/* Map */}
      <div className="absolute inset-0">
        <MapboxMap
          drivers={drivers}
          pickup={activeRide ? { lat: activeRide.pickupLat, lng: activeRide.pickupLng } : null}
          dropoff={activeRide ? { lat: activeRide.dropoffLat, lng: activeRide.dropoffLng } : null}
          routeCoords={
            activeRide
              ? [[activeRide.pickupLng, activeRide.pickupLat], [activeRide.dropoffLng, activeRide.dropoffLat]]
              : undefined
          }
        />
      </div>

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 safe-top">
        <div className="flex items-center justify-between p-3">
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full shadow-lg bg-card/90 backdrop-blur-sm"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Badge variant={isOnline ? "success" : "secondary"} className="shadow-lg px-3 py-1">
            {isOnline ? "Online" : "Offline"}
          </Badge>
        </div>
      </div>

      {/* Bottom Panels */}
      <AnimatePresence mode="wait">
        {/* IDLE — Earnings summary + Online toggle */}
        {panel === "idle" && (
          <motion.div
            key="idle"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t p-4 space-y-4">
              {/* Earnings row */}
              <div className="grid grid-cols-3 gap-3">
                <Card className="bg-muted border-0">
                  <CardContent className="p-3 text-center">
                    <p className="text-xs text-muted-foreground">Today</p>
                    <p className="text-lg font-bold">{formatINR(todayEarnings)}</p>
                    <p className="text-xs text-muted-foreground">{tripsToday} trips</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted border-0">
                  <CardContent className="p-3 text-center">
                    <p className="text-xs text-muted-foreground">This Week</p>
                    <p className="text-lg font-bold">{formatINR(weekEarnings)}</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted border-0">
                  <CardContent className="p-3 text-center">
                    <p className="text-xs text-muted-foreground">Rating</p>
                    <div className="flex items-center justify-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                      <span className="text-lg font-bold">4.8</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Go Online/Offline */}
              <Button
                size="xl"
                className={`w-full ${!isOnline ? "glow-primary" : ""}`}
                variant={isOnline ? "destructive" : "default"}
                onClick={handleToggleOnline}
              >
                <Power className="h-5 w-5 mr-2" />
                {isOnline ? "Go Offline" : "Go Online"}
              </Button>

              {isOnline && (
                <p className="text-center text-xs text-muted-foreground animate-pulse font-mono tracking-wider uppercase">
                  Listening for requests
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* INCOMING — New ride request */}
        {panel === "incoming" && incomingRide && (
          <motion.div
            key="incoming"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="default" className="animate-pulse font-black">Incoming</Badge>
                <span className="text-xl font-bold text-primary">
                  {formatINR(Math.round(incomingRide.estimatedFare * 0.8))}
                </span>
              </div>

              <div className="space-y-2 py-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-sm">{incomingRide.pickupAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-red-500 rotate-45" />
                  <span className="text-sm">{incomingRide.dropoffAddress}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                <span>{incomingRide.distanceKm?.toFixed(1)} km</span>
                <span>·</span>
                <Clock className="h-3.5 w-3.5" />
                <span>~{Math.round((incomingRide.distanceKm ?? 5) * 2.5)} min</span>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="lg" className="flex-1" onClick={handleDecline}>
                  <X className="h-5 w-5 mr-1" /> Decline
                </Button>
                <Button size="lg" className="flex-[2]" onClick={handleAccept}>
                  <Check className="h-5 w-5 mr-1" /> Accept
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* NAVIGATING / AT_PICKUP / IN_RIDE */}
        {(panel === "navigating" || panel === "at_pickup" || panel === "in_ride") && activeRide && (
          <motion.div
            key="active"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t p-4 space-y-3">
              <Badge variant={panel === "in_ride" ? "success" : "default"}>
                {panel === "navigating" && "Navigating to pickup"}
                {panel === "at_pickup" && "At pickup — verify PIN"}
                {panel === "in_ride" && "Ride in progress"}
              </Badge>

              {/* Route info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-sm flex-1 truncate">{activeRide.pickupAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-red-500 rotate-45" />
                  <span className="text-sm flex-1 truncate">{activeRide.dropoffAddress}</span>
                </div>
              </div>

              {panel === "at_pickup" && (
                <div className="p-3 rounded-lg bg-primary/10 text-center">
                  <p className="text-sm text-muted-foreground">Rider&apos;s pickup PIN</p>
                  <p className="text-3xl font-bold tracking-widest text-primary">{activeRide.pickupPin}</p>
                </div>
              )}

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Fare</span>
                <span className="font-bold">{formatINR(activeRide.estimatedFare)}</span>
              </div>

              {/* Action buttons */}
              {panel === "navigating" && (
                <Button size="lg" className="w-full" onClick={handleArrivedPickup}>
                  <Navigation className="h-5 w-5 mr-2" /> Arrived at Pickup
                </Button>
              )}
              {panel === "at_pickup" && (
                <Button size="lg" className="w-full" onClick={handleStartRide}>
                  <Zap className="h-5 w-5 mr-2" /> Start Ride
                </Button>
              )}
              {panel === "in_ride" && (
                <Button size="lg" className="w-full" variant="success" onClick={handleEndRide}>
                  <Check className="h-5 w-5 mr-2" /> Complete Ride
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side Menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {user ? getInitials(user.fullName) : "D"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{user?.fullName ?? "Driver"}</p>
                <p className="text-xs text-muted-foreground">Driver Account</p>
              </div>
            </SheetTitle>
            <SheetDescription className="sr-only">Driver navigation</SheetDescription>
          </SheetHeader>
          <nav className="mt-6 space-y-1">
            {[
              { icon: TrendingUp, label: "Earnings", href: "/driver/earnings" },
              { icon: FileText, label: "Documents", href: "/driver/documents" },
              { icon: User, label: "Profile", href: "/driver/profile" },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => { setMenuOpen(false); router.push(item.href); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm"
              >
                <item.icon className="h-5 w-5 text-muted-foreground" />
                {item.label}
                <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
              </button>
            ))}
            <Separator className="my-3" />
            <button
              onClick={() => { logout(); router.push("/"); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-destructive/10 text-destructive text-sm"
            >
              <LogOut className="h-5 w-5" />
              Log Out
            </button>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
