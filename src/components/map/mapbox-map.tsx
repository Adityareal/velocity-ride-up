"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MAP_CONFIG } from "@/lib/constants";
import { getUPBoundaryGeoJSON } from "@/lib/geo";
import type { SimDriver } from "@/types";

interface MapboxMapProps {
  drivers?: SimDriver[];
  pickup?: { lat: number; lng: number } | null;
  dropoff?: { lat: number; lng: number } | null;
  routeCoords?: [number, number][];
  onMapClick?: (lat: number, lng: number) => void;
  assignedDriver?: SimDriver | null;
  showGeofence?: boolean;
  className?: string;
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
}

export default function MapboxMap({
  drivers = [],
  pickup,
  dropoff,
  routeCoords,
  onMapClick,
  assignedDriver,
  showGeofence = true,
  className = "",
  centerLat,
  centerLng,
  zoom,
}: MapboxMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const pickupMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const dropoffMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) {
      console.warn("Mapbox token not set — map will not render");
      return;
    }

    mapboxgl.accessToken = token;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAP_CONFIG.style,
      center: centerLat && centerLng
        ? [centerLng, centerLat]
        : MAP_CONFIG.defaultCenter,
      zoom: zoom ?? MAP_CONFIG.defaultZoom,
      maxBounds: MAP_CONFIG.maxBounds,
      minZoom: MAP_CONFIG.minZoom,
      maxZoom: MAP_CONFIG.maxZoom,
      attributionControl: false,
    });

    map.current.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

    map.current.on("load", () => {
      setMapLoaded(true);

      if (showGeofence && map.current) {
        // Add UP boundary
        map.current.addSource("up-boundary", {
          type: "geojson",
          data: getUPBoundaryGeoJSON() as GeoJSON.Feature,
        });

        map.current.addLayer({
          id: "up-boundary-line",
          type: "line",
          source: "up-boundary",
          paint: {
            "line-color": "#22c55e",
            "line-width": 2,
            "line-opacity": 0.5,
            "line-dasharray": [3, 2],
          },
        });

        // Dim area outside UP
        map.current.addLayer({
          id: "up-boundary-fill",
          type: "fill",
          source: "up-boundary",
          paint: {
            "fill-color": "#22c55e",
            "fill-opacity": 0.03,
          },
        });
      }
    });

    map.current.on("click", (e) => {
      onMapClick?.(e.lngLat.lat, e.lngLat.lng);
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update driver markers
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const currentIds = new Set(drivers.map((d) => d.id));

    // Remove old markers
    markersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    // Add/update driver markers
    drivers.forEach((driver) => {
      if (!driver.isAvailable && driver.id !== assignedDriver?.id) return;

      const existing = markersRef.current.get(driver.id);
      if (existing) {
        existing.setLngLat([driver.lng, driver.lat]);
        existing.setRotation(driver.heading);
      } else {
        const el = document.createElement("div");
        el.className = "driver-marker";
        const code = driver.vehicleType === "bike" ? "BK"
          : driver.vehicleType === "auto" ? "AT"
          : driver.vehicleType === "electric" ? "EV"
          : driver.vehicleType === "prime" ? "PM"
          : driver.vehicleType === "xl" ? "XL" : "MN";
        el.innerHTML = `<span style="font-size:9px;font-weight:900;color:var(--primary);letter-spacing:-0.5px">${code}</span>`;

        const marker = new mapboxgl.Marker({ element: el, rotation: driver.heading })
          .setLngLat([driver.lng, driver.lat])
          .addTo(map.current!);

        markersRef.current.set(driver.id, marker);
      }
    });
  }, [drivers, mapLoaded, assignedDriver]);

  // Pickup marker
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    if (pickup) {
      if (pickupMarkerRef.current) {
        pickupMarkerRef.current.setLngLat([pickup.lng, pickup.lat]);
      } else {
        const el = document.createElement("div");
        el.innerHTML = `<div class="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow-lg"></div>`;
        pickupMarkerRef.current = new mapboxgl.Marker({ element: el })
          .setLngLat([pickup.lng, pickup.lat])
          .addTo(map.current);
      }
    } else {
      pickupMarkerRef.current?.remove();
      pickupMarkerRef.current = null;
    }
  }, [pickup, mapLoaded]);

  // Dropoff marker
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    if (dropoff) {
      if (dropoffMarkerRef.current) {
        dropoffMarkerRef.current.setLngLat([dropoff.lng, dropoff.lat]);
      } else {
        const el = document.createElement("div");
        el.innerHTML = `<div class="w-4 h-4 rounded-sm bg-red-500 border-2 border-white shadow-lg transform rotate-45"></div>`;
        dropoffMarkerRef.current = new mapboxgl.Marker({ element: el })
          .setLngLat([dropoff.lng, dropoff.lat])
          .addTo(map.current);
      }
    } else {
      dropoffMarkerRef.current?.remove();
      dropoffMarkerRef.current = null;
    }
  }, [dropoff, mapLoaded]);

  // Route line
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    if (map.current.getSource("route")) {
      if (routeCoords && routeCoords.length > 1) {
        (map.current.getSource("route") as mapboxgl.GeoJSONSource).setData({
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: routeCoords },
        });
      } else {
        (map.current.getSource("route") as mapboxgl.GeoJSONSource).setData({
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: [] },
        });
      }
    } else if (routeCoords && routeCoords.length > 1) {
      map.current.addSource("route", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: routeCoords },
        },
      });

      map.current.addLayer({
        id: "route-line",
        type: "line",
        source: "route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#22c55e",
          "line-width": 4,
          "line-opacity": 0.8,
        },
      });
    }
  }, [routeCoords, mapLoaded]);

  // Fit bounds when both pickup and dropoff are set
  useEffect(() => {
    if (!map.current || !pickup || !dropoff) return;

    const bounds = new mapboxgl.LngLatBounds()
      .extend([pickup.lng, pickup.lat])
      .extend([dropoff.lng, dropoff.lat]);

    map.current.fitBounds(bounds, { padding: { top: 100, bottom: 300, left: 50, right: 50 }, maxZoom: 15 });
  }, [pickup, dropoff]);

  return (
    <div ref={mapContainer} className={`w-full h-full ${className}`}>
      {!process.env.NEXT_PUBLIC_MAPBOX_TOKEN && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/80 z-10">
          <div className="text-center p-6">
            <p className="text-sm text-muted-foreground mb-2">Map requires Mapbox token</p>
            <code className="text-xs bg-secondary px-2 py-1 rounded">NEXT_PUBLIC_MAPBOX_TOKEN</code>
          </div>
        </div>
      )}
    </div>
  );
}
