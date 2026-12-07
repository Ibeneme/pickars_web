"use client";

/**
 * Google Map for the public tracking page: pickups (black, numbered when
 * there are several), drop-offs (red, numbered when there are several),
 * the rider (live) and a dashed line to where the rider is heading. Re-fits
 * when points change. Falls back to the lightweight tile map if the Google
 * script can't load (no key, blocked, offline).
 */
import { useEffect, useRef, useState } from "react";
import TileMap, { type LatLng } from "@/components/track/TileMap";
import { GOOGLE_MAPS_BROWSER_KEY } from "@/utils/constants";

type Props = { pickups: LatLng[]; dropoffs: LatLng[]; rider?: LatLng | null; heading?: LatLng | null };

declare global {
  interface Window {
    google?: any;
    __pickarsMapsLoading?: Promise<any>;
  }
}

const loadGoogleMaps = (key: string): Promise<any> => {
  if (typeof window === "undefined") return Promise.reject(new Error("ssr"));
  if (window.google?.maps) return Promise.resolve(window.google);
  if (window.__pickarsMapsLoading) return window.__pickarsMapsLoading;
  window.__pickarsMapsLoading = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=__pickarsMapsReady`;
    s.async = true;
    (window as any).__pickarsMapsReady = () => resolve(window.google);
    // Google calls this when the key is rejected (e.g. referrer not allowed).
    (window as any).gm_authFailure = () => {
      window.dispatchEvent(new Event("pickars-maps-auth-failed"));
      reject(new Error("auth"));
    };
    s.onerror = () => reject(new Error("load"));
    document.head.appendChild(s);
  });
  return window.__pickarsMapsLoading;
};

const MAP_STYLE = [
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

const dot = (g: any, fill: string, scale: number) => ({ path: g.maps.SymbolPath.CIRCLE, fillColor: fill, fillOpacity: 1, strokeColor: "#ffffff", strokeWeight: 3, scale });

export default function GoogleMap(props: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const overlays = useRef<any[]>([]);
  const fitted = useRef("");
  const [failed, setFailed] = useState(!GOOGLE_MAPS_BROWSER_KEY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (failed || !el.current) return;
    let alive = true;
    const onAuthFail = () => alive && setFailed(true); // key rejected after load → fall back
    window.addEventListener("pickars-maps-auth-failed", onAuthFail);
    loadGoogleMaps(GOOGLE_MAPS_BROWSER_KEY)
      .then((g) => {
        if (!alive || !el.current) return;
        map.current = new g.maps.Map(el.current, {
          center: { lat: 4.8156, lng: 7.0498 },
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "greedy",
          clickableIcons: false,
          styles: MAP_STYLE,
        });
        setReady(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      window.removeEventListener("pickars-maps-auth-failed", onAuthFail);
    };
  }, [failed]);

  useEffect(() => {
    const g = window.google;
    if (!ready || !g || !map.current) return;
    overlays.current.forEach((o) => o.setMap(null));
    overlays.current = [];
    const add = (o: any) => (overlays.current.push(o), o);
    const { pickups, dropoffs, rider, heading } = props;

    pickups.forEach((p, i) =>
      add(
        new g.maps.Marker({
          map: map.current,
          position: p,
          title: pickups.length > 1 ? `Pickup ${i + 1}` : "Pickup",
          icon: dot(g, "#121212", pickups.length > 1 ? 9 : 7),
          label: pickups.length > 1 ? { text: String(i + 1), color: "#ffffff", fontSize: "10px", fontWeight: "700" } : undefined,
        }),
      ),
    );
    dropoffs.forEach((d, i) =>
      add(
        new g.maps.Marker({
          map: map.current,
          position: d,
          title: dropoffs.length > 1 ? `Drop-off ${i + 1}` : "Drop-off",
          icon: dot(g, "#FF0000", 9),
          label: dropoffs.length > 1 ? { text: String(i + 1), color: "#ffffff", fontSize: "10px", fontWeight: "700" } : undefined,
        }),
      ),
    );
    if (rider) {
      add(new g.maps.Marker({ map: map.current, position: rider, title: "Rider", zIndex: 10, icon: { ...dot(g, "#121212", 11), strokeColor: "#FF0000", strokeWeight: 4 } }));
      if (heading)
        add(
          new g.maps.Polyline({
            map: map.current,
            path: [rider, heading],
            strokeOpacity: 0,
            icons: [{ icon: { path: "M 0,-1 0,1", strokeOpacity: 0.75, strokeColor: "#121212", scale: 3 }, offset: "0", repeat: "14px" }],
          }),
        );
    }

    // Fit once per set of fixed points (+ when the rider appears/disappears), not on every rider tick.
    const pts = [...pickups, ...dropoffs, rider].filter(Boolean) as LatLng[];
    const sig = `${JSON.stringify([pickups, dropoffs])}|${rider ? 1 : 0}`;
    if (pts.length && fitted.current !== sig) {
      fitted.current = sig;
      if (pts.length === 1) {
        map.current.setCenter(pts[0]);
        map.current.setZoom(15);
      } else {
        const b = new g.maps.LatLngBounds();
        pts.forEach((p) => b.extend(p));
        map.current.fitBounds(b, 56);
      }
    }
  }, [ready, props]);

  if (failed) return <TileMap {...props} />;
  return <div ref={el} className="h-full w-full bg-[#e9ecef]" role="region" aria-label="Map of the delivery route" />;
}
