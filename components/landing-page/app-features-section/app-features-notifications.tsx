"use client";

/**
 * App Features: notifications. A stack of Pickars push notifications slides
 * in one by one (assigned, picked up, rider close, delivered) and loops,
 * beside the photo of the notifications on a phone.
 */
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Bell, MessageCircle, Link2 } from "lucide-react";
import notificationsMockup from "@/assets/landing-page-images/app-mockups/phone_g.svg";
import logo from "@/public/logo.svg";

const RED = "#ff0000";
const ease = [0.2, 0.8, 0.2, 1] as const;
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, delay, ease },
});

const NOTES = [
  {
    title: "Rider assigned",
    body: "Chinedu O. (RSH-482-KP) is heading to your pickup.",
  },
  {
    title: "Package picked up",
    body: "Your package left 12 Aba Road, GRA Phase 2.",
  },
  {
    title: "Your rider is close",
    body: "Chinedu O. is almost at Trans Amadi.",
  },
  {
    title: "Delivered",
    body: "PK-4C21B8 was delivered. Tap to rate your rider.",
  },
];
// how updates reach you: in-app push, WhatsApp status messages, a live link to share
const CHANNELS = [
  {
    Icon: Bell,
    title: "Push alerts",
    text: "Every stage, on your lock screen.",
  },
  {
    Icon: MessageCircle,
    title: "WhatsApp updates",
    text: "Status messages as your trip moves.",
  },
  {
    Icon: Link2,
    title: "Share a live link",
    text: "Let the receiver follow along too.",
  },
];
const STEP_MS = 2200;
const SHOW = 3; // how many notifications are visible at once
const AGO = ["now", "2m ago", "6m ago"]; // newest first

export default function AppFeaturesNotifications() {
  const stackRef = useRef<HTMLDivElement>(null);
  const seen = useInView(stackRef, { once: true, margin: "-100px" });
  const [count, setCount] = useState(0); // notifications delivered so far

  // add one notification every few seconds; after the last, pause and start over
  useEffect(() => {
    if (!seen) return;
    const done = count >= NOTES.length;
    const t = setTimeout(
      () => setCount(done ? 0 : count + 1),
      done ? STEP_MS * 2 : count === 0 ? 400 : STEP_MS,
    );
    return () => clearTimeout(t);
  }, [seen, count]);

  // newest on top
  const visible = NOTES.slice(0, count)
    .map((n, i) => ({ ...n, i }))
    .reverse()
    .slice(0, SHOW);

  return (
    <section className="relative bg-white py-24 font-['Lufga'] text-[#111] md:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <motion.p
            {...rise()}
            className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/45"
          >
            <span className="h-px w-8 bg-black/30" /> Notifications
          </motion.p>
          <motion.h2
            {...rise(0.08)}
            className="mt-5 text-[48px] font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-[80px]"
          >
            Never miss
            <br />
            an{" "}
            <span className="whitespace-nowrap">
              <span
                className="inline-block -rotate-3 rounded-[0.22em] px-[0.2em] pb-[0.08em] text-white"
                style={{ backgroundColor: RED }}
              >
                update
              </span>
              <span style={{ color: RED }}>.</span>
            </span>
          </motion.h2>
          <motion.p
            {...rise(0.16)}
            className="mt-5 max-w-md text-[16px] leading-relaxed text-black/60"
          >
            Real-time push notifications keep you informed at every step, from
            the moment a rider accepts to the second your package is handed
            over.
          </motion.p>

          {/* live notification stack */}
          <div
            ref={stackRef}
            className="relative mt-10 h-[268px] max-w-md"
            aria-live="polite"
          >
            <AnimatePresence initial={false}>
              {visible.map((n, pos) => (
                <motion.div
                  key={`${n.i}-${n.title}`}
                  layout
                  initial={{ opacity: 0, y: -24, scale: 0.96 }}
                  animate={{
                    opacity: pos === SHOW - 1 ? 0.55 : 1,
                    y: pos * 88,
                    scale: 1 - pos * 0.03,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.94,
                    transition: { duration: 0.25 },
                  }}
                  transition={{ duration: 0.5, ease }}
                  className="absolute inset-x-0 top-0 flex items-center gap-3 rounded-[22px] bg-[#f4f4f4] p-3.5"
                  style={{ zIndex: SHOW - pos, transformOrigin: "top center" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logo.src || logo}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-[12px]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-black/45">
                        Pickars
                      </p>
                      <p className="text-[11px] text-black/40">{AGO[pos]}</p>
                    </div>
                    <p className="text-[15px] font-bold leading-tight">
                      {n.title}
                    </p>
                    <p className="truncate text-[13px] text-black/55">
                      {n.body}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* channels */}
          <motion.ul
            {...rise(0.2)}
            className="mt-10 grid max-w-lg gap-5 border-t border-black/[.08] pt-8 sm:grid-cols-3"
          >
            {CHANNELS.map(({ Icon, title, text }) => (
              <li key={title}>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-black text-white">
                  <Icon size={17} />
                </span>
                <p className="mt-3 text-[15px] font-bold">{title}</p>
                <p className="mt-1 text-[13px] leading-snug text-black/55">
                  {text}
                </p>
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          {...rise(0.12)}
          className="relative min-h-[460px] overflow-hidden rounded-[32px] bg-[#f4f4f4] lg:min-h-[640px]"
        >
          <Image
            src={notificationsMockup}
            alt="Pickars delivery notifications on a phone's lock screen"
            fill
            sizes="(min-width: 1024px) 620px, 100vw"
            className="object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}
