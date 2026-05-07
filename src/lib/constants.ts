// ============================================
// VelocityRide UP — Constants & Configuration
// Scoped exclusively to Uttar Pradesh, India
// ============================================

// --- Uttar Pradesh Geofence (simplified boundary polygon) ---
export const UP_BOUNDARY: [number, number][] = [
  [77.09, 30.40], [78.02, 30.35], [78.80, 30.06], [79.45, 29.58],
  [80.06, 29.57], [80.18, 29.04], [80.98, 28.17], [81.17, 27.95],
  [82.03, 27.90], [82.73, 27.51], [83.27, 27.34], [83.58, 27.08],
  [84.01, 26.87], [84.64, 26.65], [84.64, 26.28], [84.12, 25.83],
  [83.60, 25.57], [83.32, 25.18], [83.05, 24.95], [82.68, 25.05],
  [82.25, 24.59], [81.88, 24.64], [81.16, 24.65], [80.73, 24.47],
  [80.38, 24.33], [79.83, 24.47], [79.53, 24.70], [78.95, 24.87],
  [78.79, 25.14], [78.37, 25.58], [78.07, 25.71], [77.83, 25.97],
  [77.53, 26.34], [77.33, 26.77], [77.42, 27.18], [77.30, 27.61],
  [77.15, 27.85], [76.97, 28.14], [77.10, 28.51], [77.27, 28.76],
  [77.24, 29.40], [77.47, 29.86], [77.28, 30.07], [77.09, 30.40],
];

// --- Major UP cities with coordinates ---
export interface CityConfig {
  name: string;
  nameHi: string;
  lat: number;
  lng: number;
  zoom: number;
}

export const UP_CITIES: CityConfig[] = [
  { name: "Lucknow", nameHi: "लखनऊ", lat: 26.8467, lng: 80.9462, zoom: 12 },
  { name: "Noida", nameHi: "नोएडा", lat: 28.5355, lng: 77.3910, zoom: 12 },
  { name: "Kanpur", nameHi: "कानपुर", lat: 26.4499, lng: 80.3319, zoom: 12 },
  { name: "Varanasi", nameHi: "वाराणसी", lat: 25.3176, lng: 83.0064, zoom: 12 },
  { name: "Agra", nameHi: "आगरा", lat: 27.1767, lng: 78.0081, zoom: 12 },
  { name: "Prayagraj", nameHi: "प्रयागराज", lat: 25.4358, lng: 81.8463, zoom: 12 },
  { name: "Ghaziabad", nameHi: "गाज़ियाबाद", lat: 28.6692, lng: 77.4538, zoom: 12 },
  { name: "Meerut", nameHi: "मेरठ", lat: 28.9845, lng: 77.7064, zoom: 12 },
  { name: "Bareilly", nameHi: "बरेली", lat: 28.3670, lng: 79.4304, zoom: 12 },
  { name: "Aligarh", nameHi: "अलीगढ़", lat: 27.8974, lng: 78.0880, zoom: 12 },
  { name: "Gorakhpur", nameHi: "गोरखपुर", lat: 26.7606, lng: 83.3732, zoom: 12 },
  { name: "Moradabad", nameHi: "मुरादाबाद", lat: 28.8386, lng: 78.7733, zoom: 12 },
  { name: "Jhansi", nameHi: "झाँसी", lat: 25.4484, lng: 78.5685, zoom: 12 },
  { name: "Mathura", nameHi: "मथुरा", lat: 27.4924, lng: 77.6737, zoom: 12 },
  { name: "Ayodhya", nameHi: "अयोध्या", lat: 26.7922, lng: 82.1998, zoom: 12 },
];

export const DEFAULT_CITY = UP_CITIES[0]; // Lucknow

// --- Map configuration ---
export const MAP_CONFIG = {
  defaultCenter: [80.9462, 26.8467] as [number, number], // Lucknow [lng, lat]
  defaultZoom: 12,
  minZoom: 6,
  maxZoom: 18,
  stateZoom: 7,
  maxBounds: [
    [76.5, 23.8], // SW corner
    [85.2, 31.0], // NE corner
  ] as [[number, number], [number, number]],
  style: "mapbox://styles/mapbox/dark-v11",
};

// --- H3 Hexagonal Grid Config ---
export const H3_CONFIG = {
  resolutionCity: 7,     // ~5.16 km² — city-level demand zones
  resolutionMatch: 8,    // ~0.74 km² — driver matching
  resolutionSurge: 7,    // ~5.16 km² — surge pricing zones
  resolutionHeat: 6,     // ~36.13 km² — state-level heatmap
};

