// ============================================
// Geofencing & H3 Utilities for Uttar Pradesh
// ============================================

import { latLngToCell, cellToBoundary, gridDisk, getResolution } from "h3-js";
import { UP_BOUNDARY, H3_CONFIG, MAP_CONFIG } from "./constants";

// --- Point-in-polygon test (ray casting) ---
export function isPointInUP(lat: number, lng: number): boolean {
  const polygon = UP_BOUNDARY;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// --- H3 index for a location ---
export function getH3Index(lat: number, lng: number, resolution?: number): string {
  return latLngToCell(lat, lng, resolution ?? H3_CONFIG.resolutionMatch);
}

// --- Get H3 boundary as GeoJSON polygon ---
export function getH3Boundary(h3Index: string): [number, number][] {
  return cellToBoundary(h3Index).map(([lat, lng]) => [lng, lat]);
}

// --- Get neighboring H3 cells ---
export function getH3Neighbors(h3Index: string, ringSize: number = 1): string[] {
  return gridDisk(h3Index, ringSize);
}

// --- Calculate distance between two points (Haversine) ---
export function haversineDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

// --- Estimate ETA in minutes from distance ---
export function estimateETA(distanceKm: number, avgSpeedKmh: number = 25): number {
  return (distanceKm / avgSpeedKmh) * 60;
}

// --- Generate UP boundary as GeoJSON for Mapbox ---
export function getUPBoundaryGeoJSON(): GeoJSON.Feature {
  return {
    type: "Feature",
    properties: { name: "Uttar Pradesh" },
    geometry: {
      type: "Polygon",
      coordinates: [UP_BOUNDARY.map(([lng, lat]) => [lng, lat])],
    },
  };
}

// --- Check if a mapbox LngLat is within bounds ---
export function isWithinMapBounds(lng: number, lat: number): boolean {
  const [[swLng, swLat], [neLng, neLat]] = MAP_CONFIG.maxBounds;
  return lng >= swLng && lng <= neLng && lat >= swLat && lat <= neLat;
}

// --- Move a point in a random direction (for driver simulation) ---
export function movePoint(
  lat: number,
  lng: number,
  distanceKm: number,
  headingDeg: number
): { lat: number; lng: number; heading: number } {
  const R = 6371;
  const d = distanceKm / R;
  const brng = toRad(headingDeg);
  const lat1 = toRad(lat);
  const lng1 = toRad(lng);
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brng)
  );
  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(d) * Math.cos(lat1),
      Math.cos(d) - Math.sin(lat1) * Math.sin(lat2)
    );
  const newLat = (lat2 * 180) / Math.PI;
  const newLng = (lng2 * 180) / Math.PI;

  // Ensure driver stays within UP
  if (!isPointInUP(newLat, newLng)) {
    return { lat, lng, heading: (headingDeg + 180) % 360 };
  }
  return { lat: newLat, lng: newLng, heading: headingDeg };
}
