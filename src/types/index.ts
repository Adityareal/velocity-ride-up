import type { RideStatus, Language } from "@/lib/constants";

// --- User & Auth ---
export type UserRole = "rider" | "driver" | "admin";

export interface User {
  id: string;
  email: string;
  phone?: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  language: Language;
  createdAt: string;
}

export interface RiderProfile {
  userId: string;
  savedLocations: SavedLocation[];
  emergencyContacts: EmergencyContact[];
  preferFemaleDriver: boolean;
  defaultPaymentMethod: PaymentMethod;
  referralCode: string;
  totalRides: number;
  rating: number;
}

export interface DriverProfile {
  userId: string;
  vehicleType: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleColor: string;
  vehiclePlate: string;
  isOnline: boolean;
  isVerified: boolean;
  currentLat?: number;
  currentLng?: number;
  currentH3Index?: string;
  rating: number;
  totalTrips: number;
  acceptanceRate: number;
  documents: DriverDocument[];
  referralCode: string;
  earnings: DriverEarnings;
}

export interface DriverDocument {
  id: string;
  type: string;
  fileName: string;
  fileUrl: string;
  status: "pending" | "verified" | "rejected";
  uploadedAt: string;
  reviewedAt?: string;
}

export interface DriverEarnings {
  today: number;
  thisWeek: number;
  thisMonth: number;
  totalEarnings: number;
  pendingPayout: number;
}

// --- Locations ---
export interface LatLng {
  lat: number;
  lng: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  label: "home" | "work" | "other";
  lat: number;
  lng: number;
  address: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

// --- Ride ---
export interface RideRequest {
  pickupLat: number;
  pickupLng: number;
  pickupAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffAddress: string;
  vehicleType: string;
  rideType: "instant" | "scheduled" | "pool";
  scheduledAt?: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
}

export interface Ride {
  id: string;
  riderId: string;
  driverId?: string;
  status: RideStatus;
  pickupLat: number;
  pickupLng: number;
  pickupAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffAddress: string;
  vehicleType: string;
  rideType: "instant" | "scheduled" | "pool";
  scheduledAt?: string;

  // Fare
  estimatedFare: number;
  actualFare?: number;
  fareBreakdown: FareBreakdown;
  surgeMultiplier: number;

  // Trip details
  distanceKm?: number;
  durationMin?: number;
  routeCoordinates?: [number, number][];

  // Verification
  pickupPin: string;

  // Timestamps
  requestedAt: string;
  matchedAt?: string;
  startedAt?: string;
  completedAt?: string;
  cancelledAt?: string;

  // Rating
  riderRating?: number;
  driverRating?: number;
  feedback?: string;
  tipAmount?: number;

  paymentMethod: PaymentMethod;
  paymentStatus: "pending" | "completed" | "refunded";
}

export interface FareBreakdown {
  baseFare: number;
  distanceCharge: number;
  timeCharge: number;
  surgeCharge: number;
  waitingCharge: number;
  bookingFee: number;
  discount: number;
  subtotal: number;
  gst: number;
  total: number;
}

// --- Fare Estimation ---
export interface FareEstimate {
  vehicleType: string;
  estimatedFare: number;
  fareRange: [number, number];
  etaMinutes: number;
  surgeMultiplier: number;
  breakdown: FareBreakdown;
}

// --- Payment ---
export type PaymentMethod = "wallet" | "cash" | "upi";

export interface WalletState {
  balance: number;
  transactions: WalletTransaction[];
}

export interface WalletTransaction {
  id: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  rideId?: string;
  method?: string;
  createdAt: string;
}

// --- Chat ---
export interface ChatMessage {
  id: string;
  rideId: string;
  senderId: string;
  senderRole: "rider" | "driver";
  message: string;
  timestamp: string;
  read: boolean;
}

// --- H3 Zones ---
export interface H3Zone {
  h3Index: string;
  demandScore: number;
  supplyCount: number;
  surgeMultiplier: number;
}

// --- Simulated Driver ---
export interface SimDriver {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  vehiclePlate: string;
  vehicleModel: string;
  vehicleColor: string;
  rating: number;
  lat: number;
  lng: number;
  heading: number;
  isAvailable: boolean;
  h3Index: string;
  photoUrl?: string;
}

// --- Notifications ---
export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: "ride" | "promo" | "system" | "chat";
  read: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
}

// --- Admin ---
export interface AdminStats {
  totalRiders: number;
  totalDrivers: number;
  activeRides: number;
  completedToday: number;
  revenueToday: number;
  revenueThisWeek: number;
  topCities: { city: string; rides: number }[];
  surgeZones: number;
}

// --- i18n ---
export interface Translations {
  [key: string]: string | Translations;
}