// --- Vehicle Types ---
export interface VehicleType {
  id: string;
  name: string;
  nameHi: string;
  icon: string;
  description: string;
  capacity: number;
  baseFare: number;        // ₹
  perKmRate: number;       // ₹ per km
  perMinRate: number;      // ₹ per min
  minimumFare: number;     // ₹
  waitingCharge: number;   // ₹ per min after 3 min
  surgeMultiplierMax: number;
  etaMultiplier: number;   // relative to car
}

export const VEHICLE_TYPES: VehicleType[] = [
  {
    id: "bike",
    name: "Bike Taxi",
    nameHi: "बाइक टैक्सी",
    icon: "BK",
    description: "Fastest for one person",
    capacity: 1,
    baseFare: 15,
    perKmRate: 5,
    perMinRate: 1,
    minimumFare: 25,
    waitingCharge: 1,
    surgeMultiplierMax: 2.0,
    etaMultiplier: 0.7,
  },
  {
    id: "auto",
    name: "Auto Rickshaw",
    nameHi: "ऑटो रिक्शा",
    icon: "AT",
    description: "The classic three-wheeler",
    capacity: 3,
    baseFare: 25,
    perKmRate: 9,
    perMinRate: 1.5,
    minimumFare: 35,
    waitingCharge: 1.5,
    surgeMultiplierMax: 2.5,
    etaMultiplier: 0.85,
  },
  {
    id: "mini",
    name: "Mini",
    nameHi: "मिनी",
    icon: "MN",
    description: "AC sedan, affordable",
    capacity: 4,
    baseFare: 40,
    perKmRate: 12,
    perMinRate: 2,
    minimumFare: 60,
    waitingCharge: 2,
    surgeMultiplierMax: 3.0,
    etaMultiplier: 1.0,
  },
  {
    id: "prime",
    name: "Prime Sedan",
    nameHi: "प्राइम सेडान",
    icon: "PM",
    description: "Premium comfort, top drivers",
    capacity: 4,
    baseFare: 60,
    perKmRate: 16,
    perMinRate: 2.5,
    minimumFare: 90,
    waitingCharge: 2.5,
    surgeMultiplierMax: 3.0,
    etaMultiplier: 1.0,
  },
  {
    id: "xl",
    name: "XL",
    nameHi: "एक्सएल",
    icon: "XL",
    description: "Spacious for groups",
    capacity: 6,
    baseFare: 80,
    perKmRate: 20,
    perMinRate: 3,
    minimumFare: 120,
    waitingCharge: 3,
    surgeMultiplierMax: 2.5,
    etaMultiplier: 1.1,
  },
  {
    id: "electric",
    name: "Electric",
    nameHi: "इलेक्ट्रिक",
    icon: "EV",
    description: "Zero emission, smooth ride",
    capacity: 4,
    baseFare: 50,
    perKmRate: 10,
    perMinRate: 2,
    minimumFare: 70,
    waitingCharge: 2,
    surgeMultiplierMax: 2.0,
    etaMultiplier: 1.0,
  },
];

// --- Fare Calculation ---
export const FARE_CONFIG = {
  gstPercent: 5,
  platformFeePercent: 20,
  waitingFreeMinutes: 3,
  cancellationFee: 50, // ₹
  nightSurchargeMultiplier: 1.25,
  nightStartHour: 23,
  nightEndHour: 5,
  bookingFee: 10, // ₹
};

// --- Ride Status Flow ---
export const RIDE_STATUSES = [
  "searching",
  "matched",
  "driver_arriving",
  "arrived",
  "in_progress",
  "completed",
  "cancelled",
] as const;

export type RideStatus = (typeof RIDE_STATUSES)[number];

// --- Driver Document Types ---
export const DRIVER_DOCUMENTS = [
  { id: "driving_license", name: "Driving License", nameHi: "ड्राइविंग लाइसेंस", required: true },
  { id: "vehicle_rc", name: "Vehicle RC", nameHi: "वाहन आरसी", required: true },
  { id: "insurance", name: "Vehicle Insurance", nameHi: "वाहन बीमा", required: true },
  { id: "aadhaar", name: "Aadhaar Card", nameHi: "आधार कार्ड", required: true },
  { id: "pan", name: "PAN Card", nameHi: "पैन कार्ड", required: false },
] as const;

