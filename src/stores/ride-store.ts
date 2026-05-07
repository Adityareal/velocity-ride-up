import { create } from "zustand";
import type { Ride, RideRequest, FareEstimate, SimDriver, LatLng, ChatMessage } from "@/types";
import type { RideStatus } from "@/lib/constants";
import { generateSimDrivers, updateDriverPosition, generateSurgeData } from "@/lib/simulate";
import { estimateFares } from "@/lib/fare";
import { generateOTP } from "@/lib/utils";
import { getH3Index, haversineDistance } from "@/lib/geo";

interface RideState {
  // Location
  pickup: LatLng | null;
  pickupAddress: string;
  dropoff: LatLng | null;
  dropoffAddress: string;

  // Fare estimates
  fareEstimates: FareEstimate[];
  selectedVehicle: string | null;

  // Current ride
  currentRide: Ride | null;
  rideStatus: RideStatus | null;
  assignedDriver: SimDriver | null;

  // Simulated drivers
  drivers: SimDriver[];
  surgeData: Map<string, number>;

  // Chat
  chatMessages: ChatMessage[];

  // Actions
  setPickup: (loc: LatLng, address: string) => void;
  setDropoff: (loc: LatLng, address: string) => void;
  clearLocations: () => void;
  calculateEstimates: () => void;
  selectVehicle: (vehicleId: string) => void;
  requestRide: () => Promise<void>;
  cancelRide: () => void;
  updateRideStatus: (status: RideStatus) => void;
  initDrivers: () => void;
  tickDrivers: () => void;
  sendMessage: (message: string) => void;
  rateRide: (rating: number, feedback?: string, tip?: number) => void;
  reset: () => void;
}

