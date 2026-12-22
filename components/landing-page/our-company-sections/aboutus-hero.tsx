"use client";

import {
  CSS as HERO_CSS,
  HeroBackdrop,
} from "@/components/landing-page/home-sections/rider-svg";
import React, { memo } from "react";
import DownloadButtons from "@/components/atoms/buttons/DownloadButtons";

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */
/* Theme */
const BG = "#fff4f1"; // warm blush white, same as the home hero

const CSS = `
@keyframes cloud-ltr {
  from { transform: translate3d(-100%, 0, 0); }
  to   { transform: translate3d(100vw, 0, 0); }
}
@keyframes cloud-rtl {
  from { transform: translate3d(100vw, 0, 0); }
  to   { transform: translate3d(-100%, 0, 0); }
}
@keyframes cloud-roam-x {
  from { transform: translate3d(2vw, 0, 0); }
  to   { transform: translate3d(66vw, 0, 0); }
}
@keyframes cloud-roam-y {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(0, 24vh, 0); }
}
@keyframes cloud-bob {
  0%,100% { transform: translate3d(0, 0, 0) scale(1); }
  50%     { transform: translate3d(0, -10px, 0) scale(1.03); }
}
.cloud-wrap {
  position: absolute;
  left: 0;
  will-change: transform;
}
.cloud-ltr { animation: cloud-ltr linear infinite; }
.cloud-rtl { animation: cloud-rtl linear infinite; }
.cloud-roam-x { animation: cloud-roam-x 22s ease-in-out infinite alternate; }
.cloud-roam-y { animation: cloud-roam-y 9s ease-in-out infinite alternate; will-change: transform; }
.cloud-bob { animation: cloud-bob ease-in-out infinite; transform-origin: 50% 80%; }
@media (max-width: 767px) {
  .cloud-hide-mobile { display: none !important; }
}
@media (prefers-reduced-motion: reduce) {
  .cloud-ltr,.cloud-rtl,.cloud-roam-x,.cloud-roam-y,.cloud-bob { animation: none; }
}
`;

/* ------------------------------------------------------------------ */
/*  Clouds                                                             */
/* ------------------------------------------------------------------ */
type CloudDef = {
  kind: "ltr" | "rtl" | "roam";
  top: string;
  width: string;
  dur: number;
  delay: number;
  bobDur: number;
  bobDelay: number;
  opacity: number;
  flip?: boolean;
  hideOnMobile: boolean;
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeClouds(count: number, seed = 4): CloudDef[] {
  const rnd = mulberry32(seed);
  const range = (min: number, max: number) => min + rnd() * (max - min);

  const bands = Array.from({ length: count }, (_, i) => i);
  for (let i = bands.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [bands[i], bands[j]] = [bands[j], bands[i]];
  }

  const list: CloudDef[] = bands.map((band, i) => {
    const s = range(0.6, 1.3);
    const dur = Math.round(range(30, 55));
    return {
      kind: rnd() > 0.5 ? "ltr" : "rtl",
      top: `${((band + rnd() * 0.8) / count) * 94}%`,
      width: `clamp(${Math.round(110 * s)}px, ${(14 * s).toFixed(
        1,
      )}vw, ${Math.round(230 * s)}px)`,
      dur,
      delay: -Math.round(rnd() * dur),
      bobDur: Math.round(range(9, 14)),
      bobDelay: -Math.round(rnd() * 10),
      opacity: +range(0.7, 0.95).toFixed(2),
      flip: rnd() > 0.5,
      hideOnMobile: i % 5 !== 0,
    };
  });

  list.push({
    kind: "roam",
    top: "4%",
    width: "clamp(150px, 20vw, 300px)",
    dur: 0,
    delay: 0,
    bobDur: 12,
    bobDelay: -4,
    opacity: 0.92,
    hideOnMobile: true,
  });

  return list;
}

const CLOUDS: CloudDef[] = makeClouds(12);

const CloudShape = () => (
  <>
    <circle cx="60" cy="62" r="30" />
    <circle cx="95" cy="45" r="38" />
    <circle cx="135" cy="58" r="30" />
    <circle cx="165" cy="68" r="22" />
    <rect x="40" y="62" width="145" height="28" rx="14" />
  </>
);

const CloudSvg = ({ c }: { c: CloudDef }) => (
  <svg
    className="cloud-bob block h-auto w-full"
    viewBox="0 0 200 100"
    style={{
      overflow: "visible",
      opacity: c.opacity,
      animationDuration: `${c.bobDur}s`,
      animationDelay: `${c.bobDelay}s`,
    }}
  >
    <g transform={c.flip ? "translate(200 0) scale(-1 1)" : undefined}>
      <g
        fill="#ffffff75"
        stroke="#ffffff75"
        strokeWidth="24"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <CloudShape />
      </g>
      <g fill="#fff">
        <CloudShape />
      </g>
    </g>
  </svg>
);

const Clouds = memo(function Clouds() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {CLOUDS.map((c, i) => {
        const hide = c.hideOnMobile ? "cloud-hide-mobile" : "";
        if (c.kind === "roam") {
          return (
            <div
              key={i}
              className={`cloud-wrap cloud-roam-x ${hide}`}
              style={{
                top: c.top,
                width: c.width,
                animationDelay: `${c.delay}s`,
              }}
            >
              <div className="cloud-roam-y">
                <CloudSvg c={c} />
              </div>
            </div>
          );
        }
        return (
          <div
            key={i}
            className={`cloud-wrap cloud-${c.kind} ${hide}`}
            style={{
              top: c.top,
              width: c.width,
              animationDuration: `${c.dur}s`,
              animationDelay: `${c.delay}s`,
            }}
          >
            <CloudSvg c={c} />
          </div>
        );
      })}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/*  About Us Page (Without Rider SVG)                                  */
/* ------------------------------------------------------------------ */
export default function AboutUsHero() {
  return (
    <main
      className="relative isolate flex w-full flex-col items-center justify-center overflow-x-clip  px-4 py-10 sm:px-6 md:px-8 md:py-14 font-['Lufga']"
      style={{ backgroundColor: BG }}
    >
      <style>{CSS}</style>
      <style>{HERO_CSS}</style>
      <HeroBackdrop />

      {/* Hero Header with "About Us" */}
      <h1 className="relative pt-[120px] z-0 w-full max-w-[1262px] text-[clamp(3.6rem,17vw,28rem)] select-none text-center md:text-[clamp(3.6rem,18vw,10rem)] font-black leading-[0.9] tracking-tighter text-black">
        <span>About</span>{" "}
        <span
          className="inline-block rounded-[0.18em] px-[0.12em] pb-[0.08em] text-white"
          style={{ backgroundColor: "#ff0000", rotate: "-3deg" }}
        >
          Us
        </span>
        <span className="ml-1 text-[#ff0000] md:ml-2">.</span>
      </h1>

      {/* Download buttons with explicit pointer events and higher z-index */}
      <span className="relative z-20 mt-8 pb-6 md:mt-6 pointer-events-auto">
        <DownloadButtons isHalf={true} iconSize={24} padding="h-13 w-13" />
      </span>
    </main>
  );
}
