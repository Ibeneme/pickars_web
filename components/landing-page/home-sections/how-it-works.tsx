"use client";

/**
 * Home: "How it works". White band with a centred headline (a hand-drawn
 * wavy underline under "door"), a red squiggle and asterisk dots, and three
 * pastel ticket cards fanned out at slight angles. Cards straighten and lift
 * on hover. On phones they stack.
 */
import React from "react";
import { motion } from "framer-motion";
import { MapPinned, Navigation, PackageCheck } from "lucide-react";

const RED = "#ff0000";
const BG = "#ffffff";
const ease = [0.2, 0.8, 0.2, 1] as const;
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, delay, ease },
});

const STEPS = [
  {
    n: "01",
    Icon: MapPinned,
    title: "Book in seconds",
    text: "Set your pickup and drop-off, pick Regular, Impromptu or Premium, and see the price before you book.",
    bg: "#ffe0db",
    chip: "#ff0000",
    tilt: -5,
    y: 18,
  },
  {
    n: "02",
    Icon: Navigation,
    title: "Track it live",
    text: "A verified rider is matched to you. Follow every turn on the map and call your rider from the app.",
    bg: "#f8d3ea",
    chip: "#7c6cff",
    tilt: 3,
    y: -6,
  },
  {
    n: "03",
    Icon: PackageCheck,
    title: "Delivered to the door",
    text: "Your package is handed over at the door, and you get an alert the moment it arrives.",
    bg: "#7fe0c4",
    chip: "#111111",
    tilt: -2,
    y: 14,
  },
];

// ticket notches along the top and bottom edges (like a torn-off pass)
const TICKET =
  "radial-gradient(circle 11px at 50% 0, #0000 98%, #000) top / 44px 51% repeat-x, radial-gradient(circle 11px at 50% 100%, #0000 98%, #000) bottom / 44px 51% repeat-x";

function Asterisk({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid h-9 w-9 place-items-center rounded-full bg-[#ff0000] text-[22px] font-black leading-none text-white ${className ?? ""}`}
    >
      *
    </span>
  );
}

export default function HowItWorks() {
  return (
    <section
      aria-labelledby="how-title"
      className="relative w-full overflow-hidden px-4 py-24 font-['Lufga'] sm:px-6 md:py-32 lg:px-8 text-[#111]"
      style={{ backgroundColor: BG }}
    >
      {/* decoration: red squiggle + asterisks */}
      <svg
        aria-hidden
        viewBox="0 0 220 120"
        className="pointer-events-none absolute -right-6 top-16 hidden w-[240px] md:block"
        fill="none"
      >
        <motion.path
          d="M8 70 C 40 10, 70 10, 70 60 S 40 110, 60 70 S 120 10, 130 60 S 110 110, 130 70 S 190 20, 212 50"
          stroke="#ff0000"
          strokeWidth="9"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease }}
        />
      </svg>
      <div className="pointer-events-none absolute left-6 top-10 hidden gap-2 md:flex">
        <Asterisk />
        <Asterisk />
      </div>

      <div className="relative mx-auto max-w-6xl">
        {/* header */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.p
            {...rise()}
            className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/45"
          >
            <span className="h-px w-8 bg-black/30" /> How it works{" "}
            <span className="h-px w-8 bg-black/30" />
          </motion.p>
          <motion.h2
            {...rise(0.08)}
            id="how-title"
            className="mt-5 text-[48px] font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-[88px]"
          >
            Three steps to your{" "}
            <span className="relative inline-block">
              door
              <svg
                aria-hidden
                viewBox="0 0 200 20"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3 sm:h-4"
                fill="none"
              >
                <motion.path
                  d="M2 12 Q 20 2, 38 11 T 74 11 T 110 11 T 146 11 T 198 10"
                  stroke="#f58ad0"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.5, ease }}
                />
              </svg>
            </span>
            <span style={{ color: RED }}>.</span>
          </motion.h2>
          <motion.p
            {...rise(0.16)}
            className="mx-auto mt-7 max-w-md text-[16px] leading-relaxed text-black/60"
          >
            From booking to the knock on your door, everything happens in the
            Pickars app.
          </motion.p>
        </div>

        {/* fanned ticket cards */}
        <ol className="mx-auto mt-16 grid max-w-5xl gap-6 md:mt-24 md:grid-cols-3 md:gap-0">
          {STEPS.map(({ n, Icon, title, text, bg, chip, tilt, y }, i) => (
            <motion.li
              key={n}
              initial={{ opacity: 0, y: 60, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: tilt }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease }}
              whileHover={{ rotate: 0, y: -12, scale: 1.03, zIndex: 10 }}
              className="relative md:-mx-2 md:[translate:0_var(--y)]"
              style={{ "--y": `${y}px` } as React.CSSProperties}
            >
              <div
                className="flex min-h-[340px] flex-col justify-between px-7 pb-10 pt-10 text-[#14133b] sm:px-8"
                style={{
                  backgroundColor: bg,
                  borderRadius: 26,
                  WebkitMask: TICKET,
                  mask: TICKET,
                }}
              >
                <div className="flex items-start justify-between">
                  <span
                    className="grid h-16 w-16 place-items-center rounded-[20px] text-white"
                    style={{ backgroundColor: chip }}
                  >
                    <Icon size={28} strokeWidth={2.2} />
                  </span>
                  <span className="text-[56px] font-black leading-none text-[#14133b]/10">
                    {n}
                  </span>
                </div>
                <div>
                  <p
                    className="text-[13px] font-bold uppercase tracking-wider"
                    style={{ color: RED }}
                  >
                    Step {n}
                  </p>
                  <h3 className="mt-2 text-[26px] font-black leading-tight tracking-tight">
                    {title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#14133b]/70">
                    {text}
                  </p>
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
