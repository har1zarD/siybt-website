"use client";

import { useEffect, useRef } from "react";
import { useWords } from "@/lib/words";
import { useTranslations } from "next-intl";
import { VENUES, type Venue } from "@/lib/facts";
import { cn } from "@/lib/utils";
import "leaflet/dist/leaflet.css";
import "./venues-map.css";

export function directionsTo(venue: Venue) {
  return `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`;
}

// Where there is no verified hall photo, show the venue location in the same frame.
export function VenuesMap({ venue }: { venue?: Venue }) {
  const t = useTranslations("venuesPage");
  const w = useWords();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    let cancelled = false;
    let map: import("leaflet").Map | undefined;

    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const L = (await import("leaflet")).default;
      if (cancelled) return;

      const preview = Boolean(venue);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const instance = L.map(element, {
        scrollWheelZoom: false,
        zoomControl: !preview,
        keyboard: !preview,
        dragging: !preview,
        doubleClickZoom: !preview,
        touchZoom: !preview,
        boxZoom: !preview,
        zoomAnimation: !reduced,
        fadeAnimation: !reduced,
        markerZoomAnimation: !reduced,
      });
      map = instance;
      if (venue) {
        instance.setView([venue.lat, venue.lng], 16);
      } else {
        instance.fitBounds(VENUES.map((v) => [v.lat, v.lng]), { padding: [40, 40] });
        // At overview scale the three Ilidža pins are closer than their diameter.
        const updatePins = () => element.classList.toggle("winter-compact", instance.getZoom() < 13);
        updatePins();
        instance.on("zoomend", updatePins);
      }

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom: 19,
        updateWhenIdle: true,
      }).addTo(instance);

      for (const v of venue ? [venue] : VENUES) {
        const number = VENUES.indexOf(v) + 1;
        const icon = L.divIcon({
          className: `winter-pin winter-pin-${number}`,
          html: `<span class="pin-num">${number}</span>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        const marker = L.marker([v.lat, v.lng], {
          icon, title: v.name, interactive: !preview, keyboard: !preview,
        }).addTo(instance);
        if (preview) continue;
        marker.bindPopup(`
          <div class="winter-popup">
            <div class="pp-eyebrow">${w.venue} 0${number}</div>
            <div class="pp-name" lang="en">${v.name}</div>
            <div class="pp-area" lang="en">${v.address}</div>
            <a class="pp-link" href="${directionsTo(v)}" target="_blank" rel="noreferrer noopener">${t("openDirections")} →</a>
          </div>`);
      }
    });

    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      map?.remove();
    };
  }, [venue, t, w]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`${w.map} · ${venue?.name ?? "Sarajevo"}`}
      className={cn(
        "winter-map relative w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-paper-warm)] z-0",
        venue ? "aspect-[16/10]" : "aspect-[16/8]"
      )}
    />
  );
}
