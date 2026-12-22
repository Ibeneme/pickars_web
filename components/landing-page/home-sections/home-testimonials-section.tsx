"use client";

/**
 * Home: "Words on the street". A poster carousel on black: tall, brightly
 * coloured cards, the chosen one large in the middle and its neighbours
 * peeking in smaller. Each card has a short headline in white capitals on a
 * tilted black panel, the quote and the person. Arrows, dots, a click on a
 * side card or a swipe change it.
 */
import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface TestimonialItem {
  id: number;
  quote: string;
  author: string;
  role: string;
  tag: string;
}

const testimonials: TestimonialItem[] = [
  {
    id: 1,
    quote:
      "Pickars has completely transformed how I handle customer deliveries for my online boutique in GRA. Packages get to my buyers across Port Harcourt in record time without any stress!",
    author: "Chiamaka Okoro",
    role: "Boutique Owner, GRA",
    tag: "Merchant",
  },
  {
    id: 2,
    quote:
      "The live map tracking is a game-changer! I can sit in my office in Trans-Amadi and watch my dispatch rider deliver documents right to my client's doorstep in real-time.",
    author: "Tariq Briggs",
    role: "Operations Manager, Trans-Amadi",
    tag: "Live Map",
  },
  {
    id: 3,
    quote:
      "I run a small bakery, and handling fragile cakes used to be a nightmare until I started using Pickars. Their riders are careful, punctual, and extremely polite.",
    author: "Blessing Nnamdi",
    role: "Baker & Vendor, Ada George",
    tag: "Secure",
  },
  {
    id: 4,
    quote:
      "Lightning-fast delivery across Borikiri and Garrison. Whenever I need a package picked up urgently, Pickars never disappoints. Best dispatch service in PH!",
    author: "Godwin Etim",
    role: "E-commerce Seller",
    tag: "Speed",
  },
  {
    id: 5,
    quote:
      "Booking a bike takes less than a minute on the app. Upfront pricing means no hidden charges or arguing with riders over delivery fees. Highly recommended!",
    author: "Dr. Evelyn Peters",
    role: "Pharmacist, Rumuola",
    tag: "Easy App",
  },
  {
    id: 6,
    quote:
      "As someone who sends multiple parcels daily across town, their budget-friendly merchant rates have saved me so much money while keeping my customers happy.",
    author: "Kenneth Woke",
    role: "Gadget Store Owner, Mile 3",
    tag: "Affordable",
  },
  {
    id: 7,
    quote:
      "Reliable, professional, and super fast. Pickars handles our corporate document runs across Port Harcourt seamlessly. Exceptional service all round.",
    author: "Precious Dike",
    role: "Legal Consultant, Old GRA",
    tag: "Corporate",
  },
  {
    id: 8,
    quote:
      "I love how smooth the whole experience is. From ordering to drop-off, everything feels modern, secure, and built specifically for people living in PH.",
    author: "Samuel Jumbo",
    role: "Regular Customer, Eleme",
    tag: "Punctual",
  },
];

// short poster headline per quote (same order as above)
const HEADLINES = [
  "Record time. Zero stress.",
  "Watch it live.",
  "Careful with my cakes.",
  "Never disappoints.",
  "No hidden fees.",
  "Saves me money.",
  "Seamless, all round.",
  "Built for PH.",
];
const COLORS = ["#8cff2e", "#c59af7", "#ff2a1f", "#ffc21a"]; // 4 divides 8, so neighbours never match
const RED = "#ff0000";
const ease = [0.2, 0.8, 0.2, 1] as const;
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, delay, ease },
});

const getInitials = (name: string) => {
  const words = name.split(" ").filter((w) => w && !/^dr\.?$/i.test(w));
  if (words.length === 0) return "";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
};

// black ticket panel: round notches bitten out of the top and bottom edges
const PANEL =
  "radial-gradient(circle 9px at 50% 0, #0000 98%, #000) top / 36px 51% repeat-x, radial-gradient(circle 9px at 50% 100%, #0000 98%, #000) bottom / 36px 51% repeat-x";

