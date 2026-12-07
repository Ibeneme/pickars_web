"use client";

/**
 * Tiny dependency-free map: fits all points, draws raster tiles (OpenStreetMap
 * by default — set NEXT_PUBLIC_MAP_TILE_URL to use another provider), the
 * pickup / drop-off pins, the rider, the street route (dark) and the rider's
 * live route (red) when the server sends them — otherwise a dashed line to
 * where the rider is heading. Re-fits as the rider moves. No API key, no tracking scripts.
 * Tiles get only the site origin as Referer (never the /track/<token> path).
 */
import { useEffect, useMemo, useRef, useState } from "react";

export type LatLng = { lat: number; lng: number };
type Props = {
  pickups: LatLng[];
  dropoffs: LatLng[];
  rider?: LatLng | null;
  heading?: LatLng | null;
  route?: LatLng[] | null;
  liveRoute?: LatLng[] | null;
};

const TILE = 256;
const TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || "© OpenStreetMap contributors";

const project = (p: LatLng, z: number) => {
  const scale = TILE * 2 ** z;
  const sin = Math.min(Math.max(Math.sin((p.lat * Math.PI) / 180), -0.9999), 0.9999);
  return { x: ((p.lng + 180) / 360) * scale, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale };
};

export default function TileMap({ pickups, dropoffs, rider, heading, route, liveRoute }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 360, h: 320 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth || 360, h: el.clientHeight || 320 });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const points = useMemo(
    () => [...pickups, ...dropoffs, rider, ...(route || [])].filter((p): p is LatLng => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng)),
    [pickups, dropoffs, rider, route],
  );

  const view = useMemo(() => {
    if (!points.length) return null;
    const pad = 56;
    let z = 17;
    for (; z > 3; z--) {
      const xs = points.map((p) => project(p, z).x);
      const ys = points.map((p) => project(p, z).y);
      if (Math.max(...xs) - Math.min(...xs) <= size.w - pad * 2 && Math.max(...ys) - Math.min(...ys) <= size.h - pad * 2) break;
    }
    const xs = points.map((p) => project(p, z).x);
    const ys = points.map((p) => project(p, z).y);
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    return { z, left: cx - size.w / 2, top: cy - size.h / 2 };
  }, [points, size]);

  const tiles = useMemo(() => {
    if (!view) return [];
    const n = 2 ** view.z;
    const out: { key: string; src: string; x: number; y: number }[] = [];
    for (let tx = Math.floor(view.left / TILE); tx <= Math.floor((view.left + size.w) / TILE); tx++) {
      for (let ty = Math.floor(view.top / TILE); ty <= Math.floor((view.top + size.h) / TILE); ty++) {
        if (ty < 0 || ty >= n) continue;
        const wx = ((tx % n) + n) % n;
        out.push({
          key: `${view.z}/${tx}/${ty}`,
          src: TILE_URL.replace("{z}", String(view.z)).replace("{x}", String(wx)).replace("{y}", String(ty)),
          x: tx * TILE - view.left,
          y: ty * TILE - view.top,
        });
      }
    }
    return out;
  }, [view, size]);

  const at = (p?: LatLng | null) => {
    if (!p || !view) return null;
    const q = project(p, view.z);
    return { x: q.x - view.left, y: q.y - view.top };
  };
  const r = at(rider);
  const h = at(heading);
  const svgPath = (pts?: LatLng[] | null) => {
    if (!pts || pts.length < 2 || !view) return "";
    return pts
      .map((p, i) => {
        const q = at(p)!;
        return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
      })
      .join(" ");
  };
  const routeD = svgPath(route);
  const liveD = r ? svgPath(liveRoute) : "";

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden bg-[#e9ecef]" role="img" aria-label="Map of the delivery route">
      {tiles.map((t) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={t.key} src={t.src} alt="" draggable={false} referrerPolicy="origin" onError={(e) => (e.currentTarget.style.visibility = "hidden")} className="pointer-events-none absolute select-none" style={{ left: t.x, top: t.y, width: TILE, height: TILE }} />
      ))}

      {(routeD || liveD || (r && h)) && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {routeD && (
            <g opacity={r ? 0.55 : 0.9}>
              <path d={routeD} stroke="#ffffff" strokeWidth={8} />
              <path d={routeD} stroke="#121212" strokeWidth={5} />
            </g>
          )}
          {liveD ? (
            <g>
              <path d={liveD} stroke="#ffffff" strokeWidth={8} />
              <path d={liveD} stroke="#FF0000" strokeWidth={5} />
            </g>
          ) : (
            r && h && <line x1={r.x} y1={r.y} x2={h.x} y2={h.y} stroke="#121212" strokeWidth={3} strokeDasharray="6 7" opacity={0.7} />
          )}
        </svg>
      )}

      {pickups.map((pk, i) => {
        const p = at(pk);
        return p ? (
          <Pin key={`p${i}`} x={p.x} y={p.y} label={pickups.length > 1 ? `Pickup ${i + 1}` : "Pickup"}>
            {pickups.length > 1 ? (
              <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#121212] text-[10px] font-bold text-white">{i + 1}</span>
            ) : (
              <span className="block h-3.5 w-3.5 rounded-full border-[3px] border-white bg-[#121212]" />
            )}
          </Pin>
        ) : null;
      })}
      {dropoffs.map((d, i) => {
        const p = at(d);
        return p ? (
          <Pin key={i} x={p.x} y={p.y} label={`Drop-off ${dropoffs.length > 1 ? i + 1 : ""}`}>
            <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#FF0000] text-[10px] font-bold text-white">{dropoffs.length > 1 ? i + 1 : "●"}</span>
          </Pin>
        ) : null;
      })}
      {r && (
        <Pin x={r.x} y={r.y} label="Rider">
          <span className="relative flex h-9 w-9 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF0000] opacity-25" />
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#121212] text-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="5.5" cy="17.5" r="3.5" />
                <circle cx="18.5" cy="17.5" r="3.5" />
                <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
              </svg>
            </span>
          </span>
        </Pin>
      )}

      <span className="absolute bottom-1 right-1.5 rounded bg-white/80 px-1.5 py-0.5 text-[10px] text-slate-600">{ATTRIBUTION}</span>
    </div>
  );
}

function Pin({ x, y, label, children }: { x: number; y: number; label: string; children: React.ReactNode }) {
  return (
    // No position animation: pins must sit exactly on the route lines (which redraw instantly).
    <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }} title={label} aria-label={label}>
      {children}
    </div>
  );
}