// --- Simulated Drivers Config ---
export const SIM_DRIVERS_COUNT = 25;
export const SIM_DRIVER_UPDATE_INTERVAL = 3000; // ms
export const SIM_DRIVER_SPEED_KMH = 30; // avg speed

// --- Wallet ---
export const WALLET_CONFIG = {
  minRecharge: 100,
  maxRecharge: 10000,
  defaultRechargeAmounts: [100, 200, 500, 1000, 2000],
};

// --- Popular Locations in Lucknow (for autocomplete) ---
export interface PopularLocation {
  name: string;
  nameHi: string;
  lat: number;
  lng: number;
  city: string;
}

export const POPULAR_LOCATIONS: PopularLocation[] = [
  { name: "Hazratganj", nameHi: "हज़रतगंज", lat: 26.8530, lng: 80.9420, city: "Lucknow" },
  { name: "Lucknow Railway Station", nameHi: "लखनऊ रेलवे स्टेशन", lat: 26.8340, lng: 80.9212, city: "Lucknow" },
  { name: "Charbagh", nameHi: "चारबाग", lat: 26.8326, lng: 80.9152, city: "Lucknow" },
  { name: "Gomti Nagar", nameHi: "गोमती नगर", lat: 26.8560, lng: 81.0050, city: "Lucknow" },
  { name: "Aminabad", nameHi: "अमीनाबाद", lat: 26.8440, lng: 80.9280, city: "Lucknow" },
  { name: "Aliganj", nameHi: "आलीगंज", lat: 26.8900, lng: 80.9440, city: "Lucknow" },
  { name: "Indira Nagar", nameHi: "इंदिरा नगर", lat: 26.8720, lng: 81.0000, city: "Lucknow" },
  { name: "Amausi Airport", nameHi: "अमौसी एयरपोर्ट", lat: 26.7606, lng: 80.8893, city: "Lucknow" },
  { name: "Phoenix Palassio Mall", nameHi: "फीनिक्स पलासियो मॉल", lat: 26.8460, lng: 81.0220, city: "Lucknow" },
  { name: "Sahara Ganj Mall", nameHi: "सहारा गंज मॉल", lat: 26.8610, lng: 80.9490, city: "Lucknow" },
  { name: "SGPGI Hospital", nameHi: "एसजीपीजीआई अस्पताल", lat: 26.8155, lng: 80.9488, city: "Lucknow" },
  { name: "IIM Lucknow", nameHi: "आईआईएम लखनऊ", lat: 26.8000, lng: 80.9515, city: "Lucknow" },
  { name: "Lucknow University", nameHi: "लखनऊ विश्वविद्यालय", lat: 26.8507, lng: 80.9365, city: "Lucknow" },
  { name: "Bara Imambara", nameHi: "बड़ा इमामबाड़ा", lat: 26.8694, lng: 80.9134, city: "Lucknow" },
  { name: "Ambedkar Park", nameHi: "अम्बेडकर पार्क", lat: 26.8477, lng: 80.9548, city: "Lucknow" },
  // Noida
  { name: "Sector 18 Noida", nameHi: "सेक्टर 18 नोएडा", lat: 28.5700, lng: 77.3219, city: "Noida" },
  { name: "DLF Mall of India", nameHi: "डीएलएफ मॉल ऑफ इंडिया", lat: 28.5672, lng: 77.3218, city: "Noida" },
  // Agra
  { name: "Taj Mahal", nameHi: "ताज महल", lat: 27.1751, lng: 78.0421, city: "Agra" },
  { name: "Agra Fort", nameHi: "आगरा किला", lat: 27.1795, lng: 78.0211, city: "Agra" },
  // Varanasi
  { name: "Kashi Vishwanath Temple", nameHi: "काशी विश्वनाथ मंदिर", lat: 25.3109, lng: 83.0107, city: "Varanasi" },
  { name: "Dashashwamedh Ghat", nameHi: "दशाश्वमेध घाट", lat: 25.3046, lng: 83.0118, city: "Varanasi" },
  // Kanpur
  { name: "Kanpur Central Station", nameHi: "कानपुर सेंट्रल स्टेशन", lat: 26.4603, lng: 80.3497, city: "Kanpur" },
  // Prayagraj
  { name: "Triveni Sangam", nameHi: "त्रिवेणी संगम", lat: 25.4280, lng: 81.8854, city: "Prayagraj" },
];

// --- i18n ---
export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number]["code"];
