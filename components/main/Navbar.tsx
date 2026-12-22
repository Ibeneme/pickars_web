"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import navImage from "@/public/logo.svg";
import { IOS_URL, ANDROID_URL } from "@/utils/constants";
import DownloadButtons from "../atoms/buttons/DownloadButtons";

const RED = "#FF0000";

const NAV_ITEMS = [
  { name: "Home", path: "/" },
  { name: "About", path: "/app/our-company" },
  { name: "Our App", path: "/app/app-features" },
  { name: "FAQs", path: "/app/faqs" },
  { name: "Track", path: "/app/tracking" },
];

export function AppleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 17"
      fill="currentColor"
      aria-hidden
    >
      <path d="M11.6 9c0-2 1.7-3 1.8-3.1-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.7C2.9 4.3 1.6 5.1.9 6.4c-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.5 2.2 2.6 2.1 1-.1 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.6 1.1 0 1.8-1 2.5-2.1.8-1.2 1.1-2.3 1.1-2.4 0 0-2-.8-2-3.4ZM9.6 3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1.1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z" />
    </svg>
  );
}

export function PlayIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 15"
      fill="currentColor"
      aria-hidden
    >
      <path d="M.6.3C.4.5.3.8.3 1.2v12.6c0 .4.1.7.3.9l7-7.2L.6.3Zm7.7 7.9 2.2 2.3-8.9 5c-.4.2-.8.2-1.1 0l7.8-7.3Zm0-1.4L.5.3C.8.1 1.2.1 1.6.3l8.9 5-2.2 1.5Zm2.9-1 2.4 1.4c.6.4.6 1.2 0 1.6l-2.4 1.4-2.4-2.2 2.4-2.2Z" />
    </svg>
  );
}

const STORES = [
  { name: "App Store", sub: "Download on the", url: IOS_URL, Icon: AppleIcon },
  { name: "Google Play", sub: "Get it on", url: ANDROID_URL, Icon: PlayIcon },
];

