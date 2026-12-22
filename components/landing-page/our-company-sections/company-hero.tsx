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
    <section className="relative isolate overflow-hidden bg-[#fff] pt-36 pb-0 font-['Lufga'] text-gray-900 md:pt-48 md:pb-0 mx-auto flex flex-col items-center justify-center text-center">
      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-12 px-4 sm:px-6 lg:gap-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex w-full flex-col items-center text-center"
        >
          <motion.h1
            variants={itemVariants}
            className="mb-5 text-4xl font-black leading-[1.05] tracking-tight text-gray-900 sm:text-6xl md:text-7xl lg:text-6xl"
          >
            Get your goods{" "}
            <span className="whitespace-nowrap">
              <span
                className="inline-block -rotate-3 rounded-[0.22em] px-[0.2em] pb-[0.08em] text-white"
                style={{ backgroundColor: "#ff0000" }}
              >
                going
              </span>
              <span className="text-[#FF0000]">.</span>
            </span>
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="mb-9 max-w-xl text-[16px] sm:text-[19px] font-medium leading-relaxed text-gray-600"
          >
            Built for the hustle of Garden City. Pickars eliminates the friction
            of traditional logistics, empowering vendors, creators, and everyday
            senders with instant, dependable doorstep dispatch.
          </motion.p>
          <DownloadButtons />
        </motion.div>
      </div>
    </section>
  );
};
