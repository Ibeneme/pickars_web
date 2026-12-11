"use client";

/**
 * Cookie banner: asks once, clearly, with equal-weight choices.
 * Nothing optional runs until the visitor accepts (see Analytics.tsx).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { readConsent, saveConsent } from "@/components/consent/consent";

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false); // off until the visitor turns it on

  useEffect(() => {
    const c = readConsent();
    if (!c) setOpen(true);
    else setAnalytics(c.analytics);
    const reopen = () => {
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener("pickars-open-cookie-settings", reopen);
    return () => window.removeEventListener("pickars-open-cookie-settings", reopen);
  }, []);

  if (!open) return null;
  const choose = (a: boolean) => {
    saveConsent(a);
    setOpen(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(env(safe-area-inset-bottom),12px)] sm:px-4" role="dialog" aria-label="Cookie preferences" aria-live="polite">
      <div className="mx-auto max-w-xl rounded-[22px] border border-black/[0.08] bg-white p-5 text-[#121212] sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F1F1F3]">
            <Cookie className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">Can we use cookies?</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              We use essential cookies to make Pickars work. With your OK, we&apos;d also like to measure visits so we can improve the site. We never sell your data.{" "}
              <Link href="/app/privacy-policy" className="font-medium text-[#121212] underline underline-offset-4">
                Privacy policy
              </Link>
            </p>
          </div>
          <button onClick={() => choose(false)} className="rounded-full p-1 text-slate-400 hover:text-[#121212]" aria-label="Close and use essential cookies only">
            <X className="h-5 w-5" />
          </button>
        </div>

        {details && (
          <div className="mt-4 space-y-2">
            <Row title="Essential" text="Sign-in, security and payments. Always on." locked />
            <Row title="Analytics" text="Google Analytics and anonymous visit counts, to see which pages help people." checked={analytics} onChange={setAnalytics} />
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          {details ? (
            <button onClick={() => choose(analytics)} className="flex-1 rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold hover:border-black/40">
              Save choices
            </button>
          ) : (
            <button onClick={() => setDetails(true)} className="rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-[#121212]">
              Manage
            </button>
          )}
          <div className="flex flex-1 gap-2">
            <button onClick={() => choose(false)} className="flex-1 rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold hover:border-black/40">
              Essential only
            </button>
            <button onClick={() => choose(true)} className="flex-1 rounded-full bg-[#121212] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
              Accept all
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ title, text, checked, onChange, locked }: { title: string; text: string; checked?: boolean; onChange?: (v: boolean) => void; locked?: boolean }) {
  const on = locked || !!checked;
  return (
    <label className={`flex items-start gap-3 rounded-2xl bg-[#F6F6F8] p-3 ${locked ? "" : "cursor-pointer"}`}>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs leading-relaxed text-slate-500">{text}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={title}
        disabled={locked}
        onClick={() => onChange?.(!checked)}
        className={`relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition ${on ? "bg-[#121212]" : "bg-slate-300"} ${locked ? "opacity-50" : ""}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}
