import { create } from "zustand";
import type { DriverProfile, DriverDocument, Ride, LatLng } from "@/types";
import { isPointInUP, getH3Index } from "@/lib/geo";

interface DriverState {
  isOnline: boolean;
  currentLocation: LatLng | null;
  h3Index: string | null;
  profile: DriverProfile | null;
  incomingRide: Ride | null;
  activeRide: Ride | null;
  rideHistory: Ride[];
  todayEarnings: number;
  weekEarnings: number;
  tripsToday: number;

  setOnline: (online: boolean) => boolean; // returns false if outside UP
  updateLocation: (lat: number, lng: number) => void;
  setProfile: (profile: DriverProfile) => void;
  receiveRideRequest: (ride: Ride) => void;
  acceptRide: () => void;
  declineRide: () => void;
  arrivedAtPickup: () => void;
  startRide: () => void;
  endRide: () => void;
  addDocument: (doc: DriverDocument) => void;
}

export const useDriverStore = create<DriverState>()((set, get) => ({
  isOnline: false,
  currentLocation: null,
  h3Index: null,
  profile: null,
  incomingRide: null,
  activeRide: null,
  rideHistory: [],
  todayEarnings: 1847,
  weekEarnings: 12450,
  tripsToday: 8,

  setOnline: (online) => {
    const loc = get().currentLocation;
    if (online && loc && !isPointInUP(loc.lat, loc.lng)) {
      return false; // Block going online outside UP
    }
    set({ isOnline: online });
    return true;
  },

  updateLocation: (lat, lng) => {
    const h3Index = getH3Index(lat, lng);
    set({ currentLocation: { lat, lng }, h3Index });
  },

  setProfile: (profile) => set({ profile }),

  receiveRideRequest: (ride) => set({ incomingRide: ride }),

  acceptRide: () => {
    const { incomingRide } = get();
    if (!incomingRide) return;
    set({ activeRide: { ...incomingRide, status: "driver_arriving" }, incomingRide: null });
  },

  declineRide: () => set({ incomingRide: null }),

  arrivedAtPickup: () => {
    const { activeRide } = get();
    if (!activeRide) return;
    set({ activeRide: { ...activeRide, status: "arrived" } });
  },

  startRide: () => {
    const { activeRide } = get();
    if (!activeRide) return;
    set({
      activeRide: { ...activeRide, status: "in_progress", startedAt: new Date().toISOString() },
    });
  },

  endRide: () => {
    const { activeRide, rideHistory, todayEarnings, tripsToday } = get();
    if (!activeRide) return;
    const completedRide: Ride = {
      ...activeRide,
      status: "completed",
      completedAt: new Date().toISOString(),
      actualFare: activeRide.estimatedFare,
      paymentStatus: "completed",
    };
    const driverCut = Math.round(completedRide.actualFare! * 0.8);
    set({
      activeRide: null,
      rideHistory: [completedRide, ...rideHistory],
      todayEarnings: todayEarnings + driverCut,
      tripsToday: tripsToday + 1,
    });
  },

  addDocument: (doc) => {
    const { profile } = get();
    if (!profile) return;
    set({ profile: { ...profile, documents: [...profile.documents, doc] } });
  },
}));
