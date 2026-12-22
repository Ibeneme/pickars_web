"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { faqData } from "./faq-data";

const ACCENT = "#FF0000"; // open question + highlights (swap for any colour)
const WHATSAPP_NUMBER = "2349164860591"; // 0916 486 0591
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Pickars! I have a question.",
)}`;

interface FAQsClientPageProps {
  initialOpenId?: string | null; // Pass specific FAQ ID to open by default (e.g., "01")
  limit?: number; // Pass a number to limit how many FAQs are displayed from the top
  ids?: string[]; // Pass an array of specific FAQ IDs to select/show exactly those questions (e.g., ["01", "03", "07"])
}

/* 12-point burst, drawn once */
const burstPath = (() => {
  const points = 12;
  const outer = 11;
  const inner = 8.4;
  const c = 12;
  return (
    Array.from({ length: points * 2 }, (_, i) => {
      const r = i % 2 === 0 ? outer : inner;
      const a = (Math.PI * i) / points - Math.PI / 2;
      return `${i === 0 ? "M" : "L"}${(c + r * Math.cos(a)).toFixed(2)} ${(
        c +
        r * Math.sin(a)
      ).toFixed(2)}`;
    }).join("") + "Z"
  );
})();

const Burst: React.FC<{ className?: string; spin?: boolean }> = ({
  className,
  spin = false,
}) => {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
      animate={spin && !reduce ? { rotate: 360 } : undefined}
      transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
    >
      <path d={burstPath} />
    </motion.svg>
  );
};

/* plus sign that turns into a minus when the question is open */
const PlusMinus: React.FC<{ open: boolean }> = ({ open }) => (
  <span
    aria-hidden="true"
    className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-current"
  >
    <span className="absolute h-[1.5px] w-3.5 rounded bg-current" />
    <span
      className={`absolute h-3.5 w-[1.5px] rounded bg-current transition-transform duration-300 ${
        open ? "scale-y-0" : "scale-y-100"
      }`}
    />
  </span>
);

const FAQsClientPage: React.FC<FAQsClientPageProps> = ({
  initialOpenId = faqData[0]?.id ?? null,
  limit,
  ids,
}) => {
  const [activeId, setActiveId] = useState<string | null>(initialOpenId);

  const toggle = (id: string) =>
    setActiveId((current) => (current === id ? null : id));

  const [query, setQuery] = useState("");

  // Filter or limit the FAQs based on the props provided
  let displayedFAQs = faqData;
  if (ids && ids.length > 0) {
    displayedFAQs = faqData.filter((faq) => ids.includes(faq.id));
  } else if (limit) {
    displayedFAQs = faqData.slice(0, limit);
  }
  const q = query.trim().toLowerCase();
  const shown = q
    ? displayedFAQs.filter((f) =>
        `${f.question} ${f.answer}`.toLowerCase().includes(q),
      )
    : displayedFAQs;

  return (
    <section className="relative min-h-[85vh] w-full bg-white px-4 pb-24 pt-40 font-['Lufga'] text-black sm:px-6 md:pt-48 lg:px-8">
      {/* centred header + search */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-6 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/45">
          <span className="h-px w-8 bg-black/30" /> FAQs{" "}
          <span className="h-px w-8 bg-black/30" />
        </p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="text-[clamp(3rem,12vw,6.5rem)] font-black leading-[0.95] tracking-tight"
        >
          Questions,
          <br />
          <span className="whitespace-nowrap">
            <motion.span
              initial={{ rotate: 0, scale: 0.7, opacity: 0 }}
              animate={{ rotate: -3, scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 14,
                delay: 0.3,
              }}
              className="inline-block rounded-[0.22em] px-[0.2em] pb-[0.08em] text-white"
              style={{ backgroundColor: ACCENT }}
            >
              answered
            </motion.span>
            <span style={{ color: ACCENT }}>.</span>
          </span>
        </motion.h1>
        <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-black/60">
          Quick answers about sending, receiving and getting around with
          Pickars.
        </p>

        <label className="mx-auto mt-10 flex max-w-xl items-center gap-3 rounded-full bg-[#f4f4f6] px-6 py-4 focus-within:ring-2 focus-within:ring-black">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0 text-black/40"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions"
            aria-label="Search FAQs"
            className="w-full bg-transparent text-[16px] font-medium outline-none placeholder:text-black/40"
          />
        </label>
      </div>

      {/* numbered question list */}
      <div
        className="mx-auto mt-14 max-w-3xl border-t border-black/10"
        role="list"
      >
        {shown.length === 0 && (
          <p className="py-12 text-center text-black/50">
            No questions match “{query}”. Try another word or chat with us
            below.
          </p>
        )}
        {shown.map((faq, i) => {
          const isOpen = faq.id === activeId;
          const panelId = `faq-panel-${faq.id}`;
          const buttonId = `faq-button-${faq.id}`;
          return (
            <motion.div
              key={faq.id}
              role="listitem"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * Math.min(i, 8), duration: 0.35 }}
              className={`rounded-[22px] px-5 transition-colors duration-300 sm:px-7 ${isOpen ? "bg-black text-white" : "hover:bg-[#fafafa]"}`}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  onClick={() => toggle(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="group flex w-full items-center gap-4 py-5 text-left sm:gap-6 sm:py-6"
                >
                  <span
                    className="w-8 shrink-0 text-[13px] font-semibold tabular-nums transition-colors"
                    style={{
                      color: isOpen ? "rgba(255,255,255,.7)" : "rgba(0,0,0,.3)",
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-[17px] font-semibold tracking-tight sm:text-[19px]">
                    {faq.question}
                  </span>
                  <span
                    className="rounded-full transition-colors"
                    style={{ color: isOpen ? "#fff" : "#000" }}
                  >
                    <PlusMinus open={isOpen} />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <p className="pb-7 pl-12 pr-2 text-[16px] leading-relaxed text-white/85 sm:pl-14 sm:pr-12 sm:text-[17px]">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* contact banner */}
      <div className="mx-auto mt-16 flex max-w-3xl flex-col items-start gap-6 rounded-[28px] bg-black p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div className="flex items-center gap-5">
          <Burst className="h-10 w-10 shrink-0" spin />
          <div>
            <h2 className="text-2xl font-bold leading-snug tracking-tight">
              Didn&apos;t find your answer?
            </h2>
            <p className="mt-1 text-base text-white/65">
              Message us on WhatsApp and we&apos;ll get back to you.
            </p>
          </div>
        </div>
        <a
          href={WHATSAPP_LINK}
          target="_blank"
          rel="noopener noreferrer"
          style={{ backgroundColor: ACCENT }}
          className="inline-flex shrink-0 items-center rounded-full px-6 py-3 text-sm font-black text-white transition-transform hover:-translate-y-0.5 sm:text-base"
        >
          Chat with us
        </a>
      </div>
    </section>
  );
};

export default FAQsClientPage;
