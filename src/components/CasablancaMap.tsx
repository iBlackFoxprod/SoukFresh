"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { useApp } from "../context/AppContext";
import { translations } from "../utils/translations";

interface CasablancaMapProps {
  onLocationSelected: (lat: number, lng: number, zoneName: string, fee: number) => void;
  selectedZone?: string;
  selectedLat?: number;
  selectedLng?: number;
}

interface DeliveryZoneDef {
  name: string;
  center: [number, number];
  radius: number; // meters
  fee: number;
  color: string;
}

const ZONES: DeliveryZoneDef[] = [
  { name: "Maarif", center: [33.581, -7.633], radius: 1000, fee: 10, color: "#10b981" },
  { name: "Anfa", center: [33.593, -7.651], radius: 1100, fee: 15, color: "#f59e0b" },
  { name: "Ain Diab", center: [33.585, -7.683], radius: 1300, fee: 20, color: "#3b82f6" },
  { name: "Sidi Maarouf", center: [33.535, -7.641], radius: 1500, fee: 25, color: "#8b5cf6" },
  { name: "Bourgogne", center: [33.597, -7.635], radius: 950, fee: 12, color: "#ec4899" },
  { name: "Racine", center: [33.587, -7.641], radius: 800, fee: 13, color: "#06b6d4" },
  { name: "California", center: [33.545, -7.618], radius: 1300, fee: 22, color: "#f97316" },
];

export default function CasablancaMap({
  onLocationSelected,
  selectedZone,
  selectedLat,
  selectedLng,
}: CasablancaMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const zonesGroupRef = useRef<L.FeatureGroup | null>(null);
  const { theme, language } = useApp();
  const t = translations[language];

  const [activeDetails, setActiveDetails] = useState<{
    zone: string;
    fee: number;
    lat: number;
    lng: number;
  } | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Default starting point (Maarif, Casablanca)
    const initialLat = selectedLat || 33.581;
    const initialLng = selectedLng || -7.633;

    // Create Map
    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
    });

    mapRef.current = map;

    // Custom sleek green pin SVG
    const customIcon = L.divIcon({
      className: "custom-marker-icon",
      html: `
        <div class="relative w-8 h-8 flex items-center justify-center">
          <div class="absolute w-6 h-6 bg-emerald-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center glow-green">
            <div class="w-2.5 h-2.5 bg-white rounded-full"></div>
          </div>
          <div class="absolute bottom-0 w-1.5 h-3 bg-emerald-500 rounded-t-full origin-bottom rotate-12" style="bottom: -2px;"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    // Add Marker
    const marker = L.marker([initialLat, initialLng], {
      icon: customIcon,
      draggable: true,
    }).addTo(map);

    markerRef.current = marker;

    // Draw Zones
    const zonesGroup = L.featureGroup().addTo(map);
    zonesGroupRef.current = zonesGroup;

    ZONES.forEach((zone) => {
      L.circle(zone.center, {
        radius: zone.radius,
        color: zone.color,
        fillColor: zone.color,
        fillOpacity: 0.12,
        weight: 1.5,
        dashArray: "4, 4",
      })
        .addTo(zonesGroup)
        .bindPopup(`<b>${zone.name}</b><br/>Delivery: ${zone.fee} MAD`);
    });

    // Handle map click to reposition marker
    map.on("click", (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      handleLocationUpdate(lat, lng);
    });

    // Handle marker drag end
    marker.on("dragend", () => {
      const position = marker.getLatLng();
      handleLocationUpdate(position.lat, position.lng);
    });

    // Run initial update
    handleLocationUpdate(initialLat, initialLng);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update map tiles based on light/dark theme
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove existing tile layers
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        mapRef.current?.removeLayer(layer);
      }
    });

    // Premium CartoDB map layers (free, beautiful, zero API key required)
    const tileUrl =
      theme === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

    L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: "",
    }).addTo(mapRef.current);
  }, [theme]);

  // Handle manual selection adjustments from dropdowns
  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !selectedLat || !selectedLng) return;
    markerRef.current.setLatLng([selectedLat, selectedLng]);
    mapRef.current.setView([selectedLat, selectedLng], 14);
    
    // Find matching zone name
    const zoneDef = ZONES.find((z) => z.name.toLowerCase() === selectedZone?.toLowerCase()) || ZONES[0];
    setActiveDetails({
      zone: zoneDef.name,
      fee: zoneDef.fee,
      lat: selectedLat,
      lng: selectedLng,
    });
  }, [selectedLat, selectedLng, selectedZone]);

  // Calculate matching delivery zone or fallback to closest
  const handleLocationUpdate = (lat: number, lng: number) => {
    let closestZone: DeliveryZoneDef = ZONES[0];
    let minDistance = Infinity;

    // Calculate distance in meters to each zone center (Haversine formula approximation)
    for (const zone of ZONES) {
      const distance = getDistance(lat, lng, zone.center[0], zone.center[1]);
      if (distance <= zone.radius) {
        closestZone = zone;
        break; // inside this zone boundary
      }
      if (distance < minDistance) {
        minDistance = distance;
        closestZone = zone;
      }
    }

    setActiveDetails({
      zone: closestZone.name,
      fee: closestZone.fee,
      lat,
      lng,
    });

    onLocationSelected(lat, lng, closestZone.name, closestZone.fee);
  };

  // Helper distance calculator (Haversine in meters)
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // in meters
  };

  return (
    <div className="relative w-full h-[250px] md:h-[300px] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full" style={{ minHeight: "100%" }} />
      
      {/* Map overlay details card */}
      {activeDetails && (
        <div className="absolute bottom-3 left-3 right-3 glass p-3 rounded-lg shadow-md z-[500] text-xs flex justify-between items-center text-slate-800 dark:text-slate-200">
          <div>
            <p className="font-semibold text-emerald-600 dark:text-emerald-400">
              📍 {activeDetails.zone}
            </p>
            <p className="opacity-75">
              Lat: {activeDetails.lat.toFixed(4)}, Lng: {activeDetails.lng.toFixed(4)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold text-slate-900 dark:text-white">
              {activeDetails.fee} MAD
            </p>
            <p className="opacity-75">{t.deliveryFee}</p>
          </div>
        </div>
      )}
    </div>
  );
}
