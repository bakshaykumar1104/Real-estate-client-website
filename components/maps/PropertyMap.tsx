"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import type { PublicPropertyDTO } from "@/types/domain";
import { formatInrCompact } from "@/lib/finance/emi";

export function PropertyMap({
  properties,
  centerLat = 17.71,
  centerLng = 83.24,
  zoom = 11,
  heightClass = "h-[420px]",
}: {
  properties: PublicPropertyDTO[];
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
  heightClass?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mapInstance: import("leaflet").Map | null = null;
    let active = true;

    async function initMap() {
      if (!containerRef.current) return;
      const L = await import("leaflet");

      // Inject Leaflet CSS cleanly once
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      if (!active || !containerRef.current) return;
      // Clear previous Leaflet DOM state if hot-reloaded
      if ((containerRef.current as unknown as { _leaflet_id?: number })._leaflet_id) {
        containerRef.current.innerHTML = "";
        delete (containerRef.current as unknown as { _leaflet_id?: number })._leaflet_id;
      }

      mapInstance = L.map(containerRef.current, {
        scrollWheelZoom: false,
      }).setView([centerLat, centerLng], zoom);

      const tileUrl =
        process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      L.tileLayer(tileUrl, {
        attribution: process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(mapInstance);

      for (const prop of properties) {
        const priceLabel = prop.is_price_on_request
          ? "Price on Request"
          : formatInrCompact(prop.price_inr);
        const popupHtml = `
          <div style="font-family: sans-serif; min-width: 180px;">
            <strong style="color:#123C32;">${prop.property_code}</strong><br/>
            <span style="font-size:13px;font-weight:600;">${prop.title_en}</span><br/>
            <span style="font-size:12px;color:#68766F;">${prop.locality} &bull; ${priceLabel}</span><br/>
            <a href="/property/${prop.slug}" style="color:#123C32;font-weight:600;font-size:12px;">View Listing &rarr;</a>
          </div>
        `;

        if (prop.coordinates_approximate) {
          // Approximate zone circle preserves privacy when exact coordinates are hidden
          L.circle([prop.latitude, prop.longitude], {
            radius: 650,
            color: "#123C32",
            fillColor: "#D9F36B",
            fillOpacity: 0.28,
            weight: 2,
          })
            .addTo(mapInstance)
            .bindPopup(popupHtml);
        } else {
          L.circleMarker([prop.latitude, prop.longitude], {
            radius: 8,
            color: "#123C32",
            fillColor: "#D9F36B",
            fillOpacity: 0.9,
            weight: 2,
          })
            .addTo(mapInstance)
            .bindPopup(popupHtml);
        }
      }
    }

    initMap();

    return () => {
      active = false;
      mapInstance?.remove();
    };
  }, [properties, centerLat, centerLng, zoom]);

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        role="region"
        aria-label="Interactive Visakhapatnam property area map"
        className={`w-full ${heightClass} rounded-2xl border border-[#123C32]/15 bg-[#EAE7DF] overflow-hidden`}
      />
      {/* Accessible Textual Alternative below map per WCAG 2.2 AA */}
      <div className="text-xs font-ui text-[#68766F] flex flex-wrap items-center justify-between gap-2">
        <span>
          Map markers show approximate locality zones when exact coordinates are kept private.
        </span>
        <div className="flex flex-wrap gap-2">
          {properties.slice(0, 4).map((p) => (
            <Link
              key={p.id}
              href={`/property/${p.slug}`}
              className="underline text-[#123C32] hover:text-[#0B1512]"
            >
              {p.property_code} ({p.locality})
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
