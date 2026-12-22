"use client";

/**
 * App Features: delivery options. Black section: the photo of
 * the app's delivery picker beside Regular / Impromptu / Premium rows that you
 * can tap, styled like the picker in the app.
 */
import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, Zap, Star, MapPin, ArrowRight } from "lucide-react";
import redRiderImg from "@/assets/landing-page-images/delivery-options-ui.svg";
import { IOS_URL, ANDROID_URL } from "@/utils/constants";

const RED = "#ff0000";
const ease = [0.2, 0.8, 0.2, 1] as const;
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, delay, ease },
});

const TIERS = [
  {
    title: "Regular",
    description: "Reliable, budget-friendly deliveries for everyday packages.",
    tag: "Everyday",
    Icon: Clock,
    color: "#111111",
  },
  {
    title: "Impromptu",
    description: "Need it now? Get matched with a nearby rider in minutes.",
    tag: "Right now",
    Icon: Zap,
    color: "#111111",
  },
  {
    title: "Premium",
    description:
      "Priority handling and the fastest route for your most important items.",
    tag: "Priority",
    Icon: Star,
    color: "#111111",
  },
];

export default function AppFeaturesDeliveryOptions() {
  const [picked, setPicked] = useState(1);

  return (
    <section className="relative bg-black py-28 font-['Lufga'] text-white md:py-36">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* header */}
        <div className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr] md:gap-12">
          <div>
            <motion.p
              {...rise()}
              className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/45"
            >
              <span className="h-px w-8 bg-white/30" /> Delivery options
            </motion.p>
            <motion.h2
              {...rise(0.08)}
              className="mt-5 text-[48px] font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-[88px]"
            >
              Set your route,
              <br />
              pick your{" "}
              <span className="whitespace-nowrap">
                <span
                  className="inline-block -rotate-3 rounded-[0.22em] px-[0.2em] pb-[0.08em] text-white"
                  style={{ backgroundColor: RED }}
                >
                  speed
                </span>
                <span style={{ color: RED }}>.</span>
              </span>
            </motion.h2>
          </div>
          <motion.p
            {...rise(0.16)}
            className="max-w-md text-[16px] leading-relaxed text-white/55 md:pb-3"
          >
            Choose your pickup and drop-off, then pick the delivery option that
            fits your time and budget.
          </motion.p>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-2">
          {/* photo */}
          <motion.div
            {...rise(0.1)}
            className="relative min-h-[420px] overflow-hidden rounded-[32px] lg:min-h-[600px]"
          >
            <Image
              src={redRiderImg}
              alt="Choosing a delivery option in the Pickars app"
              fill
              sizes="(min-width: 1024px) 620px, 100vw"
              className="object-cover"
            />
          </motion.div>

          {/* picker */}
          <motion.div
            {...rise(0.18)}
            className="flex flex-col rounded-[32px] bg-white/[.04] p-4 sm:p-6"
          >
            {/* route */}
            <div className="flex gap-4 rounded-[22px] bg-white/[.05] p-5">
              <div className="flex flex-col items-center pt-1.5">
                <span className="h-3 w-3 rounded-full border-[3px] border-white" />
                <span className="my-1 w-px flex-1 border-l-2 border-dotted border-white/25" />
                <MapPin size={16} style={{ color: RED }} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                  Pickup
                </p>
                <p className="truncate text-[15px] font-semibold">
                  12 Aba Road, GRA Phase 2
                </p>
                <div className="my-3 h-px bg-white/10" />
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                  Drop-off
                </p>
                <p className="truncate text-[15px] font-semibold">
                  Trans Amadi Industrial Layout
                </p>
              </div>
            </div>

            <p className="mb-3 mt-6 px-1 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Select delivery option
            </p>
            <div
              role="radiogroup"
              aria-label="Delivery option"
              className="flex flex-1 flex-col gap-3"
            >
              {TIERS.map(({ title, description, tag, Icon, color }, i) => {
                const on = i === picked;
                return (
                  <button
                    key={title}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPicked(i)}
                    className={`flex flex-1 items-center gap-4 rounded-[22px] p-4 text-left transition-colors duration-300 sm:p-5 ${
                      on
                        ? "bg-white text-black"
                        : "bg-white/[.05] text-white hover:bg-white/[.09]"
                    }`}
                  >
                    <span
                      className="grid h-14 w-14 shrink-0 place-items-center rounded-[16px]"
                      style={{
                        backgroundColor: on ? color : "rgba(255,255,255,.1)",
                      }}
                    >
                      <Icon
                        size={24}
                        strokeWidth={2.4}
                        className="text-white"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-[18px] font-bold">{title}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${on ? "bg-black/[.06] text-black/60" : "bg-white/10 text-white/60"}`}
                        >
                          {tag}
                        </span>
                      </span>
                      <span
                        className={`mt-1 block text-[14px] leading-snug ${on ? "text-black/60" : "text-white/50"}`}
                      >
                        {description}
                      </span>
                    </span>
                    <span
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? "border-black" : "border-white/30"}`}
                      aria-hidden
                    >
                      {on ? (
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: RED }}
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <a
              href={IOS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (/android/i.test(navigator.userAgent))
                  e.currentTarget.href = ANDROID_URL;
              }}
              className="mt-4 flex items-center justify-between rounded-full bg-[#ff0000] py-2 pl-6 pr-2 text-[15px] font-bold text-white transition-colors hover:bg-white hover:text-black"
            >
              Book {TIERS[picked].title.toLowerCase()} in the app
              <span className="grid h-11 w-11 place-items-center rounded-full bg-black/15">
                <ArrowRight size={18} />
              </span>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
