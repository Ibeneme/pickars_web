"use client";

/**
 * Site footer: dark panel. A huge headline with the store buttons beside it,
 * a grid of colourful shapes cut out with things Pickars riders deliver
 * (food, clothes, documents, phones…), link columns, then the copyright.
 */
import React from "react";
import Link from "next/link";
import {
  FaInstagram,
  FaXTwitter,
  FaFacebookF,
  FaLinkedinIn,
} from "react-icons/fa6";
import logo from "@/public/logo.svg";
import { IOS_URL, ANDROID_URL } from "@/utils/constants";
import { AppleIcon, PlayIcon } from "./Navbar";
import { SHAPES, Shape } from "@/components/atoms/delivery-shapes";

const BG = "#000000";
const CREAM = "#f4efe6";
const RED = "#ff0000";

const COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "About us", href: "/app/our-company" },
      { label: "App features", href: "/app/app-features" },
      { label: "FAQs", href: "/app/faqs" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help center", href: "/app/help-center" },
      { label: "Contact support", href: "/app/support" },
      { label: "Track a delivery", href: "/app/tracking" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/app/terms-of-use" },
      { label: "Privacy", href: "/app/privacy-policy" },
      { label: "Delete account", href: "/app/delete-account" },
    ],
  },
];

const STORES = [
  { name: "App Store", sub: "Download on the", url: IOS_URL, Icon: AppleIcon },
  { name: "Google Play", sub: "Get it on", url: ANDROID_URL, Icon: PlayIcon },
];

const SOCIALS = [
  {
    name: "X (Twitter)",
    url: "https://x.com/pickars_app?s=21",
    Icon: FaXTwitter,
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/pickars_official?igsh=MWY4aTJieHVtMGltYg%3D%3D&utm_source=qr",
    Icon: FaInstagram,
  },
  {
    name: "Facebook",
    url: "https://www.facebook.com/share/1cW4kyitrJ/?mibextid=wwXIfr&wa_status_inline=true",
    Icon: FaFacebookF,
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/company/pickars/",
    Icon: FaLinkedinIn,
  },
];

const Footer: React.FC = () => {
  return (
    <footer
      className="relative z-[24] w-full overflow-hidden font-['Lufga']"
      style={{ backgroundColor: BG, color: CREAM }}
    >
      <div className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 md:pt-28">
        {/* headline left, text and stores right */}
        <div className="grid items-end gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <h2 className="text-[60px] font-black text-white leading-[0.88] tracking-[-0.05em] sm:text-[96px] lg:text-[112px] lg:whitespace-nowrap">
            Just{" "}
            <span
              className="inline-block -rotate-3 rounded-[0.18em] px-[0.12em] pb-[0.08em] text-white"
              style={{ backgroundColor: RED }}
            >
              send
            </span>{" "}
            it<span style={{ color: RED }}>.</span>
          </h2>
          <div className="lg:pb-4">
            <p className="max-w-sm text-[16px] leading-relaxed text-white/60">
              Food, documents, clothes, phones and laptops, picked up and
              dropped at the door across Port Harcourt.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {STORES.map(({ name, sub, url, Icon }, i) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-3 rounded-full py-3 pl-4 pr-6 transition-colors ${
                    i === 0
                      ? "bg-white text-black hover:bg-[#ff0000] hover:text-white"
                      : "bg-white/[.08] text-white hover:bg-white hover:text-black"
                  }`}
                >
                  <Icon size={20} />
                  <span>
                    <span className="block text-[10px] uppercase tracking-wider opacity-60">
                      {sub}
                    </span>
                    <span className="block text-[15px] font-bold leading-tight">
                      {name}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* what we deliver: a grid of shapes */}
        <div className="mt-16 grid grid-cols-4 gap-2.5 sm:gap-4 md:mt-20 lg:grid-cols-8">
          {SHAPES.map((sh) => (
            <div key={sh.label} className="group flex flex-col items-center">
              <div className="grid aspect-square w-full place-items-center rounded-[22px] bg-white/[.04] transition-colors duration-300 group-hover:bg-white/[.08] sm:rounded-[28px]">
                <div className="flex h-full w-full items-center justify-center transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-4deg]">
                  <Shape
                    kind={sh.kind}
                    color={sh.color}
                    Icon={sh.Icon}
                    cutColor={BG}
                    size={
                      sh.kind === "tag" || sh.kind === "pill"
                        ? "h-[50%]"
                        : "h-[64%]"
                    }
                  />
                </div>
              </div>
              <span className="mt-2.5 text-[12px] font-semibold text-white/55 sm:text-[14px]">
                {sh.label}
              </span>
            </div>
          ))}
        </div>

        {/* brand + link columns */}
        <div className="mt-20 grid gap-12 border-t border-white/10 pt-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              aria-label="Pickars home"
              className="flex items-center gap-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logo.src || logo}
                alt=""
                className="h-10 w-10 rounded-[11px]"
              />
              <span className="text-[22px] font-black">Pickars</span>
            </Link>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-white/50">
              Doorstep deliveries made simple, fast and reliable, with trained
              riders across Nigeria.
            </p>
            <div className="mt-6 flex gap-2">
              {SOCIALS.map(({ name, url, Icon }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/[.06] text-white/70 transition-colors hover:bg-[#c6ff5a] hover:text-black"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/40">
                  {col.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-[15px] font-medium text-white/75 transition-colors hover:text-[#c6ff5a]"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* bottom bar */}
      <div className="mt-16 border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-[12px] font-medium text-white/45 sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} Pickars. All rights reserved.</p>
          <p>
            Built by{" "}
            <a
              href="https://www.boringthinkers.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/75 hover:text-white"
            >
              Boring Thinkers Limited
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
