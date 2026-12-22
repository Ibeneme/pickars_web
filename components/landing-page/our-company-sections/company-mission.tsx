// components/about/Mission.tsx
"use client";

import React from "react";
import Image from "next/image";
import { MapPinned, PackageCheck, ShieldCheck } from "lucide-react";
import { motion, type Variants } from "framer-motion";
import phoneInPocket from "@/assets/landing-page-images/phone-in-pocket.svg";
import photo from "@/assets/landing-page-images/home-hero.svg";

const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const scaleInVariant: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

export const CompanyMission: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#fff]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 md:space-y-8">
        {/* Why we built Pickars: phone photo + problem / answer cards */}
        <div className="grid gap-4 md:gap-5 lg:grid-cols-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={scaleInVariant}
            className="relative min-h-[420px] overflow-hidden rounded-[32px] sm:rounded-[40px] lg:col-span-5 lg:min-h-[620px]"
          >
            <Image
              src={phoneInPocket}
              alt="A Pickars customer checking a delivery on their phone"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </motion.div>

          <div className="flex flex-col gap-4 md:gap-5 lg:col-span-7">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeUpVariant}
              className="rounded-[32px] bg-white px-2 pb-2 pt-4 sm:rounded-[40px]"
            >
              <h2 className="font-['Lufga'] text-[44px] font-black leading-[0.95] tracking-tight text-[#111] sm:text-6xl">
                Why we built
                <br />
                <span className="whitespace-nowrap">
                  <span
                    className="inline-block -rotate-3 rounded-[0.22em] px-[0.2em] pb-[0.08em] text-white"
                    style={{ backgroundColor: "#ff0000" }}
                  >
                    Pickars
                  </span>
                  <span className="text-[#ff0000]">.</span>
                </span>
              </h2>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeUpVariant}
              className="flex-1 rounded-[32px] bg-[#f4f4f6] p-7 font-['Lufga'] sm:rounded-[40px] sm:p-9"
            >
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-black/40">
                The problem
              </p>
              <p className="mt-3 text-[18px] leading-relaxed text-[#111] sm:text-[20px]">
                Sending items across Port Harcourt shouldn&apos;t require
                countless phone calls, unreliable dispatchers, or endless
                tracking anxiety.
              </p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeUpVariant}
              className="flex-1 rounded-[32px] bg-black p-7 font-['Lufga'] text-white sm:rounded-[40px] sm:p-9"
            >
              <p
                className="text-[12px] font-bold uppercase tracking-[0.18em]"
                style={{ color: "#ff0000" }}
              >
                How we fix it
              </p>
              <p className="mt-3 text-[20px] font-semibold leading-snug text-white sm:text-[24px]">
                One app to book a rider, watch every turn on a live map, and
                know exactly who&apos;s carrying your package, right up to your
                door.
              </p>
              <ul className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    Icon: MapPinned,
                    title: "Live map",
                    text: "See your rider move in real time",
                  },
                  {
                    Icon: ShieldCheck,
                    title: "Vetted riders",
                    text: "Every rider is verified by us",
                  },
                  {
                    Icon: PackageCheck,
                    title: "Door to door",
                    text: "Handed over at the door, not the gate",
                  },
                ].map(({ Icon, title, text }) => (
                  <li key={title} className="rounded-[20px] bg-white/[.07] p-4">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-[12px]"
                      style={{ backgroundColor: "#ff0000" }}
                    >
                      <Icon size={18} strokeWidth={2.2} />
                    </span>
                    <p className="mt-3 text-[15px] font-bold">{title}</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-white/55">
                      {text}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Bottom Banner Image */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUpVariant}
          className="relative overflow-hidden rounded-[32px] sm:rounded-[40px] w-full h-[350px] sm:h-[450px] md:h-[500px]"
        >
          <Image
            src={photo}
            alt="Pickars riders delivering across the city"
            fill
            className="object-cover"
            sizes="100vw"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Text Overlay */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 z-10"
          >
            <p className="text-white text-4xl sm:text-6xl font-black tracking-tighter font-['Lufga']">
              Pickars<span style={{ color: "#ff0000" }}>.</span>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