export default function HomeTestimonialsSection(): React.JSX.Element {
  const n = testimonials.length;
  const [active, setActive] = useState(0);
  const go = (d: number) => setActive((i) => (i + d + n) % n);
  // shortest signed distance from the active card, so the ring wraps
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      aria-roledescription="carousel"
      className="relative w-full overflow-hidden bg-black py-24 font-['Lufga'] text-white md:py-32"
    >
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <motion.p
          {...rise()}
          className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/45"
        >
          <span className="h-px w-8 bg-white/30" /> Testimonials{" "}
          <span className="h-px w-8 bg-white/30" />
        </motion.p>
        <motion.h2
          {...rise(0.08)}
          id="testimonials-title"
          className="mt-5 text-[48px] font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-[88px]"
        >
          Words on
          <br />
          the{" "}
          <span className="whitespace-nowrap">
            <motion.span
              initial={{ rotate: 0, scale: 0.7, opacity: 0 }}
              whileInView={{ rotate: -3, scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 14,
                delay: 0.35,
              }}
              className="inline-block rounded-[18px] px-4 pb-2 text-white sm:rounded-[26px] sm:px-6"
              style={{ backgroundColor: RED }}
            >
              street
            </motion.span>
            <span style={{ color: RED }}>.</span>
          </span>
        </motion.h2>
        <motion.p
          {...rise(0.16)}
          className="mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-white/55"
        >
          Hear what everyday senders and merchants have to say about their
          experience with Pickars.
        </motion.p>
      </div>

      {/* stage */}
      <motion.div
        {...rise(0.2)}
        className="relative mx-auto mt-14 h-[460px] w-full touch-pan-y sm:h-[540px] md:mt-16"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60) go(1);
          else if (info.offset.x > 60) go(-1);
        }}
      >
        {testimonials.map((t, i) => {
          const d = offsetOf(i);
          const on = d === 0;
          const visible = Math.abs(d) <= 2;
          const color = COLORS[i % COLORS.length];
          return (
            <motion.article
              key={t.id}
              aria-hidden={!on}
              onClick={() => !on && setActive(i)}
              initial={false}
              animate={{
                x: `calc(-50% + ${d} * min(78vw, 400px))`,
                scale: on ? 1 : 0.86,
                opacity: visible ? 1 : 0,
                zIndex: 10 - Math.abs(d),
              }}
              transition={{ duration: 0.55, ease }}
              className={`absolute left-1/2 top-0 flex h-full w-[74vw] max-w-[380px] flex-col justify-between overflow-hidden rounded-[28px] p-6 text-black sm:p-7 ${
                on ? "" : "cursor-pointer"
              }`}
              style={{
                backgroundColor: color,
                pointerEvents: visible ? "auto" : "none",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  {t.tag}
                </span>
                <span className="text-[12px] font-bold tabular-nums text-black/55">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              <div
                className="bg-black px-6 py-8 text-white sm:px-7 sm:py-9"
                style={{
                  WebkitMask: PANEL,
                  mask: PANEL,
                  borderRadius: 20,
                  transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
                }}
              >
                <p className="text-[34px] font-black leading-[0.95] tracking-tight sm:text-[44px]">
                  {HEADLINES[i]}
                </p>
              </div>

              <div>
                <p className="line-clamp-3 text-[14px] font-medium leading-snug text-black/80">
                  “{t.quote}”
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black text-[13px] font-bold text-white">
                    {getInitials(t.author)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-black">
                      {t.author}
                    </span>
                    <span className="block truncate text-[12px] font-medium text-black/60">
                      {t.role}
                    </span>
                  </span>
                </div>
              </div>
            </motion.article>
          );
        })}
      </motion.div>

      {/* controls */}
      <div className="mt-10 flex items-center justify-center gap-6">
        <button
          type="button"
          aria-label="Previous testimonial"
          onClick={() => go(-1)}
          className="grid h-12 w-12 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white hover:text-black"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex gap-2">
          {testimonials.map((t, i) => (
            <button
              key={t.id}
              type="button"
              aria-label={`Show testimonial ${i + 1}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              className={`h-2 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-white" : "w-2 bg-white/30 hover:bg-white/60"}`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next testimonial"
          onClick={() => go(1)}
          className="grid h-12 w-12 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white hover:text-black"
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