const Navbar = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [storesOpen, setStoresOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  // never hides; at the top it shows the separate white pills, once scrolled
  // it becomes one full-width white bar
  const hidden = false;
  const [onHero, setOnHero] = useState(true);
  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY < 40;
      setOnHero(top);
      if (top) setStoresOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const storesRef = useRef<HTMLDivElement>(null);

  // stores dropdown: close on outside click or Escape
  useEffect(() => {
    if (!storesOpen) return;
    const onDown = (e: MouseEvent) => {
      if (storesRef.current && !storesRef.current.contains(e.target as Node))
        setStoresOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStoresOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [storesOpen]);

  // mobile menu: Escape closes
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <motion.nav
        aria-label="Primary"
        initial={false}
        animate={{ y: hidden && !menuOpen && !storesOpen ? -120 : 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className={`fixed inset-x-0 top-0 z-[100] px-4 font-['Lufga'] transition-[padding] duration-500 sm:px-6 ${onHero ? "pt-8" : "bg-white pt-0"}`}
      >
        <div
          className={`mx-auto flex items-center justify-between rounded-full transition-all duration-500 ${
            onHero ? "max-w-7xl" : "h-[68px] max-w-7xl rounded-none"
          }`}
        >
          {/* logo */}
          <Link
            href="/"
            aria-label="Pickars home"
            onClick={() => setMenuOpen(false)}
            className={`group flex items-center gap-2 rounded-full transition-all duration-500 ${onHero ? "bg-white px-5 py-3" : ""}`}
          >
            <Image
              src={navImage}
              alt=""
              priority
              className="h-8 w-auto rounded-full transition-transform duration-700 group-hover:rotate-[360deg]"
            />
            <span className="text-[19px] font-bold tracking-tighter text-[#121212]">
              Pickars
            </span>
          </Link>

          {/* links */}
          <ul
            className={`hidden items-center rounded-full transition-all duration-500 md:flex ${onHero ? "bg-white px-3 py-1.5" : ""}`}
            onMouseLeave={() => setHovered(null)}
          >
            {NAV_ITEMS.map(({ name, path }) => {
              const active = pathname === path;
              return (
                <li
                  key={name}
                  className="relative"
                  onMouseEnter={() => setHovered(name)}
                >
                  <Link
                    href={path}
                    aria-current={active ? "page" : undefined}
                    className={`relative z-10 block rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors duration-200 ${
                      active ? "text-white" : "text-[#3a3a3a] hover:text-black"
                    }`}
                  >
                    {name}
                  </Link>
                  {hovered === name && !active && (
                    <motion.span
                      layoutId="navHover"
                      className="absolute inset-0 rounded-full bg-black/[.05]"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  {active && (
                    <motion.span
                      layoutId="navPill"
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: RED }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {/* right side */}
          <div className="flex items-center gap-2">
            {/* on the hero: the original round store buttons in a white pill */}
            {onHero && (
              <div className="hidden items-center rounded-full bg-white px-3 py-1.5 lg:flex">
                <DownloadButtons isHalf={true} />
              </div>
            )}
            <div
              ref={storesRef}
              className={`relative ${onHero ? "hidden" : "hidden sm:block"}`}
            >
              <button
                type="button"
                aria-expanded={storesOpen}
                aria-haspopup="menu"
                onClick={() => setStoresOpen((o) => !o)}
                className="flex h-[46px] items-center gap-2 rounded-full bg-[#121212] pl-5 pr-4 text-[14px] font-semibold text-white transition-colors hover:bg-black"
              >
                Get the app
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-300 ${storesOpen ? "rotate-180" : ""}`}
                />
              </button>
              <AnimatePresence>
                {storesOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-[calc(100%+10px)] w-[250px] origin-top-right rounded-[24px] bg-white p-2"
                  >
                    {STORES.map(({ name, sub, url, Icon }) => (
                      <a
                        key={name}
                        role="menuitem"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setStoresOpen(false)}
                        className="group flex items-center gap-3 rounded-[18px] p-3 text-black transition-colors hover:bg-black/[.04]"
                      >
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#121212] text-white transition-colors group-hover:bg-[#FF0000]">
                          <Icon size={16} />
                        </span>
                        <span className="flex-1">
                          <span className="block text-[11px] text-black/50">
                            {sub}
                          </span>
                          <span className="block text-[14px] font-bold">
                            {name}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={16}
                          className="text-black/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black"
                        />
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* mobile menu button (original) */}
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-all shadow-none ${
                menuOpen ? "bg-[#FF0000] text-white" : "bg-white text-black"
              } md:hidden`}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <AnimatePresence mode="wait">
                {menuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90 }}
                    animate={{ rotate: 0 }}
                    exit={{ rotate: 90 }}
                  >
                    <X size={20} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90 }}
                    animate={{ rotate: 0 }}
                    exit={{ rotate: -90 }}
                  >
                    <Menu size={20} />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="absolute left-6 right-6 top-24 z-[-1] overflow-hidden rounded-[40px] bg-white/95 p-6 py-10 backdrop-blur-3xl md:hidden"
            >
              <div className="flex flex-col gap-6">
                {NAV_ITEMS.map(({ name, path }, i) => {
                  const isActive = pathname === path;

                  return (
                    <motion.div
                      key={name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        href={path}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center justify-between text-3xl font-black tracking-tighter ${
                          isActive ? "text-[#FF0000]" : "text-[#121212]"
                        }`}
                      >
                        <div className="flex items-center gap-3">{name}</div>
                        <ArrowRight
                          className={
                            isActive ? "text-[#FF0000]" : "text-gray-400"
                          }
                          size={24}
                        />
                      </Link>
                    </motion.div>
                  );
                })}

                <div className="mt-2 mb-[-20px] flex flex-col gap-2 border-t border-gray-100 pt-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                    Get Pickars on your device
                  </p>
                  <div>
                    <DownloadButtons alignLeft={true} />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
};

export default Navbar;
