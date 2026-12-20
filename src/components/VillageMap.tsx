"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMapInstance } from "leaflet";

type VillageMapProps = { label: string; centerLabel: string; fallbackText: string; tileErrorText: string };

export function VillageMap({ label, centerLabel, fallbackText, tileErrorText }: VillageMapProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [mapStatus, setMapStatus] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    let map: LeafletMapInstance | undefined;
    let disposed = false;

    void import("leaflet").then(({ default: L }) => {
      if (disposed || !element.isConnected) return;
      map = L.map(element, {
        center: [42.52944, 21.62639],
        zoom: 13,
        minZoom: 10,
        maxZoom: 18,
        scrollWheelZoom: false,
        zoomControl: false,
        keyboard: true,
      });
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      }).addTo(map);
      let tileErrors = 0;
      let firstTileLoaded = false;
      tiles.once("tileload", () => {
        firstTileLoaded = true;
        setMapStatus("loaded");
      });
      tiles.on("tileerror", () => {
        tileErrors += 1;
        if (tileErrors >= 4 && !firstTileLoaded) setMapStatus("error");
      });
      L.control.zoom({ position: "topright" }).addTo(map);

      const popup = document.createElement("span");
      popup.textContent = centerLabel;
      L.marker([42.52944, 21.62639], {
        title: centerLabel,
        alt: centerLabel,
        keyboard: true,
        icon: L.divIcon({
          className: "village-map-marker",
          html: "<span aria-hidden='true'></span>",
          iconSize: [26, 38],
          iconAnchor: [13, 36],
        }),
      }).addTo(map).bindPopup(popup);
    }).catch(() => {
      if (!disposed) setMapStatus("error");
    });

    return () => {
      disposed = true;
      map?.remove();
    };
  }, [centerLabel]);

  return (
    <div ref={elementRef} className="village-map-canvas" role="region" aria-label={label}>
      <div className={`map-loading-fallback map-${mapStatus}`} aria-live={mapStatus === "error" ? "polite" : undefined}>
        <span className="map-fallback-marker" />
        <p>{mapStatus === "error" ? tileErrorText : fallbackText}</p>
      </div>
    </div>
  );
}
