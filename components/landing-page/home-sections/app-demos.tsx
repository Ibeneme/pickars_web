"use client";

/**
 * "From tap to doorstep": a phone that walks through the Pickars app:
 * booking, rider match, live tracking, calling the rider and delivery.
 * Screens are drawn in code (no screenshots) so they stay sharp and animate.
 * Auto-advances; hovering pauses; clicking a step jumps to it.
 */
import React, { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Phone,
  MicOff,
  Volume2,
  Check,
  Star,
  Share2,
  Headphones,
  Bell,
  Bike,
  Box,
  ArrowRight,
  ChevronLeft,
  ChevronDown,
  BadgeCheck,
  MessageCircle,
  Lock,
} from "lucide-react";
import { TornEdge, useInView, REVEAL_CSS } from "./sub-sections/demo-shared";

const RED = "#ff0000";
const STEP_MS = 7000;

type Step = { key: string; label: string; title: string; text: string; chips: string[] };

const STEPS: Step[] = [
  {
    key: "book",
    label: "01",
    title: "Book in a minute",
    text: "Tap Get a Dispatch Rider, add pickup, drop-off and what you're sending. The price shows before you confirm.",
    chips: ["Price before you book", "Multiple drop-offs", "Saved places"],
  },
  {
    key: "match",
    label: "02",
    title: "Matched with a verified rider",
    text: "Pickars finds a nearby rider in seconds. You see their name, bike, plate number and your tracking code.",
    chips: ["Verified riders", "Plate number shown", "Tracking code"],
  },
  {
    key: "track",
    label: "03",
    title: "Watch it move, live",
    text: "Follow every stage on the map: assigned, at pickup, in transit. Share a tracking link with whoever is receiving.",
    chips: ["Live map", "Shareable tracking link", "Delivery PIN"],
  },
  {
    key: "call",
    label: "04",
    title: "Call your rider in the app",
    text: "Call straight from your delivery, with its own Pickars ring tone. No airtime needed, just data.",
    chips: ["In-app calls", "Pickars ring tone", "Encrypted"],
  },
  {
    key: "done",
    label: "05",
    title: "Delivered, and rated",
    text: "Delivery completed, receipt in the app, and a quick rating for your rider. Then book again in a tap.",
    chips: ["In-app receipt", "Rate your rider", "Book again"],
  },
];

/* ---------------- phone screens (match the Pickars app, light theme) ---------------- */

const APP_BG = "#f4f4f4";
const MONO = "ui-monospace, 'Courier New', Courier, monospace";

/** Animated finger tap: a ring that appears at (x, y) after `delay` seconds. */
function Tap({ x, y, delay }: { x: string; y: string; delay: number }) {
  return (
    <span aria-hidden className="pointer-events-none absolute z-50" style={{ left: x, top: y }}>
      <span className="demo-tap block h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ animationDelay: `${delay}s` }} />
    </span>
  );
}

function RoundBtn({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`grid h-11 w-11 place-items-center rounded-full bg-white ${className}`}>
      {children}
    </span>
  );
}

/** Light street map like the app's (land, water, roads, POIs). */
function LightMap({ route = false, riderAt }: { route?: boolean; riderAt?: "moving" }) {
  const path = "M70 470 C 120 400, 110 350, 170 320 S 250 250, 240 190 S 290 110, 320 90";
  return (
    <svg viewBox="0 0 390 560" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="390" height="560" fill="#f2f2f2" />
      <path d="M0 0 L110 0 C 90 80, 130 140, 95 210 C 60 280, 90 360, 40 420 L0 470Z" fill="#cfe2fb" />
      <path d="M220 560 C 240 500, 300 470, 390 455 L390 560Z" fill="#cfe2fb" />
      <path d="M-10 520 L 400 60" stroke="#e3e3e3" strokeWidth="26" />
      <path d="M-10 520 L 400 60" stroke="#ebebeb" strokeWidth="18" />
      {[["M130 180 L 300 330"], ["M160 120 L 360 300"], ["M60 300 L 240 470"], ["M200 60 L 260 150 L 390 230"], ["M90 380 L 200 300"], ["M250 380 L 390 300"]].map(([d], i) => (
        <path key={i} d={d} stroke="#e4e4e4" strokeWidth="7" fill="none" strokeLinecap="round" />
      ))}
      <rect x="250" y="250" width="70" height="40" rx="8" fill="#dcefdc" />
      {/* POIs */}
      <g fontFamily="Lufga, sans-serif" fontSize="12" fill="#8a8a8a">
        <text x="185" y="120">St Catherine&apos;s Hospital</text>
        <text x="150" y="250">Lily Hospital</text>
        <text x="60" y="370">Apajo</text>
      </g>
      <circle cx="320" cy="115" r="9" fill="#ef4444" />
      <circle cx="245" cy="246" r="9" fill="#ef4444" />
      {route && (
        <>
          <path d={path} fill="none" stroke="#00000018" strokeWidth="10" strokeLinecap="round" />
          <path d={path} className="demo-route" fill="none" stroke={RED} strokeWidth="5" strokeLinecap="round" />
          <circle cx="70" cy="470" r="8" fill="#111" stroke="#fff" strokeWidth="3" />
          <circle cx="320" cy="90" r="9" fill="#fff" stroke={RED} strokeWidth="5" />
          {riderAt && (
            <g className="demo-rider" style={{ offsetPath: `path("${path}")` }}>
              <circle r="16" fill="#fff" stroke="#111" strokeWidth="2" />
              <text y="5" textAnchor="middle" fontSize="15">🏍️</text>
            </g>
          )}
        </>
      )}
    </svg>
  );
}

