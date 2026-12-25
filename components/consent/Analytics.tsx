"use client";

/**
 * Visit measurement, only after the visitor accepts analytics cookies:
 *   - Google Analytics 4 (set NEXT_PUBLIC_GA_ID=G-XXXXXXX at build time);
 *     Consent Mode v2 starts "denied" and is granted on accept.
 *   - Pickars' own anonymous counts (shown in the admin dashboard):
 *     POST {API}/api/v1/site-stats/hit with the page path and a random
 *     visitor id kept in this browser. Tracking/pay tokens are stripped.
 */
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { API_ORIGIN } from "@/utils/constants";
import { CONSENT_EVENT, readConsent } from "@/components/consent/consent";

const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || "").trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** /track/<token>, /receipt/<token> and /pay/<token> are private links: count the page, not the token. */
export const cleanPath = (p: string) =>
  (p || "/")
    .replace(/^\/track\/[^/]+.*/, "/track/*")
    .replace(/^\/receipt\/[^/]+.*/, "/receipt/*")
    .replace(/^\/pay\/[^/]+.*/, "/pay/*")
    .slice(0, 120);

const visitorId = () => {
  try {
    let id = localStorage.getItem("pickars-vid");
    if (!id) {
      id = (crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40);
      localStorage.setItem("pickars-vid", id);
    }
    return id;
  } catch {
    return null;
  }
};

const startGa = () => {
  if (!GA_ID || document.getElementById("ga4")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
  window.gtag("consent", "update", { analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true, send_page_view: false });
  const s = document.createElement("script");
  s.id = "ga4";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
};

export default function Analytics() {
  const pathname = usePathname() || "/";
  const [on, setOn] = useState(false);
  const last = useRef("");

  useEffect(() => {
    setOn(!!readConsent()?.analytics);
    const onChange = (e: Event) => {
      const yes = !!(e as CustomEvent).detail?.analytics;
      setOn(yes);
      if (!yes && window.gtag) window.gtag("consent", "update", { analytics_storage: "denied" });
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  useEffect(() => {
    if (!on || pathname.startsWith("/admin") || pathname.startsWith("/investors")) return;
    const path = cleanPath(pathname);
    if (last.current === path) return;
    last.current = path;

    startGa();
    window.gtag?.("event", "page_view", { page_path: path, page_location: window.location.origin + path, page_title: document.title });

    const body = JSON.stringify({ path, vid: visitorId(), ref: document.referrer ? new URL(document.referrer).hostname : null });
    fetch(`${API_ORIGIN}/api/v1/site-stats/hit`, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true, credentials: "omit" }).catch(() => undefined);
  }, [on, pathname]);

  return null;
}
