"use client";

/**
 * App Features: "why Pickars". A photo card with a live delivery chip on it,
 * beside three feature cards (upfront pricing, live tracking, vetted riders),
 * each with a colourful shape icon.
 */
import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Wallet, MapPin, ShieldCheck } from "lucide-react";
import appMockup from "@/assets/landing-page-images/phone-in-pocket.svg";

const RED = "#ff0000";
const ease = [0.2, 0.8, 0.2, 1] as const;
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, delay, ease },
});

const FEATURES = [
  {
    number: "01",
    title: "Fair & upfront pricing",
    description:
      "Budget-friendly delivery rates with zero hidden fees, whether you're sending a quick item or managing daily business shipments.",
    Icon: Wallet,
    color: "#111111",
    round: false,
  },
  {
    number: "02",
    title: "Live GPS tracking",
    description:
      "Follow your rider on an interactive map in real time, from the moment they pick up your item until it's safely dropped off.",
    Icon: MapPin,
    color: "#111111",
    round: true,
  },
  {
    number: "03",
    title: "Vetted & safe handling",
    description:
      "Your packages are handled by verified, trained riders committed to swift and secure door-to-door delivery.",
    Icon: ShieldCheck,
    color: "#111111",
    round: false,
  },
];

export default function AppFeaturesHero() {
  return (
    <section className="relative bg-white py-24 font-['Lufga'] text-[#111] md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* header */}
        <div className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr] md:gap-12">
          <div>
            <motion.p
              {...rise()}
              className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/45"
            >
              <span className="h-px w-8 bg-black/30" /> App features
            </motion.p>
            <motion.h2
              {...rise(0.08)}
              className="mt-5 text-[48px] font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-[88px]"
            >
              Built for speed,
              <br />
              made for{" "}
              <span className="whitespace-nowrap">
                <span
                  className="inline-block -rotate-3 rounded-[0.22em] px-[0.2em] pb-[0.08em] text-white"
                  style={{ backgroundColor: RED }}
                >
                  trust
                </span>
                <span style={{ color: RED }}>.</span>
              </span>
            </motion.h2>
          </div>
          <motion.p
            {...rise(0.16)}
            className="max-w-md text-[16px] leading-relaxed text-black/60 md:pb-3"
          >
            Discover why individuals and businesses across Port Harcourt rely on
            Pickars for their daily deliveries.
          </motion.p>
        </div>

        {/* photo + features */}
        <div className="mt-14 grid gap-4 lg:grid-cols-12">
          <motion.div
            {...rise(0.1)}
            className="relative min-h-[440px] overflow-hidden rounded-[32px] bg-black lg:col-span-7 lg:min-h-[640px]"
          >
            <Image
              src={appMockup}
              alt="A customer checking a Pickars delivery on their phone"
              fill
              sizes="(min-width: 1024px) 700px, 100vw"
              className="object-cover"
            />
            {/* live delivery chip */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-[22px] bg-white p-3.5 sm:bottom-6 sm:left-6 sm:right-auto sm:w-[340px]">
              <span
                className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full"
                style={{ backgroundColor: RED }}
              >
                <MapPin size={18} className="text-white" />
                <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
              </span>
              <div className="min-w-0">
                <p
                  className="text-[11px] font-bold uppercase tracking-widest"
                  style={{ color: RED }}
                >
                  Live · PK-4C21B8
                </p>
                <p className="truncate text-[15px] font-bold">
                  On the way to Trans Amadi
                </p>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col gap-4 lg:col-span-5">
            {FEATURES.map(
              ({ number, title, description, Icon, color, round }, i) => (
                <motion.div
                  key={number}
                  {...rise(0.15 + 0.08 * i)}
                  className="group flex flex-1 flex-col justify-between gap-6 rounded-[28px] bg-[#f4f4f4] p-6 transition-colors duration-300 hover:bg-[#ececec] sm:p-7"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`grid h-14 w-14 place-items-center transition-transform duration-300 group-hover:-rotate-6 ${round ? "rounded-full" : "rounded-[16px]"}`}
                      style={{ backgroundColor: color }}
                    >
                      <Icon
                        size={24}
                        strokeWidth={2.4}
                        className="text-white"
                      />
                    </span>
                    <span className="text-[13px] font-semibold tabular-nums text-black/30">
                      {number}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[22px] font-bold leading-tight tracking-tight">
                      {title}
                    </h3>
                    <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-black/55">
                      {description}
                    </p>
                  </div>
                </motion.div>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
