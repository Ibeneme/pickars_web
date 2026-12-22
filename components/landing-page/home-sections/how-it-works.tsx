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

// small app-style previews, one per step
function BookPreview() {
  return (
    <div className="rounded-[18px] bg-white p-3.5 text-[12px]">
      <div className="flex items-center gap-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#111]" />
        <span className="font-semibold">12 Aba Road, GRA Phase 2</span>
      </div>
      <div className="ml-[4px] h-3 border-l-2 border-dotted border-black/25" />
      <div className="flex items-center gap-2.5">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: RED }}
        />
        <span className="font-semibold">Trans Amadi</span>
      </div>
      <div className="mt-3 flex gap-1.5">
        {["Regular", "Impromptu", "Premium"].map((t, i) => (
          <span
            key={t}
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${i === 0 ? "bg-[#111] text-white" : "bg-black/[.06] text-black/60"}`}
          >
            {t}
          </span>
        ))}
      </div>
      <div
        className="mt-3 flex items-center justify-between rounded-[12px] px-3 py-2 text-white"
        style={{ backgroundColor: RED }}
      >
        <span className="font-semibold">Book rider</span>
        <span className="font-black">₦5,000</span>
      </div>
    </div>
  );
}

function TrackPreview() {
  return (
    <div className="relative h-[150px] overflow-hidden rounded-[18px] bg-white">
      <svg
        viewBox="0 0 260 150"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <path
          d="M0 40 H260 M0 105 H260 M70 0 V150 M180 0 V150"
          stroke="#eef0f3"
          strokeWidth="14"
        />
        <path
          id="hw-route"
          d="M30 120 C 80 120, 70 40, 130 45 S 200 100, 230 30"
          stroke="#ffb3a6"
          strokeWidth="4"
          strokeDasharray="2 9"
          strokeLinecap="round"
        />
        <circle cx="30" cy="120" r="6" fill="#111" />
        <circle cx="230" cy="30" r="7" fill={RED} />
        <circle r="7" fill={RED} stroke="#fff" strokeWidth="3">
          <animateMotion
            dur="6s"
            repeatCount="indefinite"
            path="M30 120 C 80 120, 70 40, 130 45 S 200 100, 230 30"
          />
        </circle>
      </svg>
      <div className="absolute inset-x-2.5 bottom-2.5 flex items-center gap-2 rounded-[12px] bg-[#111] px-2.5 py-1.5 text-white">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-[#f8d3ea] text-[11px] font-black text-[#14133b]">
          C
        </span>
        <span className="text-[12px] font-bold">Chinedu O.</span>
        <span className="ml-auto text-[11px] text-white/70">4 min away</span>
      </div>
    </div>
  );
}

function DeliveredPreview() {
  return (
    <div className="space-y-2">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.6 }}
        className="flex items-center gap-3 rounded-[18px] bg-white p-3"
      >
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full"
          style={{ backgroundColor: RED }}
        >
          <PackageCheck size={20} className="text-white" />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-black">Delivered</span>
          <span className="block truncate text-[12px] text-black/55">
            PK-4C21B8 · handed over at the door
          </span>
        </span>
      </motion.div>
      <div className="flex items-center gap-2 rounded-[14px] bg-white/60 px-3 py-2 text-[12px] font-semibold text-black/60">
        <span className="h-2 w-2 rounded-full bg-[#25d366]" /> WhatsApp alert
        sent
      </div>
    </div>
  );
}

const PREVIEWS = [BookPreview, TrackPreview, DeliveredPreview];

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

        {/* fanned ticket cards, with a small app preview each */}
        <div className="relative">
          <ol className="relative mx-auto mt-16 grid max-w-5xl gap-6 md:mt-24 md:grid-cols-3 md:gap-0">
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
                  className="flex h-full min-h-[460px] flex-col justify-between gap-6 px-6 pb-10 pt-9 text-[#14133b] sm:px-8"
                  style={{
                    backgroundColor: bg,
                    borderRadius: 26,
                    WebkitMask: TICKET,
                    mask: TICKET,
                  }}
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <span
                        className="grid h-11 w-11 place-items-center rounded-[14px] text-white"
                        style={{ backgroundColor: chip }}
                      >
                        <Icon size={20} strokeWidth={2.2} />
                      </span>
                      <span className="text-[44px] font-black leading-none text-[#14133b]/10">
                        {n}
                      </span>
                    </div>
                    {React.createElement(PREVIEWS[i])}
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
      </div>
    </section>
  );
}
