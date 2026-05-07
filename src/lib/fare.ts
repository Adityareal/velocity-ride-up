// ============================================
// Fare Calculation Engine
// ============================================

import { VEHICLE_TYPES, FARE_CONFIG } from "./constants";
import type { FareBreakdown, FareEstimate } from "@/types";
import { haversineDistance, estimateETA } from "./geo";

export function calculateFare(
  vehicleTypeId: string,
  distanceKm: number,
  durationMin: number,
  surgeMultiplier: number = 1,
  waitingMin: number = 0,
  promoDiscount: number = 0
): FareBreakdown {
  const vt = VEHICLE_TYPES.find((v) => v.id === vehicleTypeId);
  if (!vt) throw new Error(`Unknown vehicle type: ${vehicleTypeId}`);

  const baseFare = vt.baseFare;
  const distanceCharge = distanceKm * vt.perKmRate;
  const timeCharge = durationMin * vt.perMinRate;
  const waitingCharge = Math.max(0, waitingMin - FARE_CONFIG.waitingFreeMinutes) * vt.waitingCharge;

  const rawFare = baseFare + distanceCharge + timeCharge + waitingCharge;

  // Apply night surcharge
  const hour = new Date().getHours();
  const isNight = hour >= FARE_CONFIG.nightStartHour || hour < FARE_CONFIG.nightEndHour;
  const nightMultiplier = isNight ? FARE_CONFIG.nightSurchargeMultiplier : 1;

  const surgeCharge = rawFare * (Math.min(surgeMultiplier, vt.surgeMultiplierMax) - 1) * nightMultiplier;
  const bookingFee = FARE_CONFIG.bookingFee;
  const discount = Math.min(promoDiscount, rawFare * 0.5); // Max 50% discount

  const subtotal = Math.max(vt.minimumFare, rawFare * nightMultiplier + surgeCharge + bookingFee - discount);
  const gst = Math.round(subtotal * FARE_CONFIG.gstPercent / 100);
  const total = Math.round(subtotal + gst);

  return {
    baseFare: Math.round(baseFare),
    distanceCharge: Math.round(distanceCharge),
    timeCharge: Math.round(timeCharge),
    surgeCharge: Math.round(surgeCharge),
    waitingCharge: Math.round(waitingCharge),
    bookingFee,
    discount: Math.round(discount),
    subtotal: Math.round(subtotal),
    gst,
    total,
  };
}

export function estimateFares(
  pickupLat: number,
  pickupLng: number,
  dropoffLat: number,
  dropoffLng: number,
  surgeMultiplier: number = 1
): FareEstimate[] {
  const distanceKm = haversineDistance(pickupLat, pickupLng, dropoffLat, dropoffLng) * 1.3; // 1.3x for road factor
  const baseDurationMin = estimateETA(distanceKm);

  return VEHICLE_TYPES.map((vt) => {
    const duration = baseDurationMin * vt.etaMultiplier;
    const breakdown = calculateFare(vt.id, distanceKm, duration, surgeMultiplier);
    const variancePercent = 0.15;
    const fareRange: [number, number] = [
      Math.round(breakdown.total * (1 - variancePercent)),
      Math.round(breakdown.total * (1 + variancePercent)),
    ];

    return {
      vehicleType: vt.id,
      estimatedFare: breakdown.total,
      fareRange,
      etaMinutes: Math.round(2 + Math.random() * 8), // Simulated ETA for nearest driver
      surgeMultiplier,
      breakdown,
    };
  });
}
