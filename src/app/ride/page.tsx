"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useRideStore } from "@/stores/ride-store";
import { useWalletStore } from "@/stores/wallet-store";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Navigation, Clock, Star, MessageCircle,
  Phone, Shield, X, ChevronUp, ChevronDown, AlertTriangle,
  Wallet, Banknote, CreditCard, Send, Menu, User, History,
  Settings, LogOut, Zap, Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { VEHICLE_TYPES, POPULAR_LOCATIONS, SIM_DRIVER_UPDATE_INTERVAL } from "@/lib/constants";
import { formatINR, formatDuration, getInitials } from "@/lib/utils";
import { isPointInUP } from "@/lib/geo";
import type { FareEstimate, PaymentMethod, ChatMessage } from "@/types";
import type { RideStatus } from "@/lib/constants";

const MapboxMap = dynamic(() => import("@/components/map/mapbox-map"), { ssr: false });

type UIPanel = "idle" | "search" | "vehicles" | "searching" | "matched" | "arriving" | "arrived" | "in_progress" | "completed" | "chat";

export default function RidePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const {
    pickup, pickupAddress, dropoff, dropoffAddress,
    fareEstimates, selectedVehicle, currentRide, rideStatus, assignedDriver,
    drivers, chatMessages,
    setPickup, setDropoff, clearLocations, calculateEstimates,
    selectVehicle, requestRide, cancelRide, updateRideStatus,
    initDrivers, tickDrivers, sendMessage, rateRide, reset,
  } = useRideStore();
  const { balance, deductFare } = useWalletStore();
  const { toast } = useToast();

  const [panel, setPanel] = useState<UIPanel>("idle");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMode, setSearchMode] = useState<"pickup" | "dropoff">("dropoff");
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");
  const [rating, setRating] = useState(5);
  const [tipAmount, setTipAmount] = useState(0);
  const driverTickRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Init simulated drivers
  useEffect(() => {
    initDrivers();
    driverTickRef.current = setInterval(tickDrivers, SIM_DRIVER_UPDATE_INTERVAL);
    return () => { if (driverTickRef.current) clearInterval(driverTickRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Set default pickup to Lucknow center
  useEffect(() => {
    if (!pickup) {
      setPickup({ lat: 26.8467, lng: 80.9462 }, "Current Location, Lucknow");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync ride status to panel
  useEffect(() => {
    if (!rideStatus) return;
    const statusPanelMap: Partial<Record<RideStatus, UIPanel>> = {
      searching: "searching",
      matched: "matched",
      driver_arriving: "arriving",
      arrived: "arrived",
      in_progress: "in_progress",
      completed: "completed",
    };
    const p = statusPanelMap[rideStatus];
    if (p) setPanel(p);
  }, [rideStatus]);

  const filteredLocations = POPULAR_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.city.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 8);

  const handleLocationSelect = (name: string, lat: number, lng: number) => {
    if (!isPointInUP(lat, lng)) {
      toast({ title: "Outside Uttar Pradesh", description: "VelocityRide only operates in UP", variant: "destructive" });
      return;
    }
    if (searchMode === "pickup") {
      setPickup({ lat, lng }, name);
    } else {
      setDropoff({ lat, lng }, name);
    }
    setPanel("idle");
    setSearchQuery("");
  };

  const handleConfirmDropoff = () => {
    if (!pickup || !dropoff) return;
    calculateEstimates();
    setPanel("vehicles");
  };

  const handleBookRide = async () => {
    if (!selectedVehicle) return;
    await requestRide();
  };

  const handleStartTrip = () => {
    updateRideStatus("in_progress");
  };

  const handleEndTrip = () => {
    updateRideStatus("completed");
    if (currentRide) {
      deductFare(currentRide.estimatedFare, currentRide.id);
    }
  };

  const handleRateAndFinish = () => {
    rateRide(rating, undefined, tipAmount);
    reset();
    setPanel("idle");
    toast({ title: "Ride completed!", description: "Thanks for riding with VelocityRide UP", variant: "success" });
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    sendMessage(chatInput.trim());
    setChatInput("");
  };

  // Route coordinates (simulated straight line)
  const routeCoords =
    pickup && dropoff
      ? [
          [pickup.lng, pickup.lat] as [number, number],
          [dropoff.lng, dropoff.lat] as [number, number],
        ]
      : undefined;

  const selectedEstimate = fareEstimates.find((e) => e.vehicleType === selectedVehicle);

  return (
    <div className="h-screen w-screen relative overflow-hidden bg-background">
      {/* Map */}
      <div className="absolute inset-0">
        <MapboxMap
          drivers={drivers}
          pickup={pickup}
          dropoff={dropoff}
          routeCoords={routeCoords}
          assignedDriver={assignedDriver}
          onMapClick={(lat, lng) => {
            if (panel === "search" || panel === "idle") {
              if (!isPointInUP(lat, lng)) {
                toast({ title: "Outside UP", description: "Tap inside Uttar Pradesh", variant: "destructive" });
                return;
              }
              if (searchMode === "dropoff" && !dropoff) {
                setDropoff({ lat, lng }, `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
                handleConfirmDropoff();
              }
            }
          }}
        />
      </div>

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 safe-top">
        <div className="flex items-center gap-2 p-3">
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full shadow-lg bg-card/90 backdrop-blur-sm"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          {rideStatus && assignedDriver && (
            <Badge variant="success" className="ml-auto shadow-lg">
              PIN: {currentRide?.pickupPin}
            </Badge>
          )}
        </div>
      </div>

      {/* Bottom Panel */}
      <AnimatePresence mode="wait">
        {/* IDLE — Where to? */}
        {panel === "idle" && (
          <motion.div
            key="idle"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t p-4 pb-6 space-y-3">
              {/* Search bar */}
              <button
                onClick={() => { setSearchMode("dropoff"); setPanel("search"); }}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
              >
                <Search className="h-5 w-5 text-muted-foreground" />
                <span className="text-muted-foreground text-left flex-1">Where to?</span>
                <Badge variant="outline" className="text-xs">UP</Badge>
              </button>

              {/* Quick locations */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {POPULAR_LOCATIONS.slice(0, 5).map((loc) => (
                  <button
                    key={loc.name}
                    onClick={() => {
                      handleLocationSelect(loc.name, loc.lat, loc.lng);
                      if (pickup) {
                        setDropoff({ lat: loc.lat, lng: loc.lng }, loc.name);
                        setTimeout(() => {
                          calculateEstimates();
                          setPanel("vehicles");
                        }, 100);
                      }
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted hover:bg-muted/80 whitespace-nowrap text-sm transition-colors shrink-0"
                  >
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    {loc.name}
                  </button>
                ))}
              </div>

              {/* Bottom row */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Navigation className="h-3 w-3" />
                  {pickupAddress || "Lucknow, UP"}
                </div>
                <Button variant="ghost" size="sm" onClick={() => router.push("/ride/history")}>
                  <History className="h-4 w-4 mr-1" />
                  History
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* SEARCH — Location search */}
        {panel === "search" && (
          <motion.div
            key="search"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute inset-0 z-30 bg-background"
          >
            <div className="h-full flex flex-col safe-top">
              {/* Header */}
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setPanel("idle")}>
                    <X className="h-5 w-5" />
                  </Button>
                  <h2 className="font-semibold">Set {searchMode === "pickup" ? "pickup" : "drop-off"}</h2>
                </div>

                {/* Pickup / Dropoff inputs */}
                <div className="space-y-2">
                  <div
                    className={`flex items-center gap-3 p-3 rounded-lg border ${searchMode === "pickup" ? "border-primary bg-primary/5" : "border-border"}`}
                    onClick={() => setSearchMode("pickup")}
                  >
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-sm flex-1 truncate">{pickupAddress || "Current location"}</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 p-3 rounded-lg border ${searchMode === "dropoff" ? "border-primary bg-primary/5" : "border-border"}`}
                    onClick={() => setSearchMode("dropoff")}
                  >
                    <div className="w-3 h-3 rounded-sm bg-red-500 rotate-45" />
                    <Input
                      placeholder="Search destination in UP..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="border-0 p-0 h-auto focus-visible:ring-0 bg-transparent"
                      autoFocus
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Results */}
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-1">
                  {filteredLocations.map((loc) => (
                    <button
                      key={loc.name}
                      onClick={() => {
                        handleLocationSelect(loc.name, loc.lat, loc.lng);
                        if (pickup && searchMode === "dropoff") {
                          setTimeout(() => {
                            calculateEstimates();
                            setPanel("vehicles");
                          }, 100);
                        }
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                    >
                      <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{loc.name}</p>
                        <p className="text-xs text-muted-foreground">{loc.city}, Uttar Pradesh</p>
                      </div>
                    </button>
                  ))}
                  {filteredLocations.length === 0 && searchQuery && (
                    <p className="text-center text-sm text-muted-foreground py-8">No locations found in UP</p>
                  )}
                </div>
              </ScrollArea>
            </div>
          </motion.div>
        )}

        {/* VEHICLES — Select vehicle type */}
        {panel === "vehicles" && (
          <motion.div
            key="vehicles"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t max-h-[70vh] flex flex-col">
              {/* Header */}
              <div className="p-4 pb-2">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-black text-lg tracking-tight">Choose ride</h3>
                  <Button variant="ghost" size="sm" onClick={() => { clearLocations(); setPanel("idle"); }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="truncate flex-1">{pickupAddress}</span>
                  <span>→</span>
                  <div className="w-2 h-2 rounded-sm bg-red-500 rotate-45" />
                  <span className="truncate flex-1">{dropoffAddress}</span>
                </div>

                {fareEstimates.some((e) => e.surgeMultiplier > 1) && (
                  <div className="mt-2 flex items-center gap-2 p-2 rounded-lg bg-surge/10 text-surge text-xs">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Surge pricing active — Higher fares due to demand</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Vehicle list */}
              <ScrollArea className="flex-1 max-h-[40vh]">
                <div className="p-2">
                  {fareEstimates.map((est) => {
                    const vt = VEHICLE_TYPES.find((v) => v.id === est.vehicleType);
                    if (!vt) return null;
                    const isSelected = selectedVehicle === est.vehicleType;
                    return (
                      <button
                        key={est.vehicleType}
                        onClick={() => selectVehicle(est.vehicleType)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                          isSelected ? "bg-primary/10 border border-primary" : "hover:bg-muted"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                          <span className="text-xs font-black text-primary">{vt.icon}</span>
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{vt.name}</span>
                            {est.surgeMultiplier > 1 && (
                              <Badge variant="surge" className="text-[10px] px-1.5 py-0">
                                {est.surgeMultiplier}x
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{vt.description} · {vt.capacity} seats</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-sm">{formatINR(est.estimatedFare)}</p>
                          <p className="text-xs text-muted-foreground">{est.etaMinutes} min</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>

              <Separator />

              {/* Payment + Book */}
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => {
                      const next: PaymentMethod = paymentMethod === "wallet" ? "cash" : paymentMethod === "cash" ? "upi" : "wallet";
                      setPaymentMethod(next);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-sm"
                  >
                    {paymentMethod === "wallet" && <><Wallet className="h-4 w-4 text-primary" /> Wallet ({formatINR(balance)})</>}
                    {paymentMethod === "cash" && <><Banknote className="h-4 w-4 text-success" /> Cash</>}
                    {paymentMethod === "upi" && <><CreditCard className="h-4 w-4 text-blue-400" /> UPI</>}
                  </button>
                  {selectedEstimate && (
                    <span className="text-lg font-bold">{formatINR(selectedEstimate.estimatedFare)}</span>
                  )}
                </div>

                <Button
                  size="xl"
                  className="w-full glow-primary"
                  disabled={!selectedVehicle}
                  onClick={handleBookRide}
                >
                  Book {selectedVehicle ? VEHICLE_TYPES.find((v) => v.id === selectedVehicle)?.name : "Ride"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* SEARCHING — Finding driver */}
        {panel === "searching" && (
          <motion.div
            key="searching"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t p-6 text-center space-y-4">
              <div className="relative mx-auto w-20 h-20">
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring" />
                <div className="absolute inset-2 rounded-full bg-primary/30 animate-pulse-ring" style={{ animationDelay: "0.5s" }} />
                <div className="absolute inset-4 rounded-full bg-primary flex items-center justify-center">
                  <Search className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
              <h3 className="font-black text-lg tracking-tight">Matching...</h3>
              <p className="text-sm text-muted-foreground">Connecting with nearby drivers</p>
              <Button variant="outline" onClick={cancelRide}>Cancel</Button>
            </div>
          </motion.div>
        )}

        {/* MATCHED / ARRIVING / ARRIVED / IN_PROGRESS */}
        {(panel === "matched" || panel === "arriving" || panel === "arrived" || panel === "in_progress") && assignedDriver && (
          <motion.div
            key="active-ride"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t p-4 space-y-3">
              {/* Status */}
              <div className="flex items-center gap-2">
                <Badge variant={panel === "in_progress" ? "success" : "default"}>
                  {panel === "matched" && "Driver matched!"}
                  {panel === "arriving" && "Driver is on the way"}
                  {panel === "arrived" && "Driver has arrived"}
                  {panel === "in_progress" && "Ride in progress"}
                </Badge>
                {currentRide && (
                  <Badge variant="outline" className="ml-auto">
                    PIN: {currentRide.pickupPin}
                  </Badge>
                )}
              </div>

              {/* Driver info */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getInitials(assignedDriver.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium">{assignedDriver.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {assignedDriver.vehicleColor} {assignedDriver.vehicleModel} · {assignedDriver.vehiclePlate}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                    <span className="text-xs">{assignedDriver.rating}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="icon" className="rounded-full" onClick={() => setChatOpen(true)}>
                    <MessageCircle className="h-4 w-4" />
                  </Button>
                  <Button variant="secondary" size="icon" className="rounded-full">
                    <Phone className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                {panel === "arrived" && (
                  <Button size="lg" className="flex-1" onClick={handleStartTrip}>
                    Start Ride
                  </Button>
                )}
                {panel === "in_progress" && (
                  <Button size="lg" className="flex-1" onClick={handleEndTrip}>
                    End Ride
                  </Button>
                )}
                <Button variant="outline" size="lg" onClick={() => {
                  toast({ title: "Trip shared!", description: "Live location shared with emergency contacts", variant: "success" });
                }}>
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="lg" onClick={() => {
                  toast({ title: "SOS Alert Sent!", description: "Emergency contacts & authorities notified", variant: "destructive" });
                }}>
                  <Shield className="h-4 w-4" />
                </Button>
              </div>

              {panel !== "in_progress" && panel !== "arrived" && (
                <Button variant="ghost" size="sm" className="w-full text-destructive" onClick={cancelRide}>
                  Cancel Ride
                </Button>
              )}
            </div>
          </motion.div>
        )}

        {/* COMPLETED — Rating */}
        {panel === "completed" && (
          <motion.div
            key="completed"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 z-20 safe-bottom"
          >
            <div className="bg-card rounded-t-3xl shadow-2xl border-t p-6 space-y-4 text-center">
              <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <Zap className="h-8 w-8 text-success" />
              </div>
              <h3 className="text-xl font-black tracking-tight">Ride complete</h3>

              {currentRide && (
                <div className="text-2xl font-bold">{formatINR(currentRide.estimatedFare)}</div>
              )}

              {/* Rating */}
              <div className="flex justify-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRating(star)}>
                    <Star className={`h-8 w-8 ${star <= rating ? "fill-yellow-500 text-yellow-500" : "text-muted"}`} />
                  </button>
                ))}
              </div>

              {/* Tip */}
              <div className="flex justify-center gap-2">
                {[0, 10, 20, 50].map((tip) => (
                  <button
                    key={tip}
                    onClick={() => setTipAmount(tip)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      tipAmount === tip ? "bg-primary text-primary-foreground" : "bg-muted"
                    }`}
                  >
                    {tip === 0 ? "No tip" : `₹${tip}`}
                  </button>
                ))}
              </div>

              <Button size="xl" className="w-full" onClick={handleRateAndFinish}>
                Done
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Sheet */}
      <Sheet open={chatOpen} onOpenChange={setChatOpen}>
        <SheetContent side="bottom" className="h-[70vh] flex flex-col">
          <SheetHeader>
            <SheetTitle>Chat with {assignedDriver?.name ?? "Driver"}</SheetTitle>
            <SheetDescription>Send a message to your driver</SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 my-2">
            <div className="space-y-2 p-2">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.senderRole === "rider" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${
                      msg.senderRole === "rider"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted rounded-bl-md"
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="flex gap-2">
            <Input
              placeholder="Type a message..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
            />
            <Button size="icon" onClick={handleSendChat}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Side Menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {user ? getInitials(user.fullName) : "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{user?.fullName ?? "User"}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </SheetTitle>
            <SheetDescription className="sr-only">Navigation menu</SheetDescription>
          </SheetHeader>
          <nav className="mt-6 space-y-1">
            {[
              { icon: User, label: "Profile", href: "/ride/profile" },
              { icon: History, label: "Trip History", href: "/ride/history" },
              { icon: Wallet, label: "Wallet", href: "/ride/wallet" },
              { icon: Settings, label: "Settings", href: "/ride/settings" },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => { setMenuOpen(false); router.push(item.href); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm"
              >
                <item.icon className="h-5 w-5 text-muted-foreground" />
                {item.label}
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
