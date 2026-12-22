// components/about/CompanyHero.tsx
"use client";

import React from "react";
import { motion, type Variants } from "framer-motion";
import DownloadButtons from "@/components/atoms/buttons/DownloadButtons";

export const CompanyHero: React.FC = () => {
  const itemVariants: Variants = {
    hidden: { y: 18, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 110, damping: 16 },
    },
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 },
    },
  };

  return (
    <section className="relative isolate bg-white px-4 pb-6 pt-28 font-['Lufga'] text-[#111] sm:px-6 md:pt-36 lg:px-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="mx-auto grid max-w-6xl items-end gap-8 md:grid-cols-[1.3fr_1fr] md:gap-12"
      >
        <div>
          <motion.p
            variants={itemVariants}
            className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/45"
          >
            <span className="h-px w-8 bg-black/30" /> About Pickars
          </motion.p>
          <motion.h1
            variants={itemVariants}
            className="mt-5 text-[48px] font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-[84px]"
          >
            Get your goods
            <br />
            <span className="whitespace-nowrap">
              <span
                className="inline-block -rotate-3 rounded-[0.22em] px-[0.2em] pb-[0.08em] text-white"
                style={{ backgroundColor: "#ff0000" }}
              >
                going
              </span>
              <span className="text-[#ff0000]">.</span>
            </span>
          </motion.h1>
        </div>
        <motion.div
          variants={itemVariants}
          className="flex flex-col items-start gap-6 md:pb-3"
        >
          <p className="max-w-md text-[17px] leading-relaxed text-black/60">
            Built for the hustle of Garden City. Pickars eliminates the friction
            of traditional logistics, empowering vendors, creators, and everyday
            senders with instant, dependable doorstep dispatch.
          </p>
          <DownloadButtons isHalf alignLeft />
        </motion.div>
      </motion.div>
    </section>
  );
};
