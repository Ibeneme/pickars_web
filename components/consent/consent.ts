/**
 * Cookie choice, kept in localStorage (no cookie needed to remember it).
 *   necessary  always on (sign-in, security, payments)
 *   analytics  Google Analytics + Pickars visitor counts (opt-in)
 */
export type Consent = { analytics: boolean; at: string; v: 1 };

const KEY = "pickars-consent";
export const CONSENT_EVENT = "pickars-consent-changed";

export const readConsent = (): Consent | null => {
  if (typeof window === "undefined") return null;
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || "null");
    return c && c.v === 1 && typeof c.analytics === "boolean" ? c : null;
  } catch {
    return null;
  }
};

export const saveConsent = (analytics: boolean) => {
  const c: Consent = { analytics, at: new Date().toISOString(), v: 1 };
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* private mode: choice lasts this visit */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
  return c;
};

/** Ask again from the footer / privacy page. */
export const openCookieSettings = () => window.dispatchEvent(new Event("pickars-open-cookie-settings"));
