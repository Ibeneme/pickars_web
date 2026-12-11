"use client";

/**
 * Google Map for the public tracking page: pickups (black, numbered when
 * there are several), drop-offs (red, numbered when there are several),
 * the rider (live), the delivery route along the streets (dark) and the
 * rider's live route to where they're heading (red). Lines come from the
 * server (Google Routes, encoded polylines); without them the page passes a
 * straight line through the stops, drawn geodesic (along the earth's curve)
 * so long city-to-city or country-to-country routes still read. Re-fits when points change. Falls back to the lightweight tile map if the Google
 * script can't load (no key, blocked, offline).
 */
import { useEffect, useRef, useState } from "react";
import TileMap, { type LatLng } from "@/components/track/TileMap";
import { GOOGLE_MAPS_BROWSER_KEY } from "@/utils/constants";

type Props = {
  pickups: LatLng[];
  dropoffs: LatLng[];
  rider?: LatLng | null;
  heading?: LatLng | null;
  /** Whole delivery along the streets (pickups → drop-offs). */
  route?: LatLng[] | null;
  /** Rider → where they're heading, along the streets. */
  liveRoute?: LatLng[] | null;
};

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

type Line = { casing: any; stroke: any } | null;
type Objs = { pickups: any[]; dropoffs: any[]; rider: any | null; route: Line; live: Line; dash: any | null };

export default function GoogleMap(props: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  // Overlays are created once and then moved / re-pathed on every poll, so lines
  // and pins never blink or vanish when the tracking data refreshes.
  const objs = useRef<Objs>({ pickups: [], dropoffs: [], rider: null, route: null, live: null, dash: null });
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
          // Page scroll stays page scroll on phones; two fingers (or ctrl + wheel) move the map.
          gestureHandling: "cooperative",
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

  // Remove everything when the map goes away.
  useEffect(
    () => () => {
      const o = objs.current;
      [...o.pickups, ...o.dropoffs, o.rider, o.dash, o.route?.casing, o.route?.stroke, o.live?.casing, o.live?.stroke].forEach((x) => x?.setMap(null));
    },
    [],
  );

  const { pickups, dropoffs, rider, heading, route, liveRoute } = props;
  // Stable keys: the effect only does work when something actually changed.
  const k = (v: unknown) => JSON.stringify(v ?? null);
  const pickupsKey = k(pickups);
  const dropoffsKey = k(dropoffs);
  const riderKey = k(rider);
  const headingKey = k(heading);
  const routeKey = k(route);
  const liveKey = k(liveRoute);

  useEffect(() => {
    const g = window.google;
    const m = map.current;
    if (!ready || !g || !m) return;
    const o = objs.current;

    const syncPins = (list: any[], pts: LatLng[], kind: "pickup" | "dropoff") => {
      while (list.length > pts.length) list.pop()?.setMap(null);
      const many = pts.length > 1;
      pts.forEach((p, i) => {
        if (!list[i]) list[i] = new g.maps.Marker({ map: m, zIndex: kind === "dropoff" ? 6 : 5 });
        list[i].setOptions({
          position: p,
          title: kind === "pickup" ? (many ? `Pickup ${i + 1}` : "Pickup") : many ? `Drop-off ${i + 1}` : "Drop-off",
          icon: dot(g, kind === "pickup" ? "#121212" : "#FF0000", many || kind === "dropoff" ? 9 : 7),
          label: many ? { text: String(i + 1), color: "#ffffff", fontSize: "10px", fontWeight: "700" } : null,
        });
      });
    };
    syncPins(o.pickups, pickups, "pickup");
    syncPins(o.dropoffs, dropoffs, "dropoff");

    // Street lines under the pins: white casing + colour line, so they read on any tiles.
    const syncLine = (line: Line, path: LatLng[] | null | undefined, color: string, z: number, opacity: number): Line => {
      if (!path || path.length < 2) {
        line?.casing.setMap(null);
        line?.stroke.setMap(null);
        return null;
      }
      const l = line ?? {
        casing: new g.maps.Polyline({ clickable: false, geodesic: true, strokeColor: "#ffffff", strokeWeight: 8 }),
        stroke: new g.maps.Polyline({ clickable: false, geodesic: true, strokeWeight: 5 }),
      };
      l.casing.setOptions({ map: m, path, zIndex: z, strokeOpacity: 0.95 * opacity });
      l.stroke.setOptions({ map: m, path, zIndex: z + 1, strokeColor: color, strokeOpacity: opacity });
      return l;
    };
    o.route = syncLine(o.route, route, "#121212", 1, rider ? 0.5 : 0.9);
    o.live = syncLine(o.live, rider ? liveRoute : null, "#FF0000", 3, 1);

    // Rider pin (moved, not re-created, on each update).
    if (rider) {
      if (!o.rider) o.rider = new g.maps.Marker({ map: m, title: "Rider", zIndex: 10, icon: { ...dot(g, "#121212", 11), strokeColor: "#FF0000", strokeWeight: 4 } });
      o.rider.setPosition(rider);
    } else if (o.rider) {
      o.rider.setMap(null);
      o.rider = null;
    }

    // No street line for the rider yet → dashed straight line to where they're heading.
    const dashPath = rider && heading && !(liveRoute && liveRoute.length > 1) ? [rider, heading] : null;
    if (dashPath) {
      if (!o.dash)
        o.dash = new g.maps.Polyline({
          map: m,
          clickable: false,
          strokeOpacity: 0,
          zIndex: 2,
          icons: [{ icon: { path: "M 0,-1 0,1", strokeOpacity: 0.75, strokeColor: "#121212", scale: 3 }, offset: "0", repeat: "14px" }],
        });
      o.dash.setPath(dashPath);
    } else if (o.dash) {
      o.dash.setMap(null);
      o.dash = null;
    }

    // Fit once per set of stops / route (+ when the rider appears or disappears), not on every rider tick.
    const pts = [...pickups, ...dropoffs, ...(rider ? [rider] : []), ...(route || []), ...(liveRoute || [])];
    const sig = `${pickupsKey}|${dropoffsKey}|${rider ? 1 : 0}|${route?.length || 0}`;
    if (pts.length && fitted.current !== sig) {
      fitted.current = sig;
      if (pts.length === 1) {
        m.setCenter(pts[0]);
        m.setZoom(15);
      } else {
        const b = new g.maps.LatLngBounds();
        pts.forEach((p) => b.extend(p));
        m.fitBounds(b, 48);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, pickupsKey, dropoffsKey, riderKey, headingKey, routeKey, liveKey]);

  if (failed) return <TileMap {...props} />;
  return <div ref={el} className="h-full w-full bg-[#e9ecef]" role="region" aria-label="Map of the delivery route" />;
}
