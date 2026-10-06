"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, MapPin } from "lucide-react";

interface VenueMapProps {
  lat: number;
  lng: number;
  name: string;
}

export function VenueMap({ lat, lng, name }: VenueMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${name} ${lat},${lng}`
  )}`;

  useEffect(() => {
    // If maplibre-gl is available and container is present
    let mapInstance: any = null;
    let isMounted = true;

    async function initMap() {
      try {
        const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
        if (!apiKey || !mapContainer.current) return;

        const maplibregl = await import("maplibre-gl");
        if (!isMounted || !mapContainer.current) return;

        mapInstance = new maplibregl.Map({
          container: mapContainer.current,
          style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${apiKey}`,
          center: [lng, lat],
          zoom: 15,
        });

        new maplibregl.Marker({ color: "#c2410c" })
          .setLngLat([lng, lat])
          .addTo(mapInstance);
      } catch (err) {
        console.warn("MapLibre initialization skipped or failed:", err);
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [lat, lng, name]);

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
      <div
        ref={mapContainer}
        className="relative h-64 w-full bg-stone-100 flex flex-col items-center justify-center text-center p-4"
      >
        <div className="flex flex-col items-center gap-2 text-stone-600">
          <MapPin className="h-8 w-8 text-accent animate-bounce" />
          <p className="font-medium text-sm text-ink">{name}</p>
          <p className="text-xs text-muted">
            Coordinates: {lat.toFixed(4)}, {lng.toFixed(4)}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line px-4 py-3 bg-stone-50 text-xs">
        <span className="text-muted">Vijayawada, Andhra Pradesh</span>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
        >
          <span>Get directions</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
