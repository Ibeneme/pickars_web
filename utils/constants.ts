export const IOS_URL = "https://apps.apple.com/ng/app/pickars/id6746796884";
export const ANDROID_URL = "https://play.google.com/store/apps/details?id=com.pickars.app&hl=en";

export const port = process.env.PORT || 3000;
export const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "development"
    ? `http://localhost:${port}`
    : "https://www.pickars.com");


/** Pickars API (server) origin — used by the public pay-by-link page. */
export const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL || "https://pickurps-server.onrender.com"
).replace(/\/+$/, "");

/** Pickars WhatsApp number (international digits) for "text PAY" links. Optional. */
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");

/**
 * Google Maps JavaScript API key for the public tracking map (/track/<token>).
 * Read ONLY from the environment — set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in
 * .env.local (dev) and in your hosting provider's env settings (prod), then
 * rebuild (NEXT_PUBLIC_* values are inlined at build time). Without it the
 * page falls back to the built-in OpenStreetMap tile map.
 * Browser keys are visible to visitors by design — restrict this key in Google
 * Cloud to HTTP referrers https://pickars.com/* and https://www.pickars.com/*
 * and to the Maps JavaScript API.
 */
export const GOOGLE_MAPS_BROWSER_KEY = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim();
