// ============================================
// Driver Simulation Engine
// Generates fake drivers moving around UP cities
// ============================================

import { DEFAULT_CITY, UP_CITIES, VEHICLE_TYPES, SIM_DRIVERS_COUNT } from "./constants";
import { getH3Index, movePoint, isPointInUP } from "./geo";
import { randomBetween } from "./utils";
import type { SimDriver } from "@/types";

const FIRST_NAMES = [
  "Rajesh", "Amit", "Suresh", "Vikram", "Pradeep", "Ravi", "Sanjay", "Manoj",
  "Ajay", "Deepak", "Rakesh", "Arun", "Pankaj", "Ramesh", "Ashok", "Naveen",
  "Saurabh", "Alok", "Vivek", "Anand", "Mohammad", "Irfan", "Salman", "Farhan", "Arif",
];

const LAST_NAMES = [
  "Kumar", "Singh", "Sharma", "Verma", "Yadav", "Gupta", "Mishra", "Pandey",
  "Tiwari", "Dubey", "Chauhan", "Patel", "Jaiswal", "Srivastava", "Khan", "Ansari",
];

const VEHICLE_MODELS: Record<string, string[]> = {
  bike: ["Hero Splendor", "Honda Activa", "TVS Jupiter", "Bajaj Pulsar"],
  auto: ["Bajaj RE", "Piaggio Ape", "TVS King"],
  mini: ["Maruti Swift", "Hyundai i10", "Tata Tiago", "Maruti WagonR"],
  prime: ["Honda City", "Hyundai Verna", "Maruti Ciaz", "Toyota Etios"],
  xl: ["Toyota Innova", "Maruti Ertiga", "Mahindra Xylo"],
  electric: ["Tata Nexon EV", "MG ZS EV", "Tata Tiago EV"],
};

const COLORS = ["White", "Silver", "Black", "Red", "Blue", "Grey"];

function generatePlate(): string {
  const series = ["UP32", "UP78", "UP65", "UP14", "UP70", "UP80", "UP15"];
  const s = series[Math.floor(Math.random() * series.length)];
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${s} ${letter}${letter} ${num}`;
}

export function generateSimDrivers(count: number = SIM_DRIVERS_COUNT): SimDriver[] {
  const drivers: SimDriver[] = [];
  const cityWeights = [0.4, 0.15, 0.1, 0.08, 0.08, 0.07, 0.04, 0.03, 0.03, 0.02];

  for (let i = 0; i < count; i++) {
    // Weighted city selection — more drivers in Lucknow
    let cityIdx = 0;
    let r = Math.random();
    for (let c = 0; c < cityWeights.length && c < UP_CITIES.length; c++) {
      r -= cityWeights[c];
      if (r <= 0) { cityIdx = c; break; }
    }
    const city = UP_CITIES[cityIdx] ?? DEFAULT_CITY;

    const vtIdx = Math.floor(Math.random() * VEHICLE_TYPES.length);
    const vt = VEHICLE_TYPES[vtIdx];
    const models = VEHICLE_MODELS[vt.id] ?? ["Unknown"];
    const model = models[Math.floor(Math.random() * models.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];

    // Scatter around city center
    const lat = city.lat + randomBetween(-0.04, 0.04);
    const lng = city.lng + randomBetween(-0.04, 0.04);

    drivers.push({
      id: `sim-driver-${i}`,
      name: `${firstName} ${lastName}`,
      phone: `+91${Math.floor(7000000000 + Math.random() * 3000000000)}`,
      vehicleType: vt.id,
      vehiclePlate: generatePlate(),
      vehicleModel: model,
      vehicleColor: color,
      rating: parseFloat((4.0 + Math.random() * 1.0).toFixed(1)),
      lat,
      lng,
      heading: Math.random() * 360,
      isAvailable: Math.random() > 0.2, // 80% available
      h3Index: getH3Index(lat, lng),
    });
  }
  return drivers;
}

export function updateDriverPosition(driver: SimDriver): SimDriver {
  // Slight random heading adjustment
  const newHeading = (driver.heading + randomBetween(-30, 30) + 360) % 360;
  const speed = randomBetween(0.0005, 0.002); // ~0.5m to 2m movement per tick
  const { lat, lng, heading } = movePoint(driver.lat, driver.lng, speed, newHeading);

  return {
    ...driver,
    lat,
    lng,
    heading,
    h3Index: getH3Index(lat, lng),
  };
}

// --- Generate surge data for H3 zones ---
export function generateSurgeData(drivers: SimDriver[]): Map<string, number> {
  const zoneDemand = new Map<string, number>();
  const zoneSupply = new Map<string, number>();

  // Supply from drivers
  drivers.forEach((d) => {
    if (d.isAvailable) {
      zoneSupply.set(d.h3Index, (zoneSupply.get(d.h3Index) ?? 0) + 1);
    }
  });

  // Simulated demand (higher in city centers)
  UP_CITIES.slice(0, 6).forEach((city) => {
    const h3 = getH3Index(city.lat, city.lng);
    const demand = Math.floor(randomBetween(3, 15));
    zoneDemand.set(h3, demand);
  });

  // Calculate surge: demand / supply ratio
  const surgeMap = new Map<string, number>();
  const allZones = new Set([...zoneDemand.keys(), ...zoneSupply.keys()]);
  allZones.forEach((zone) => {
    const demand = zoneDemand.get(zone) ?? 1;
    const supply = zoneSupply.get(zone) ?? 1;
    const surge = Math.min(3.0, Math.max(1.0, demand / supply));
    surgeMap.set(zone, parseFloat(surge.toFixed(1)));
  });

  return surgeMap;
}
