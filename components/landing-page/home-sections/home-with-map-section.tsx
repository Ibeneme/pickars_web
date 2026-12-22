"use client";

/**
 * "Your rider, one tap away": a live-tracking map of Port Harcourt in the
 * style of the Pickars app. A rider rides the red route from pickup
 * (GRA Phase 2) to drop-off (Trans Amadi), the trail draws behind them,
 * the status card flips to Delivered, then it loops. Nearby riders pulse
 * around the map. Animations start when the map scrolls into view.
 */
import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { BadgeCheck, Phone } from "lucide-react";
import DownloadButtons from "@/components/atoms/buttons/DownloadButtons";

const RED = "#ff0000";
const LOOP_S = 10; // one ride, pickup to drop-off, then a short pause
const ARRIVE = 0.82; // share of the loop spent riding

// pickup -> drop-off along the roads below (kept near the middle so phones show it all)
const ROUTE = "M430 392 L520 392 L560 340 L640 340 L700 268 L790 268 L812 196";
const PICKUP = { x: 430, y: 392 };
const DROPOFF = { x: 812, y: 196 };
const NEARBY = [
  { x: 330, y: 250, d: 0 },
  { x: 560, y: 470, d: 0.8 },
  { x: 900, y: 330, d: 1.6 },
  { x: 690, y: 150, d: 2.2 },
  { x: 260, y: 430, d: 1.2 },
];

export function LiveMap({
  onArrive,
  onProgress,
}: {
  onArrive: (delivered: boolean) => void;
  onProgress?: (pct: number) => void; // 0–100, only when the whole number changes
}) {
  const routeRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const riderRef = useRef<SVGGElement>(null);

  // one clock drives the rider, the red trail and the status card together
  useEffect(() => {
    const route = routeRef.current;
    const trail = trailRef.current;
    const rider = riderRef.current;
    if (!route || !trail || !rider) return;
    const len = route.getTotalLength();
    const place = (p: number) => {
      const pt = route.getPointAtLength(p * len);
      rider.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      trail.style.strokeDashoffset = String(1 - p);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      place(0.6);
      onProgress?.(60);
      return;
    }
    let raf = 0;
    let last: boolean | null = null;
    let lastPct = -1;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (((now - start) / 1000) % LOOP_S) / LOOP_S;
      const p = Math.min(t / ARRIVE, 1);
      place(p);
      const pct = Math.round(p * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        onProgress?.(pct);
      }
      const delivered = p >= 1;
      if (delivered !== last) {
        last = delivered;
        onArrive(delivered);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onArrive, onProgress]);

  return (
    <svg
      viewBox="0 0 1200 560"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <rect width="1200" height="560" fill="#f2f3f5" />

      {/* river and parks */}
      <path
        d="M1200 360 C1080 380 1010 450 990 560 L1200 560Z"
        fill="#d6e6f5"
      />
      <path d="M0 0 L150 0 C140 60 90 110 0 120Z" fill="#d6e6f5" />
      <rect x="610" y="390" width="120" height="70" rx="14" fill="#dcefd9" />
      <rect x="180" y="150" width="90" height="70" rx="14" fill="#dcefd9" />

      {/* city blocks */}
      <g fill="#e7e9ec">
        {[
          [60, 180, 100, 60],
          [60, 270, 100, 80],
          [180, 260, 110, 70],
          [320, 120, 90, 80],
          [430, 120, 110, 80],
          [320, 290, 90, 70],
          [430, 230, 100, 60],
          [590, 160, 80, 70],
          [860, 120, 100, 70],
          [860, 220, 100, 60],
          [960, 120, 120, 90],
          [880, 380, 90, 70],
          [760, 380, 100, 70],
          [300, 440, 100, 80],
          [60, 400, 140, 80],
          [440, 430, 100, 80],
          [1000, 250, 120, 80],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="10" />
        ))}
      </g>

      {/* roads: grey edge under a white surface */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[
          "M0 392 L1200 392",
          "M0 100 L1200 100",
          "M520 0 L520 560",
          "M300 0 L300 560",
          "M0 230 C300 230 420 340 640 340 L1200 340",
          "M640 560 L640 340 L700 268 L1200 268",
          "M812 0 L812 560",
          "M790 268 L812 196 L1200 196",
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#dde0e4" strokeWidth="20" />
            <path d={d} stroke="#ffffff" strokeWidth="15" />
          </g>
        ))}
      </g>

      {/* area labels */}
      <g
        fontFamily="Lufga, sans-serif"
        fontSize="13"
        fontWeight="600"
        fill="#9aa0a8"
        letterSpacing="1.5"
      >
        <text x="330" y="372">
          GRA PHASE 2
        </text>
        <text x="190" y="140">
          OLD GRA
        </text>
        <text x="560" y="220">
          RUMUOLA
        </text>
        <text x="880" y="250">
          TRANS AMADI
        </text>
        <text x="80" y="380">
          D-LINE
        </text>
        <text x="900" y="465">
          RUMUOMASI
        </text>
      </g>
      <g fontFamily="Lufga, sans-serif" fontSize="11" fill="#b3b8bf">
        <text x="40" y="386">
          Aba Road
        </text>
        <text x="40" y="94">
          East-West Road
        </text>
        <text x="1040" y="334">
          Peter Odili Road
        </text>
      </g>

      {/* route: faint full line, then the red trail that follows the rider */}
      <path
        d={ROUTE}
        fill="none"
        stroke="#111"
        strokeOpacity=".15"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="2 12"
      />
      <path ref={routeRef} d={ROUTE} fill="none" stroke="none" />
      <path
        ref={trailRef}
        d={ROUTE}
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
        fill="none"
        stroke={RED}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* nearby riders */}
      {NEARBY.map((r, i) => (
        <g key={i} transform={`translate(${r.x} ${r.y})`}>
          <circle
            r="14"
            fill="#111"
            opacity=".12"
            className="map-ping"
            style={{ animationDelay: `${r.d}s` }}
          />
          <circle r="7" fill="#111" stroke="#fff" strokeWidth="3" />
        </g>
      ))}

      {/* pickup */}
      <g transform={`translate(${PICKUP.x} ${PICKUP.y})`}>
        <circle r="13" fill="#111" />
        <circle r="5" fill="#fff" />
      </g>
      {/* drop-off */}
      <g transform={`translate(${DROPOFF.x} ${DROPOFF.y})`}>
        <circle r="22" fill={RED} opacity=".18" className="map-ping" />
        <path
          d="M0 6 C-9 -4 -12 -9 -12 -15 A12 12 0 0 1 12 -15 C12 -9 9 -4 0 6Z"
          fill={RED}
          transform="translate(0 -4)"
        />
        <circle cy="-19" r="4.5" fill="#fff" />
      </g>

      {/* rider */}
      <g ref={riderRef} transform={`translate(${PICKUP.x} ${PICKUP.y})`}>
        <circle r="24" fill={RED} opacity=".2" className="map-ping" />
        <circle r="15" fill={RED} stroke="#fff" strokeWidth="4" />
        <circle r="4" fill="#fff" />
      </g>
    </svg>
  );
}

const HomeWithMapSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const mapSeen = useInView(mapRef, { once: true, margin: "-80px" });
  const [delivered, setDelivered] = useState(false);
  const [pct, setPct] = useState(0);
  // stages along the trip: [start %, end %]
  const STAGES = [
    {
      name: "Assigned",
      from: 0,
      to: 8,
      badge: "Rider assigned",
      line: "Chinedu is heading to your pickup",
      rider: "Heading to pickup",
    },
    {
      name: "Pickup",
      from: 8,
      to: 20,
      badge: "Picking up",
      line: "Picking up at GRA Phase 2",
      rider: "Collecting your package",
    },
    {
      name: "In transit",
      from: 20,
      to: 99.5,
      badge: "In transit",
      line: "On the way to Trans Amadi",
      rider: "Riding to Trans Amadi",
    },
    {
      name: "Delivered",
      from: 99.5,
      to: 100,
      badge: "Delivered",
      line: "Delivered at Trans Amadi",
      rider: "Handed over at the door",
    },
  ];
  const stageIdx = delivered ? 3 : STAGES.findIndex((st) => pct < st.to);
  const stage = STAGES[stageIdx < 0 ? 3 : stageIdx];
  const minsLeft = Math.max(1, Math.ceil(((100 - pct) / 100) * 14));
  const kmLeft = (((100 - pct) / 100) * 6.4).toFixed(1);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: isInView ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] as const },
  });

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-white py-16 font-['Lufga'] text-[#111] sm:py-20 lg:py-28"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr] md:gap-12">
          <div>
            <motion.p
              {...rise(0)}
              className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/45"
            >
              <span className="relative flex h-2 w-2">
                <span
                  className="absolute inset-0 animate-ping rounded-full"
                  style={{ backgroundColor: RED }}
                />
                <span
                  className="relative h-2 w-2 rounded-full"
                  style={{ backgroundColor: RED }}
                />
              </span>
              Live tracking
            </motion.p>
            <motion.h2
              {...rise(0.08)}
              className="mt-5 text-[52px] font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl"
            >
              Your package,
              <br />
              on the{" "}
              <span className="whitespace-nowrap">
                <motion.span
                  initial={{ rotate: 0, scale: 0.7, opacity: 0 }}
                  whileInView={{ rotate: -3, scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 14,
                    delay: 0.35,
                  }}
                  className="inline-block rounded-[18px] px-4 pb-2 text-white sm:rounded-[26px] sm:px-5"
                  style={{ backgroundColor: RED }}
                >
                  move
                </motion.span>
                <span style={{ color: RED }}>.</span>
              </span>
            </motion.h2>
          </div>
          <motion.div
            {...rise(0.16)}
            className="flex flex-col items-start gap-5 md:pb-3"
          >
            <p className="max-w-md text-[16px] leading-relaxed text-black/60">
              Picking up or dropping off, a nearby Pickars rider is ready in
              seconds. Watch every turn on the live map until your package is
              handed over at the door.
            </p>
            <DownloadButtons isHalf={true} alignLeft={true} />
          </motion.div>
        </div>

        {/* map */}
        <motion.div
          ref={mapRef}
          {...rise(0.3)}
          className="relative mt-14 h-[460px] w-full overflow-hidden rounded-[28px] border border-black/[.06] sm:h-[520px] sm:rounded-[36px] lg:h-[580px]"
        >
          {mapSeen ? (
            <LiveMap onArrive={setDelivered} onProgress={setPct} />
          ) : (
            <div className="absolute inset-0 bg-[#f2f3f5]" />
          )}

          {/* status card */}
          <div className="absolute left-3 right-3 top-3 sm:left-6 sm:right-auto sm:top-6 sm:w-[300px]">
            <div className="rounded-[22px] border border-black/[.06] bg-white p-4">
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white transition-colors duration-500"
                  style={{ backgroundColor: delivered ? "#111" : RED }}
                >
                  {!delivered && (
                    <span className="map-live h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                  {stage.badge}
                </span>
                <span className="font-mono text-[11px] text-black/45">
                  PK-4C21B8
                </span>
              </div>
              <p
                key={stage.name}
                className="map-fade mt-2.5 text-[16px] font-bold"
              >
                {stage.line}
              </p>
              <p className="mt-0.5 text-[12px] tabular-nums text-black/50">
                {delivered
                  ? "Handed over just now"
                  : `Arriving in ${minsLeft} min · ${kmLeft} km away`}
              </p>
              <div className="mt-3 grid grid-cols-4 gap-1">
                {STAGES.map((st, i) => {
                  const fill = delivered
                    ? 1
                    : Math.min(
                        1,
                        Math.max(0, (pct - st.from) / (st.to - st.from)),
                      );
                  return (
                    <span key={st.name}>
                      <span className="block h-1.5 overflow-hidden rounded-full bg-black/10">
                        <span
                          className="block h-full rounded-full"
                          style={{
                            width: `${fill * 100}%`,
                            backgroundColor: RED,
                          }}
                        />
                      </span>
                      <span
                        className={`mt-1.5 block truncate text-[9px] font-medium transition-colors duration-300 ${
                          i === stageIdx || (delivered && i === 3)
                            ? "text-black"
                            : "text-black/40"
                        }`}
                      >
                        {st.name}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* rider card */}
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-auto sm:right-6 sm:w-[300px]">
            <div className="flex items-center gap-3 rounded-[22px] border border-black/[.06] bg-white p-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#ffd75e] text-[16px] font-bold">
                C
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 text-[14px] font-bold">
                  Chinedu O. <BadgeCheck size={15} style={{ color: RED }} />
                </p>
                <p className="truncate text-[12px] text-black/50">
                  Bajaj Boxer · RSH-482-KP
                </p>
                <p
                  key={stage.name}
                  className="map-fade truncate text-[11px] font-semibold"
                  style={{ color: delivered ? "#111" : RED }}
                >
                  {stage.rider}
                </p>
              </div>
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white"
                style={{ backgroundColor: RED }}
              >
                <Phone size={16} />
              </span>
            </div>
          </div>

          {/* legend */}
          <div className="absolute bottom-6 left-6 hidden items-center gap-4 rounded-full border border-black/[.06] bg-white px-4 py-2.5 text-[12px] font-medium text-black/60 lg:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#111]" /> Pickup
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: RED }}
              />{" "}
              Drop-off
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-[#111] ring-1 ring-black/20" />{" "}
              Nearby riders
            </span>
          </div>
        </motion.div>
      </div>

      <style>{`
        .map-ping { transform-box: fill-box; transform-origin: center; animation: mapPing 2.4s ease-out infinite; }
        @keyframes mapPing { 0% { transform: scale(.6); opacity: .5 } 100% { transform: scale(1.8); opacity: 0 } }
        .map-fade { animation: mapFade .5s ease both; }
        .map-live { animation: mapLive 1.4s ease-in-out infinite; }
        @keyframes mapLive { 50% { opacity: .35 } }
        @keyframes mapFade { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) {
          .map-ping, .map-fade { animation: none; }
        }
      `}</style>
    </section>
  );
};

export default HomeWithMapSection;