function Sheet({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`absolute inset-x-0 bottom-0 rounded-t-[28px] px-5 pb-6 pt-3 ${className}`} style={{ backgroundColor: APP_BG }}>
      <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-black/15" />
      {children}
    </div>
  );
}

/** 1. Home → Send a package (the form slides in after the tap). */
function BookScreen() {
  return (
    <div className="relative h-full overflow-hidden" style={{ backgroundColor: APP_BG }}>
      {/* home */}
      <div className="demo-out absolute inset-0" style={{ animationDelay: "2s" }}>
        <LightMap />
        <div className="absolute inset-x-4 top-3 flex justify-between">
          <RoundBtn>
            <span className="space-y-[3px]">
              <i className="block h-[2px] w-4 rounded bg-black" />
              <i className="block h-[2px] w-4 rounded bg-black" />
              <i className="block h-[2px] w-4 rounded bg-black" />
            </span>
          </RoundBtn>
          <span className="flex gap-2">
            <RoundBtn><Headphones size={17} /></RoundBtn>
            <RoundBtn><Bell size={17} /></RoundBtn>
          </span>
        </div>
        <span className="absolute left-[48%] top-[47%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-red-500/10">
          <span className="h-3.5 w-3.5 rounded-full border-2 border-white" style={{ backgroundColor: RED }} />
        </span>
        <Sheet>
          <p className="text-[19px] font-bold text-black">Send your Package(s)</p>
          <p className="mt-0.5 text-[12px] text-black/50">A nearby rider will be matched to you shortly</p>
          <div className="mt-4 flex items-center gap-3 rounded-full bg-black p-1.5 pr-4 text-white">
            <span className="grid h-10 w-10 place-items-center rounded-full" style={{ backgroundColor: RED }}>
              <Bike size={18} />
            </span>
            <span className="flex-1 text-[14px] font-bold">Get a Dispatch Rider</span>
            <ArrowRight size={16} />
          </div>
          <div className="mt-2.5 flex items-center gap-3 rounded-full border border-dashed border-black/15 p-1.5 pr-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-black/5"><Box size={16} /></span>
            <span className="flex-1 text-[13px] font-semibold text-black/45">Track Your Package</span>
          </div>
        </Sheet>
        <Tap x="50%" y="83%" delay={1.2} />
      </div>

      {/* send a package */}
      <div className="demo-in absolute inset-0 px-4 pt-3" style={{ animationDelay: "2s", backgroundColor: APP_BG }}>
        <div className="flex items-center gap-3">
          <RoundBtn><ChevronLeft size={18} /></RoundBtn>
          <div>
            <p className="text-[9px] font-semibold tracking-[0.2em]" style={{ color: RED, fontFamily: MONO }}>PICKARS</p>
            <p className="text-[17px] font-bold text-black">Send a package</p>
          </div>
        </div>
        <div className="mt-4 rounded-[22px] bg-white p-3.5">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-black" />
            <div className="min-w-0">
              <p className="text-[10px] text-black/40">Pickup</p>
              <p className="demo-type truncate text-[13px] font-semibold text-black" style={{ animationDelay: "2.6s" }}>12 Aba Road, GRA Phase 2</p>
            </div>
          </div>
          <div className="my-2 ml-[4px] h-4 border-l-2 border-dashed border-black/15" />
          <div className="flex items-center gap-3">
            <MapPin size={11} color={RED} strokeWidth={3} />
            <div className="min-w-0">
              <p className="text-[10px] text-black/40">Drop-off</p>
              <p className="demo-type truncate text-[13px] font-semibold text-black" style={{ animationDelay: "3.3s" }}>Trans Amadi Industrial Layout</p>
            </div>
          </div>
        </div>
        <p className="mt-4 px-1 text-[11px] font-semibold text-black/45">Describe the item(s)</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["Documents", "Food & Meals", "Electronics", "Fragile / Box", "Groceries", "Clothing / Apparel"].map((c) => (
            <span
              key={c}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${c === "Fragile / Box" ? "demo-pick bg-white text-black/60" : "bg-white text-black/60"}`}
              style={c === "Fragile / Box" ? { animationDelay: "4.2s" } : undefined}
            >
              {c}
            </span>
          ))}
        </div>
        <div className="mt-3 space-y-2">
          {[["Receiver's Name", "Ada Okoro"], ["Receiver's Phone Number", "0803 000 0000"]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-[#66666645] bg-white px-3.5 py-2">
              <p className="text-[9px] text-black/40">{l}</p>
              <p className="text-[12px] font-semibold text-black">{v}</p>
            </div>
          ))}
        </div>
        <div className="demo-toast absolute inset-x-4 bottom-[92px] rounded-2xl bg-black px-4 py-2.5 text-[11px] font-semibold text-white" style={{ animationDelay: "4.8s" }}>
          Calculated total distance and price!
        </div>
        <div className="absolute inset-x-4 bottom-6 flex items-center justify-between rounded-full bg-black p-1.5 pl-5 text-white">
          <span>
            <span className="block text-[10px] text-white/55">Courier · upfront</span>
            <span className="block text-[17px] font-bold">₦5,000</span>
          </span>
          <span className="rounded-full px-5 py-3 text-[13px] font-bold" style={{ backgroundColor: RED }}>Continue</span>
        </div>
        <Tap x="78%" y="94%" delay={5.4} />
      </div>
    </div>
  );
}

/** 2. Finding you a rider → Assigned. */
function MatchScreen() {
  return (
    <div className="relative h-full overflow-hidden" style={{ backgroundColor: APP_BG }}>
      <LightMap />
      <div className="absolute inset-x-4 top-3"><RoundBtn><ChevronLeft size={18} /></RoundBtn></div>
      <span className="absolute left-1/2 top-[36%] grid h-40 w-40 -translate-x-1/2 -translate-y-1/2 place-items-center">
        <span className="demo-ping absolute inset-0 rounded-full" style={{ backgroundColor: `${RED}20` }} />
        <span className="demo-ping absolute inset-6 rounded-full" style={{ backgroundColor: `${RED}30`, animationDelay: ".6s" }} />
        <span className="h-4 w-4 rounded-full border-2 border-white" style={{ backgroundColor: RED }} />
      </span>
      {/* searching */}
      <Sheet className="demo-out" >
        <p className="text-[18px] font-bold text-black">Finding you a rider</p>
        <p className="mt-0.5 text-[12px] text-black/50">Matching with nearby riders in your area</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-black/10">
          <div className="demo-indeterminate h-full w-1/3 rounded-full" style={{ backgroundColor: RED }} />
        </div>
        <div className="mt-4 rounded-full border border-black/10 py-3 text-center text-[13px] font-semibold text-black/60">Cancel ride</div>
      </Sheet>
      {/* assigned */}
      <Sheet className="demo-in" >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white" style={{ fontFamily: MONO }}>Assigned</span>
          <span className="rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-bold" style={{ fontFamily: MONO }}>PK-4C21B8</span>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-[22px] bg-white p-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#ffe7a3] text-[18px] font-bold">C</span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 whitespace-nowrap text-[15px] font-bold text-black">Chinedu O. <BadgeCheck size={15} color="#16a34a" /></p>
            <p className="text-[11px] text-black/50">Bajaj Boxer · Pickars rider</p>
          </div>
          <span className="rounded-lg border border-black/15 px-2 py-1 text-[11px] font-bold" style={{ fontFamily: MONO }}>RSH-482-KP</span>
        </div>
        <p className="mt-3 px-1 text-[13px] font-semibold text-black">Heading to your pickup</p>
        <div className="mt-3 flex gap-2">
          <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-black py-3 text-[13px] font-bold text-white">
            <Phone size={14} /> Call in app
          </span>
          <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white py-3 text-[13px] font-bold text-black">
            <MessageCircle size={14} /> Message
          </span>
        </div>
      </Sheet>
    </div>
  );
}

/** 3. In transit with the live route + shareable tracking link. */
function TrackScreen() {
  const stages = ["Assigned", "At your pickup now", "In transit", "Delivered"];
  return (
    <div className="relative h-full overflow-hidden" style={{ backgroundColor: APP_BG }}>
      <div className="absolute inset-x-0 top-0 h-[62%]">
        <LightMap route riderAt="moving" />
      </div>
      <div className="absolute inset-x-4 top-3 flex justify-between">
        <RoundBtn><ChevronLeft size={18} /></RoundBtn>
        <span className="flex items-center gap-1.5 self-center rounded-full bg-white px-3 py-2 text-[11px] font-bold">
          <span className="demo-blink h-2 w-2 rounded-full" style={{ backgroundColor: RED }} /> Live
        </span>
      </div>
      <Sheet>
        <div className="flex items-center justify-between">
          <span className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white" style={{ backgroundColor: RED, fontFamily: MONO }}>In transit</span>
          <span className="text-[11px] font-bold text-black/50" style={{ fontFamily: MONO }}>PK-4C21B8</span>
        </div>
        <p className="mt-2 text-[17px] font-bold text-black">On the way to Trans Amadi</p>
        <p className="text-[11px] text-black/50">Chinedu O. · Bajaj Boxer · RSH-482-KP</p>
        <div className="mt-3 flex gap-1">
          {stages.map((s, i) => (
            <span key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
              <span className={`block h-full rounded-full ${i === 2 ? "demo-fill" : ""}`} style={{ backgroundColor: RED, width: i < 2 ? "100%" : i === 2 ? undefined : "0%" }} />
            </span>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[9px] font-semibold text-black/40">
          <span>Assigned</span><span>Pickup</span><span className="text-black">In transit</span><span>Delivered</span>
        </div>
        <span className="mt-3.5 flex items-center justify-center gap-1.5 rounded-full bg-black py-3 text-[13px] font-bold text-white">
          <Share2 size={14} /> Share tracking link
        </span>
      </Sheet>
      <Tap x="50%" y="92%" delay={3.6} />
      <div className="demo-toast absolute inset-x-4 top-16 rounded-2xl bg-black px-4 py-2.5 text-[11px] font-semibold text-white" style={{ animationDelay: "4s" }}>
        Tracking link copied: pickars.com/track/…
      </div>
    </div>
  );
}

/** 4. The real in-app call screen (same backdrop, pill and controls). */
function CallScreen() {
  return (
    <div className="relative h-full overflow-hidden bg-black text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/demo/callbg.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-black/35" />
      <div className="relative flex h-full flex-col items-center px-4 pt-3">
        <div className="flex w-full items-center justify-between">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 backdrop-blur"><ChevronDown size={18} /></span>
          <span className="flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-semibold backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-[#22c55e]" /> <span className="demo-swap" data-a="Ringing…" data-b="00:04" />
          </span>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 backdrop-blur"><Lock size={15} /></span>
        </div>
        <div className="relative mt-16 grid h-36 w-36 place-items-center">
          {[0, 0.8, 1.6].map((d) => (
            <span key={d} className="demo-ring absolute inset-0 rounded-full border-2 border-white/60" style={{ animationDelay: `${d}s` }} />
          ))}
          <span className="relative grid h-[132px] w-[132px] place-items-center rounded-full bg-[#ffe7a3] text-5xl font-bold text-black">C</span>
        </div>
        <p className="mt-6 text-[24px] font-semibold">Chinedu O.</p>
        <p className="mt-1 text-[13px] text-white/75">Your rider</p>
        <div className="mt-auto mb-8 flex items-center gap-5">
          {[<Volume2 key="s" size={22} />, <MicOff key="m" size={22} />].map((ic, i) => (
            <span key={i} className="grid h-16 w-16 place-items-center rounded-full bg-white/15 backdrop-blur">{ic}</span>
          ))}
          <span className="grid h-16 w-16 place-items-center rounded-full" style={{ backgroundColor: RED }}>
            <Phone size={24} className="rotate-[135deg]" />
          </span>
        </div>
      </div>
    </div>
  );
}

/** 5. Delivered + rating, as in the app. */
function DoneScreen() {
  return (
    <div className="relative h-full overflow-hidden px-4 pt-3" style={{ backgroundColor: APP_BG }}>
      <div className="flex items-center gap-3">
        <RoundBtn><ChevronLeft size={18} /></RoundBtn>
        <span className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white bg-black" style={{ fontFamily: MONO }}>Delivered</span>
      </div>
      <div className="mt-5 flex flex-col items-center rounded-[26px] bg-white px-4 py-6">
        <span className="demo-pop grid h-16 w-16 place-items-center rounded-full" style={{ backgroundColor: RED }}>
          <Check size={32} color="#fff" strokeWidth={3.2} />
        </span>
        <p className="mt-3 text-[18px] font-bold text-black">Delivered</p>
        <p className="text-[12px] text-black/50">Delivery completed successfully</p>
        <div className="mt-4 w-full border-t border-dashed border-black/15 pt-3 text-[12px]" style={{ fontFamily: MONO }}>
          {[["Tracking", "PK-4C21B8"], ["Rider", "Chinedu O."], ["Paid", "₦5,000"]].map(([k, v]) => (
            <div key={k} className="flex justify-between py-0.5">
              <span className="text-black/45">{k}</span>
              <span className="font-bold text-black">{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 rounded-[26px] bg-white px-4 py-4 text-center">
        <p className="text-[13px] font-bold text-black">How was your delivery?</p>
        <div className="mt-2 flex justify-center gap-1.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={24} className="demo-star" style={{ animationDelay: `${0.8 + i * 0.15}s` }} fill="#facc15" color="#facc15" />
          ))}
        </div>
        <p className="demo-type mt-1 text-[12px] font-bold" style={{ color: RED, animationDelay: "1.7s" }}>Excellent</p>
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {["Fast delivery", "Careful handling", "Great communication"].map((t, i) => (
            <span key={t} className="demo-pick rounded-full bg-black/5 px-2.5 py-1 text-[10px] font-semibold text-black/60" style={{ animationDelay: `${2 + i * 0.3}s` }}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-4 bottom-6 rounded-full bg-black py-3.5 text-center text-[14px] font-bold text-white">Book again</div>
    </div>
  );
}

const SCREENS: Record<string, () => React.ReactElement> = {
  book: BookScreen,
  match: MatchScreen,
  track: TrackScreen,
  call: CallScreen,
  done: DoneScreen,
};

function StatusBar({ dark }: { dark: boolean }) {
  const c = dark ? "#fff" : "#000";
  return (
    <div className="relative z-10 flex h-[46px] items-center justify-between px-8 pt-1 text-[14px] font-semibold" style={{ color: c }}>
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <svg width="17" height="11" viewBox="0 0 17 11" fill={c}><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill={c}><path d="M7.5 2.2c2.2 0 4.2.9 5.7 2.3l1.1-1.1A9.6 9.6 0 0 0 7.5.6 9.6 9.6 0 0 0 .7 3.4l1.1 1.1a8 8 0 0 1 5.7-2.3Zm0 3.2c1.3 0 2.5.5 3.4 1.3l1.1-1.1a6.4 6.4 0 0 0-9 0l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3Zm0 3.2c.5 0 .9.2 1.2.5L7.5 10.3 6.3 9.1c.3-.3.7-.5 1.2-.5Z" /></svg>
        <svg width="26" height="12" viewBox="0 0 26 12" fill="none"><rect x=".5" y=".5" width="22" height="11" rx="3.5" stroke={c} opacity=".4" /><rect x="2" y="2" width="19" height="8" rx="2" fill={c} /><rect x="23.5" y="4" width="1.8" height="4" rx=".9" fill={c} opacity=".4" /></svg>
      </span>
    </div>
  );
}

function PhoneFrame({ active }: { active: string }) {
  const dark = active === "call";
  const Screen = SCREENS[active];
  return (
    <div className="relative mx-auto w-[300px] md:w-[320px]">
      {/* titanium edge + black bezel, like an iPhone 15 Pro in the Simulator */}
      <div className="rounded-[54px] bg-gradient-to-b from-[#8a8d93] via-[#4b4d52] to-[#2a2b2f] p-[3px]">
        <div className="rounded-[51px] bg-black p-[9px]">
          <div className="relative h-[620px] overflow-hidden rounded-[43px] md:h-[660px]" style={{ backgroundColor: dark ? "#000" : APP_BG }}>
            <div className="absolute left-1/2 top-[11px] z-30 h-[32px] w-[104px] -translate-x-1/2 rounded-full bg-black" />
            <div className="absolute inset-x-0 top-0 z-20">
              <StatusBar dark={dark} />
            </div>
            <div key={active} className={`demo-screen absolute inset-x-0 bottom-0 top-[46px] ${dark ? "text-white" : "text-black"}`}>
              <Screen />
            </div>
            <div className={`absolute bottom-2 left-1/2 z-30 h-[5px] w-[120px] -translate-x-1/2 rounded-full ${dark ? "bg-white/80" : "bg-black/80"}`} />
          </div>
        </div>
      </div>
    </div>
  );
}

const DEMO_CSS = `
        .demo-num { color: transparent; -webkit-text-stroke: 2px rgba(255,255,255,.07); animation: demoIn .7s cubic-bezier(.2,.8,.2,1) both; }
        .demo-callout { animation: demoCallout .7s cubic-bezier(.2,1.3,.4,1) both; }
        @keyframes demoCallout { from { opacity: 0; transform: translateY(16px) scale(.9); } to { opacity: 1; transform: none; } }
        .demo-tap { opacity: 0; background: rgba(255,0,0,.25); border: 2px solid rgba(255,0,0,.75); animation: demoTap 1s ease-out both; }
        @keyframes demoTap { 0% { opacity: 0; transform: translate(-50%,-50%) scale(1.6) } 30% { opacity: 1; transform: translate(-50%,-50%) scale(.8) } 60% { opacity: .9; transform: translate(-50%,-50%) scale(1) } 100% { opacity: 0; transform: translate(-50%,-50%) scale(1.5) } }
        .demo-out { animation: demoOut .5s cubic-bezier(.4,0,.2,1) 2.4s both; }
        @keyframes demoOut { to { opacity: 0; transform: translateX(-30%); visibility: hidden } }
        .demo-in { opacity: 0; transform: translateX(100%); animation: demoSlideIn .55s cubic-bezier(.2,.8,.2,1) 2.4s forwards; }
        @keyframes demoSlideIn { to { opacity: 1; transform: none } }
        .demo-type { clip-path: inset(0 100% 0 0); animation: demoType .9s steps(18) forwards; }
        @keyframes demoType { to { clip-path: inset(0 0 0 0) } }
        .demo-pick { animation: demoPick .35s ease forwards; }
        @keyframes demoPick { to { background: #000; color: #fff } }
        .demo-toast { opacity: 0; transform: translateY(10px); animation: demoToast 2.2s ease forwards; }
        @keyframes demoToast { 15%,80% { opacity: 1; transform: none } 100% { opacity: 0; transform: translateY(-6px) } }
        .demo-indeterminate { animation: demoIndet 1.2s ease-in-out infinite; }
        @keyframes demoIndet { 0% { transform: translateX(-100%) } 100% { transform: translateX(300%) } }
        .demo-fill { animation: demoBar 5s ease-in-out both; }
        .demo-blink { animation: demoDot 1.2s infinite; }
        .demo-swap::after { content: attr(data-a); animation: demoSwap 7s steps(1) forwards; }
        @keyframes demoSwap { 0% { content: attr(data-a) } 45% { content: "00:01" } 60% { content: "00:02" } 75% { content: "00:03" } 90% { content: "00:04" } }
        .demo-caption { animation: demoIn .6s cubic-bezier(.2,.8,.2,1) both; }
        .demo-bignum { color: transparent; -webkit-text-stroke: 2px rgba(255,0,0,.9); }
        .demo-screen { animation: demoIn .5s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes demoIn { from { opacity: 0; transform: translateY(14px) scale(.985); } to { opacity: 1; transform: none; } }
        .demo-rise { animation: demoIn .6s .35s cubic-bezier(.2,.8,.2,1) both; }
        .demo-progress { animation-name: demoBar; animation-timing-function: linear; animation-fill-mode: both; }
        @keyframes demoBar { from { width: 0 } to { width: 100% } }
        .demo-bar { animation: demoBar 4.5s ease-in-out both; width: 72%; }
        .demo-press { animation: demoPress 1.6s 1.8s ease-in-out infinite; }
        @keyframes demoPress { 0%,100% { transform: scale(1) } 50% { transform: scale(.96) } }
        .demo-ping { animation: demoPing 1.8s cubic-bezier(0,0,.2,1) infinite; }
        @keyframes demoPing { 0% { transform: scale(.6); opacity: 1 } 100% { transform: scale(1.25); opacity: 0 } }
        .demo-ring { animation: demoRing 2.4s ease-out infinite; opacity: 0; }
        @keyframes demoRing { 0% { transform: scale(.55); opacity: .9 } 100% { transform: scale(1.35); opacity: 0 } }
        .demo-route { stroke-dasharray: 420; stroke-dashoffset: 420; animation: demoDraw 4.4s ease-in-out forwards; }
        @keyframes demoDraw { to { stroke-dashoffset: 0 } }
        .demo-rider { offset-rotate: 0deg; animation: demoRide 4.4s ease-in-out forwards; }
        @keyframes demoRide { from { offset-distance: 0% } to { offset-distance: 100% } }
        .demo-dots i { width: 3px; height: 3px; border-radius: 9px; background: currentColor; animation: demoDot 1.2s infinite; }
        .demo-dots i:nth-child(2) { animation-delay: .2s } .demo-dots i:nth-child(3) { animation-delay: .4s }
        @keyframes demoDot { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
        .demo-eq { animation: demoEq .9s ease-in-out infinite alternate; transform-origin: bottom; }
        @keyframes demoEq { from { transform: scaleY(.35) } to { transform: scaleY(1) } }
        .demo-pop { animation: demoPop .6s cubic-bezier(.3,1.6,.5,1) both; }
        @keyframes demoPop { from { transform: scale(0) } to { transform: scale(1) } }
        .demo-star { animation: demoPop .4s cubic-bezier(.3,1.6,.5,1) both; }
        @media (prefers-reduced-motion: reduce) {
          #app-demo *, #app-demo *::before { animation-duration: 1ms !important; animation-iteration-count: 1 !important; }
        }
      `;

/* ---------------- section ---------------- */

export default function AppDemos() {
  // phones/tablets: auto-play
  const [index, setIndex] = useState(0);
  // desktop: the step in the middle of the screen drives the pinned phone
  const [scrollIndex, setScrollIndex] = useState(0);
  const blocks = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(t);
  }, [index]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setScrollIndex(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    blocks.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, []);

  const [ref, seen] = useInView<HTMLElement>(0.05);
  const mobile = STEPS[index];

  return (
    <section
      ref={ref}
      id="app-demo"
      aria-labelledby="app-demo-title"
      className={`relative z-10 w-full bg-black px-4 pb-40 pt-16 font-['Lufga'] text-white sm:px-6 md:pt-24 lg:px-8 ${seen ? "rv-in" : ""}`}
    >

      <TornEdge position="bottom" color="#ffffff" />

      <div className="relative mx-auto max-w-6xl">
        {/* header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="rv inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">
            <span className="demo-blink h-1.5 w-1.5 rounded-full" style={{ backgroundColor: RED }} /> How it works
          </p>
          <h2 id="app-demo-title" style={{ "--d": ".1s" } as React.CSSProperties} className="rv mt-6 text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
            Tap. Track. Delivered<span style={{ color: RED }}>.</span>
          </h2>
          <p style={{ "--d": ".2s" } as React.CSSProperties} className="rv mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/55">
            See how a delivery works in the Pickars app, from the first tap to the doorstep.
          </p>
        </div>

        {/* ---------- desktop: scroll story with a pinned phone ---------- */}
        <div className="relative mt-10 hidden grid-cols-[1fr_auto] gap-20 lg:grid">
          <div className="relative">
            {/* progress rail */}
            <span aria-hidden className="absolute bottom-[20vh] left-[27px] top-[20vh] w-[2px] rounded-full bg-white/10" />
            <span
              aria-hidden
              className="absolute left-[27px] top-[20vh] w-[2px] rounded-full transition-[height] duration-700 ease-out"
              style={{ backgroundColor: RED, height: `calc((100% - 40vh) * ${scrollIndex / (STEPS.length - 1)})` }}
            />
            {STEPS.map((st, i) => {
              const on = i === scrollIndex;
              return (
                <div
                  key={st.key}
                  data-i={i}
                  ref={(el) => {
                    blocks.current[i] = el;
                  }}
                  className={`relative flex min-h-[80vh] flex-col justify-center pl-20 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-25"}`}
                >
                  <span
                    className="absolute left-0 top-1/2 grid h-14 w-14 -translate-y-1/2 place-items-center rounded-full border-2 text-[15px] font-black transition-all duration-500"
                    style={on ? { backgroundColor: RED, borderColor: RED } : { backgroundColor: "#000", borderColor: "rgba(255,255,255,.15)" }}
                  >
                    {i < scrollIndex ? <Check size={20} strokeWidth={3} /> : st.label}
                  </span>
                  <p className="text-[13px] font-bold uppercase tracking-[0.2em]" style={{ color: RED }}>
                    Step {st.label}
                  </p>
                  <h3 className="mt-3 text-5xl font-black leading-[1.02] tracking-tight">{st.title}</h3>
                  <p className="mt-5 max-w-md text-[19px] leading-relaxed text-white/60">{st.text}</p>
                  <div className="mt-7 flex flex-wrap gap-2">
                    {st.chips.map((c) => (
                      <span key={c} className="rounded-full border border-white/12 bg-white/[.05] px-4 py-2 text-[13px] font-semibold text-white/80">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="sticky top-0 flex h-screen items-center">
            <div className="relative">
              <PhoneFrame active={STEPS[scrollIndex].key} />
              <div className="mt-6 flex justify-center gap-2">
                {STEPS.map((st, i) => (
                  <span
                    key={st.key}
                    className="h-1.5 rounded-full transition-all duration-500"
                    style={{ width: i === scrollIndex ? 28 : 8, backgroundColor: i === scrollIndex ? RED : "rgba(255,255,255,.2)" }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ---------- phones/tablets: auto-play ---------- */}
        <div className="mt-14 lg:hidden">
          <div className="rv-phone">
            <PhoneFrame active={mobile.key} />
          </div>
          <div key={mobile.key} className="demo-caption mx-auto mt-10 max-w-md text-center">
            <p className="text-[12px] font-bold uppercase tracking-[0.2em]" style={{ color: RED }}>
              Step {mobile.label}
            </p>
            <h3 className="mt-2 text-3xl font-black tracking-tight">{mobile.title}</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-white/60">{mobile.text}</p>
          </div>
          <div className="mt-6 flex justify-center gap-2">
            {STEPS.map((st, i) => (
              <button
                key={st.key}
                type="button"
                aria-label={`Step ${st.label}: ${st.title}`}
                onClick={() => setIndex(i)}
                className="h-2 rounded-full transition-all duration-500"
                style={{ width: i === index ? 32 : 8, backgroundColor: i === index ? RED : "rgba(255,255,255,.25)" }}
              />
            ))}
          </div>
        </div>

      </div>

      <style>{REVEAL_CSS + DEMO_CSS}</style>
    </section>
  );
}

/* ---------------- overview: "Fast, safe, and simple deliveries" ---------------- */

const OVERVIEW_FEATURES = [
  {
    title: "Instant booking",
    text: "Add pickup, drop-off and what you're sending, see the price before you confirm, and get a nearby rider in seconds.",
  },
  {
    title: "Live tracking",
    text: "Follow your rider on the map at every stage, and share a tracking link with whoever is receiving.",
  },
  {
    title: "Safe & affordable",
    text: "Riders checked by Pickars, your rider's name and plate number in the app, and a clear price upfront.",
  },
];

export function AppOverview() {
  const [ref, seen] = useInView<HTMLElement>(0.1);
  const d = (v: number) => ({ "--d": `${v}s` }) as React.CSSProperties;
  // screens remount when the section comes into view, so their animations play then
  const k = seen ? "on" : "off";

  return (
    <section
      ref={ref}
      aria-labelledby="overview-title"
      className={`relative z-10 -mt-8 w-full overflow-clip bg-black px-4 pt-28 font-['Lufga'] text-white sm:px-6 md:pt-36 lg:px-8 ${seen ? "rv-in" : ""}`}
    >
      <div className="relative mx-auto max-w-6xl">
        <div className="relative z-0 text-center">
          <p className="rv inline-flex items-center gap-2 rounded-full bg-white/[.07] px-4 py-1.5 text-[12px] font-semibold text-white/75">
            <span className="demo-blink h-1.5 w-1.5 rounded-full" style={{ backgroundColor: RED }} /> The Pickars app
          </p>
          <h2
            id="overview-title"
            style={d(0.1)}
            className="rv mx-auto mt-6 max-w-5xl text-[44px] font-semibold leading-[0.98] tracking-[-0.04em] sm:text-7xl md:text-[96px]"
          >
            Fast, <span className="text-white/30">safe, and</span>
            <br className="hidden sm:block" /> <span className="text-white/30">simple</span> deliveries just a tap away<span style={{ color: RED }}>.</span>
          </h2>
        </div>

        {/* three phones */}
        <div className="relative z-10 mt-10 h-[500px] sm:h-[600px] md:-mt-16 [mask-image:linear-gradient(to_bottom,#000_66%,transparent_100%)]">
          <div className="flex items-start justify-center">
            <div className="ov-side ov-l relative z-0 -mr-24 mt-24 hidden md:block">
              <div className="origin-top scale-[.8]">
                <PhoneFrame key={`m-${k}`} active="match" />
              </div>
            </div>
            <div className="ov-front relative z-10">
              <PhoneFrame key={`b-${k}`} active="book" />
            </div>
            <div className="ov-side ov-r relative z-0 -ml-24 mt-24 hidden md:block">
              <div className="origin-top scale-[.8]">
                <PhoneFrame key={`d-${k}`} active="done" />
              </div>
            </div>
          </div>
        </div>

        {/* store buttons over the phones */}
        <div className="relative z-20 -mt-20 flex flex-wrap justify-center gap-3">
          <a
            href="https://apps.apple.com/ng/app/pickars/id6746796884"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[14px] font-semibold text-black transition-transform hover:-translate-y-0.5"
          >
            <svg width="14" height="16" viewBox="0 0 14 17" fill="currentColor" aria-hidden><path d="M11.6 9c0-2 1.7-3 1.8-3.1-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.7C2.9 4.3 1.6 5.1.9 6.4c-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.5 2.2 2.6 2.1 1-.1 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.6 1.1 0 1.8-1 2.5-2.1.8-1.2 1.1-2.3 1.1-2.4 0 0-2-.8-2-3.4ZM9.6 3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1.1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z" /></svg>
            App Store
          </a>
          <a
            href="https://play.google.com/store/apps/details?id=com.pickars.app&hl=en"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[14px] font-semibold text-black transition-transform hover:-translate-y-0.5"
          >
            <svg width="14" height="15" viewBox="0 0 14 15" fill="currentColor" aria-hidden><path d="M.6.3C.4.5.3.8.3 1.2v12.6c0 .4.1.7.3.9l7-7.2L.6.3Zm7.7 7.9 2.2 2.3-8.9 5c-.4.2-.8.2-1.1 0l7.8-7.3Zm0-1.4L.5.3C.8.1 1.2.1 1.6.3l8.9 5-2.2 1.5Zm2.9-1 2.4 1.4c.6.4.6 1.2 0 1.6l-2.4 1.4-2.4-2.2 2.4-2.2Z" /></svg>
            Google Play
          </a>
        </div>

        {/* split intro */}
        <div className="mt-24 grid items-end gap-8 md:mt-32 md:grid-cols-[1.3fr_1fr]">
          <h3 className="rv text-5xl font-semibold leading-[0.98] tracking-[-0.04em] md:text-7xl">
            Smarter <span className="text-white/30">deliveries</span>
            <br />
            <span className="text-white/30">start</span> here<span style={{ color: RED }}>.</span>
          </h3>
          <p style={d(0.1)} className="rv max-w-sm text-[16px] leading-relaxed text-white/50 md:justify-self-end">
            Pickars makes every delivery quick, safe and affordable. Documents, food or a parcel across town: book a rider in a minute and follow it to the door.
          </p>
        </div>

        {/* features */}
        <div className="mt-20 grid gap-10 md:mt-28 md:grid-cols-3 md:gap-8">
          {OVERVIEW_FEATURES.map((f, n) => (
            <div key={f.title} style={d(0.1 * n)} className="rv border-t border-white/10 pt-6">
              <p className="text-[18px] font-semibold">{f.title}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-white/45">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
      <style>{REVEAL_CSS + DEMO_CSS + `
        .ov-front { opacity: 0; transform: translateY(90px); transition: opacity .9s ease .15s, transform 1.1s cubic-bezier(.2,.8,.2,1) .15s; }
        .rv-in .ov-front { opacity: 1; transform: none; }
        .ov-side { opacity: 0; transition: opacity .9s ease .45s, transform 1.2s cubic-bezier(.2,.8,.2,1) .45s; }
        .ov-l { transform: translateX(160px) translateY(40px); }
        .ov-r { transform: translateX(-160px) translateY(40px); }
        .rv-in .ov-l { opacity: .85; transform: rotate(-8deg); }
        .rv-in .ov-r { opacity: .85; transform: rotate(8deg); }
        @media (prefers-reduced-motion: reduce) { .ov-front, .ov-side { transition: none; } }
      `}</style>
    </section>
  );
}