export const useRideStore = create<RideState>()((set, get) => ({
  pickup: null,
  pickupAddress: "",
  dropoff: null,
  dropoffAddress: "",
  fareEstimates: [],
  selectedVehicle: null,
  currentRide: null,
  rideStatus: null,
  assignedDriver: null,
  drivers: [],
  surgeData: new Map(),
  chatMessages: [],

  setPickup: (loc, address) => set({ pickup: loc, pickupAddress: address }),
  setDropoff: (loc, address) => set({ dropoff: loc, dropoffAddress: address }),

  clearLocations: () =>
    set({
      pickup: null,
      pickupAddress: "",
      dropoff: null,
      dropoffAddress: "",
      fareEstimates: [],
      selectedVehicle: null,
    }),

  calculateEstimates: () => {
    const { pickup, dropoff } = get();
    if (!pickup || !dropoff) return;

    // Get surge for pickup zone
    const pickupH3 = getH3Index(pickup.lat, pickup.lng);
    const surge = get().surgeData.get(pickupH3) ?? 1.0;

    const estimates = estimateFares(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng, surge);
    set({ fareEstimates: estimates });
  },

  selectVehicle: (vehicleId) => set({ selectedVehicle: vehicleId }),

  requestRide: async () => {
    const { pickup, dropoff, pickupAddress, dropoffAddress, selectedVehicle, fareEstimates, drivers } = get();
    if (!pickup || !dropoff || !selectedVehicle) return;

    const estimate = fareEstimates.find((e) => e.vehicleType === selectedVehicle);
    if (!estimate) return;

    set({ rideStatus: "searching" });

    // Simulate matching delay
    await new Promise((r) => setTimeout(r, 2500));

    // Find nearest available driver of same vehicle type
    const availableDrivers = drivers
      .filter((d) => d.isAvailable && d.vehicleType === selectedVehicle)
      .map((d) => ({
        driver: d,
        distance: haversineDistance(pickup.lat, pickup.lng, d.lat, d.lng),
      }))
      .sort((a, b) => a.distance - b.distance);

    // Fallback: pick any available driver if type not found
    const match = availableDrivers[0] ?? {
      driver: drivers.find((d) => d.isAvailable)!,
      distance: 5,
    };

    if (!match.driver) {
      set({ rideStatus: null });
      return;
    }

    const ride: Ride = {
      id: `ride-${Date.now()}`,
      riderId: "current-user",
      driverId: match.driver.id,
      status: "matched",
      pickupLat: pickup.lat,
      pickupLng: pickup.lng,
      pickupAddress: pickupAddress,
      dropoffLat: dropoff.lat,
      dropoffLng: dropoff.lng,
      dropoffAddress: dropoffAddress,
      vehicleType: selectedVehicle,
      rideType: "instant",
      estimatedFare: estimate.estimatedFare,
      fareBreakdown: estimate.breakdown,
      surgeMultiplier: estimate.surgeMultiplier,
      distanceKm: haversineDistance(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng) * 1.3,
      pickupPin: generateOTP(),
      requestedAt: new Date().toISOString(),
      matchedAt: new Date().toISOString(),
      paymentMethod: "wallet",
      paymentStatus: "pending",
    };

    // Mark driver as unavailable
    const updatedDrivers = drivers.map((d) =>
      d.id === match.driver.id ? { ...d, isAvailable: false } : d
    );

    set({
      currentRide: ride,
      rideStatus: "matched",
      assignedDriver: match.driver,
      drivers: updatedDrivers,
    });

    // Auto-progress: matched → driver_arriving → arrived
    setTimeout(() => {
      set({ rideStatus: "driver_arriving" });
    }, 2000);

    setTimeout(() => {
      set({ rideStatus: "arrived" });
    }, 8000);
  },

  cancelRide: () => {
    const { assignedDriver, drivers } = get();
    const updatedDrivers = assignedDriver
      ? drivers.map((d) => (d.id === assignedDriver.id ? { ...d, isAvailable: true } : d))
      : drivers;

    set({
      currentRide: null,
      rideStatus: null,
      assignedDriver: null,
      chatMessages: [],
      drivers: updatedDrivers,
    });
  },

  updateRideStatus: (status) => {
    const { currentRide } = get();
    if (!currentRide) return;

    const updates: Partial<Ride> = { status };
    if (status === "in_progress") updates.startedAt = new Date().toISOString();
    if (status === "completed") {
      updates.completedAt = new Date().toISOString();
      updates.actualFare = currentRide.estimatedFare;
      updates.paymentStatus = "completed";
    }

    set({
      rideStatus: status,
      currentRide: { ...currentRide, ...updates },
    });
  },

  initDrivers: () => {
    const drivers = generateSimDrivers(30);
    const surgeData = generateSurgeData(drivers);
    set({ drivers, surgeData });
  },

  tickDrivers: () => {
    const { drivers } = get();
    const updated = drivers.map(updateDriverPosition);
    const surgeData = generateSurgeData(updated);
    set({ drivers: updated, surgeData });
  },

  sendMessage: (message) => {
    const { chatMessages, currentRide } = get();
    if (!currentRide) return;
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      rideId: currentRide.id,
      senderId: "current-user",
      senderRole: "rider",
      message,
      timestamp: new Date().toISOString(),
      read: true,
    };
    set({ chatMessages: [...chatMessages, msg] });

    // Simulate driver reply
    setTimeout(() => {
      const reply: ChatMessage = {
        id: `msg-${Date.now()}-reply`,
        rideId: currentRide.id,
        senderId: currentRide.driverId ?? "driver",
        senderRole: "driver",
        message: ["OK sir, coming", "Haan bhai, aa raha hun", "5 minute me pahunch raha hun", "Theek hai"][
          Math.floor(Math.random() * 4)
        ],
        timestamp: new Date().toISOString(),
        read: false,
      };
      set({ chatMessages: [...get().chatMessages, reply] });
    }, 2000);
  },

  rateRide: (rating, feedback, tip) => {
    const { currentRide } = get();
    if (!currentRide) return;
    set({
      currentRide: { ...currentRide, riderRating: rating, feedback, tipAmount: tip },
    });
  },

  reset: () =>
    set({
      pickup: null,
      pickupAddress: "",
      dropoff: null,
      dropoffAddress: "",
      fareEstimates: [],
      selectedVehicle: null,
      currentRide: null,
      rideStatus: null,
      assignedDriver: null,
      chatMessages: [],
    }),
}));
