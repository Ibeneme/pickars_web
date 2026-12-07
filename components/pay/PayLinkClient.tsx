"use client";

/**
 * Pay-by-link checkout (WhatsApp orders).
 *
 *   1. GET  /api/v1/pay-links/:token           → order summary (no personal data)
 *   2. POST /api/v1/pay-links/:token/checkout  → Paystack URL (amount set by the server)
 *   3. Paystack sends the customer back here with ?reference=…
 *   4. POST /api/v1/pay-links/:token/verify    → server re-checks with Paystack
 *      (status, NGN, amount) and marks the order paid.
 *
 * Nothing on this page decides the price or the payment result.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bike,
  Check,
  Clock3,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import navImage from "@/public/logo.svg";
import { ANDROID_URL, API_ORIGIN, IOS_URL, WHATSAPP_NUMBER } from "@/utils/constants";

type LinkSummary = {
  status: "pending" | "paid" | "expired" | "cancelled";
  paid: boolean;
  amount: number;
  currency: string;
  trackingCode?: string;
  option?: string;
  item?: string;
  pickupArea?: string;
  dropoffArea?: string;
  customerFirstName?: string;
  expiresAt?: string;
};

type Phase =
  | "loading"
  | "ready"
  | "redirecting"
  | "verifying"
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "cancelled"
  | "invalid"
  | "error";

const TOKEN_RE = /^[A-Za-z0-9_-]{40,64}$/;
const REF_RE = /^PL-[A-Za-z0-9-]{6,60}$/;
const POLL_MS = 4000;
const MAX_POLLS = 8;

const naira = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n || 0);
const capital = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

async function api<T>(path: string, init?: RequestInit): Promise<{ ok: boolean; status: number; body: any & T }> {
  const res = await fetch(`${API_ORIGIN}/api/v1/pay-links/${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* empty body */
  }
  return { ok: res.ok, status: res.status, body: body || {} };
}

const phaseFromSummary = (s: LinkSummary): Phase =>
  s.paid ? "paid" : s.status === "expired" ? "expired" : s.status === "cancelled" ? "cancelled" : "ready";

export default function PayLinkClient() {
  const params = useParams<{ token: string }>();
  const token = String(params?.token || "");
  const [phase, setPhase] = useState<Phase>("loading");
  const [link, setLink] = useState<LinkSummary | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const polls = useRef(0);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadSummary = useCallback(async (): Promise<LinkSummary | null> => {
    const r = await api<{ link: LinkSummary }>(encodeURIComponent(token));
    if (r.status === 404) {
      setPhase("invalid");
      return null;
    }
    if (!r.ok || !r.body.link) {
      setMessage(r.body.message || "We couldn't load this payment. Please try again.");
      setPhase("error");
      return null;
    }
    setLink(r.body.link);
    return r.body.link as LinkSummary;
  }, [token]);

  const verify = useCallback(
    async (reference: string) => {
      setPhase("verifying");
      const r = await api<{ status: string }>(`${encodeURIComponent(token)}/verify`, {
        method: "POST",
        body: JSON.stringify({ reference }),
      });
      if (!r.ok) {
        setMessage(r.body.message || "We couldn't confirm this payment.");
        setPhase(r.status === 404 ? "invalid" : "failed");
        return;
      }
      if (r.body.status === "paid") {
        await loadSummary();
        setPhase("paid");
        return;
      }
      if (r.body.status === "pending" && polls.current < MAX_POLLS) {
        // Bank transfers / USSD can take a moment to confirm.
        polls.current += 1;
        setPhase("pending");
        pollTimer.current = setTimeout(() => void verify(reference), POLL_MS);
        return;
      }
      setMessage(
        r.body.status === "pending"
          ? "Your payment hasn't been confirmed yet. If you were charged, it will update automatically — you'll get a WhatsApp message once it's confirmed."
          : "The payment didn't go through. No money was taken for this attempt — you can try again."
      );
      setPhase(r.body.status === "pending" ? "pending" : "failed");
    },
    [token, loadSummary]
  );

  useEffect(() => {
    if (!TOKEN_RE.test(token)) {
      setPhase("invalid");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const s = await loadSummary();
        if (cancelled || !s) return;
        // Back from Paystack?
        const q = new URLSearchParams(window.location.search);
        const reference = q.get("reference") || q.get("trxref") || "";
        if (reference) {
          // Remove the reference from the address bar (no re-verify on refresh / share).
          window.history.replaceState(null, "", window.location.pathname);
        }
        if (s.paid) return setPhase("paid");
        if (reference && REF_RE.test(reference) && s.status === "pending") return void verify(reference);
        setPhase(phaseFromSummary(s));
      } catch {
        if (!cancelled) {
          setMessage("We couldn't reach Pickars. Check your connection and try again.");
          setPhase("error");
        }
      }
    })();
    return () => {
      cancelled = true;
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [token, loadSummary, verify]);

  const pay = async () => {
    setMessage(null);
    setPhase("redirecting");
    try {
      const r = await api<{ authorizationUrl: string }>(`${encodeURIComponent(token)}/checkout`, { method: "POST", body: "{}" });
      const url = String(r.body.authorizationUrl || "");
      // Only ever send the customer to Paystack's own checkout.
      if (r.ok && /^https:\/\/checkout\.paystack\.com\//.test(url)) {
        window.location.assign(url);
        return;
      }
      if (r.body.code === "ALREADY_PAID") {
        await loadSummary();
        return setPhase("paid");
      }
      if (r.status === 410) {
        setMessage(r.body.message || null);
        return setPhase(r.body.code === "CANCELLED" ? "cancelled" : "expired");
      }
      setMessage(r.body.message || "We couldn't start the payment. Please try again.");
      setPhase("ready");
    } catch {
      setMessage("We couldn't reach the payment provider. Check your connection and try again.");
      setPhase("ready");
    }
  };

  const retry = () => {
    polls.current = 0;
    setMessage(null);
    setPhase("loading");
    void loadSummary().then((s) => s && setPhase(phaseFromSummary(s)));
  };

  const waLink = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=PAY` : null;

  return (
    <div className="min-h-[100dvh] bg-[#f8f9fa] text-[#121212]">
      <header className="mx-auto flex max-w-lg items-center justify-between px-5 pt-6">
        <Image src={navImage} alt="Pickars" className="h-8 w-auto" priority />
        <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-black/5">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Secure payment
        </span>
      </header>

      <main className="mx-auto max-w-lg px-5 pb-16 pt-6">
        <AnimatePresence mode="wait">
          <motion.section
            key={phase === "verifying" || phase === "pending" ? "verify" : phase}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)] ring-1 ring-black/5"
          >
            {phase === "loading" && (
              <div className="flex flex-col items-center gap-3 px-6 py-16 text-slate-500">
                <Loader2 className="h-7 w-7 animate-spin" aria-hidden />
                <p className="text-sm">Loading your order…</p>
              </div>
            )}

            {(phase === "ready" || phase === "redirecting") && link && (
              <>
                <OrderSummary link={link} />
                <div className="space-y-3 px-6 pb-6">
                  {message && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{message}</p>}
                  <button
                    type="button"
                    onClick={pay}
                    disabled={phase === "redirecting"}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#121212] px-6 py-4 text-base font-semibold text-white transition hover:bg-black disabled:cursor-wait disabled:opacity-70"
                  >
                    {phase === "redirecting" ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Opening Paystack…
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-5 w-5" aria-hidden /> Pay {naira(link.amount)} with Paystack
                      </>
                    )}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Secured by Paystack · card, bank transfer or USSD. Pickars never sees your card details.
                  </p>
                </div>
              </>
            )}

            {(phase === "verifying" || phase === "pending") && (
              <StatusBlock
                icon={<Loader2 className="h-8 w-8 animate-spin text-slate-700" aria-hidden />}
                tone="neutral"
                title={phase === "verifying" ? "Confirming your payment…" : "Waiting for confirmation"}
                body={message || "This usually takes a few seconds. Please keep this page open."}
              >
                {message && (
                  <button type="button" onClick={retry} className="mt-2 inline-flex items-center gap-2 rounded-full bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-200">
                    <RefreshCw className="h-4 w-4" aria-hidden /> Check again
                  </button>
                )}
              </StatusBlock>
            )}

            {phase === "paid" && (
              <StatusBlock
                icon={<Check className="h-8 w-8 text-white" aria-hidden strokeWidth={3} />}
                tone="success"
                title="Payment received"
                body={`Thank you${link?.customerFirstName ? `, ${capital(link.customerFirstName)}` : ""}! ${link ? `${naira(link.amount)} for ${link.trackingCode || "your delivery"} is paid.` : ""} We'll keep you updated on WhatsApp.`}
              >
                <AppDownload />
              </StatusBlock>
            )}

            {phase === "failed" && (
              <StatusBlock
                icon={<XCircle className="h-8 w-8 text-white" aria-hidden />}
                tone="danger"
                title="Payment not completed"
                body={message || "The payment didn't go through."}
              >
                <button type="button" onClick={retry} className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#121212] px-6 py-3 text-sm font-semibold text-white hover:bg-black">
                  <RefreshCw className="h-4 w-4" aria-hidden /> Try again
                </button>
              </StatusBlock>
            )}

            {phase === "expired" && (
              <StatusBlock
                icon={<Clock3 className="h-8 w-8 text-white" aria-hidden />}
                tone="warning"
                title="This link has expired"
                body={message || "Payment links last 48 hours. Text PAY to Pickars on WhatsApp and we'll send you a new one."}
              >
                {waLink && <WhatsAppButton href={waLink} label="Text PAY on WhatsApp" />}
              </StatusBlock>
            )}

            {phase === "cancelled" && (
              <StatusBlock
                icon={<XCircle className="h-8 w-8 text-white" aria-hidden />}
                tone="danger"
                title="This delivery was cancelled"
                body="There's nothing to pay. Text ORDER to Pickars on WhatsApp any time to book a new delivery."
              />
            )}

            {phase === "invalid" && (
              <StatusBlock
                icon={<XCircle className="h-8 w-8 text-white" aria-hidden />}
                tone="danger"
                title="Payment link not found"
                body="Please open the latest link we sent you on WhatsApp (or text PAY to get a new one)."
              >
                {waLink && <WhatsAppButton href={waLink} label="Open WhatsApp" />}
              </StatusBlock>
            )}

            {phase === "error" && (
              <StatusBlock
                icon={<RefreshCw className="h-8 w-8 text-white" aria-hidden />}
                tone="warning"
                title="Something went wrong"
                body={message || "Please try again in a moment."}
              >
                <button type="button" onClick={retry} className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#121212] px-6 py-3 text-sm font-semibold text-white hover:bg-black">
                  <RefreshCw className="h-4 w-4" aria-hidden /> Try again
                </button>
              </StatusBlock>
            )}
          </motion.section>
        </AnimatePresence>

        <p className="mt-6 text-center text-xs text-slate-400">
          Pickars Courier · Port Harcourt. Never share your OTP or card PIN with anyone, including riders.
        </p>
      </main>
    </div>
  );
}

function OrderSummary({ link }: { link: LinkSummary }) {
  return (
    <div className="px-6 pb-5 pt-7">
      <p className="text-sm text-slate-500">
        {link.customerFirstName ? `Hi ${capital(link.customerFirstName)}, you're paying for` : "You're paying for"}
      </p>
      <p className="mt-1 text-[40px] font-bold leading-none tracking-tight">{naira(link.amount)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {link.trackingCode && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold tracking-wide text-slate-700">{link.trackingCode}</span>
        )}
        {link.option && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FF0000]/10 px-3 py-1 text-xs font-semibold text-[#c00000]">
            <Bike className="h-3.5 w-3.5" aria-hidden /> {link.option}
          </span>
        )}
      </div>

      <ol className="relative mt-6 space-y-4 border-l border-dashed border-slate-300 pl-5">
        <li className="relative">
          <span className="absolute -left-[27px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#121212] ring-4 ring-white" aria-hidden />
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Pickup</p>
          <p className="text-sm font-medium">{link.pickupArea || "—"}</p>
        </li>
        <li className="relative">
          <MapPin className="absolute -left-[29px] top-0 h-4 w-4 text-[#FF0000]" aria-hidden />
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Drop-off</p>
          <p className="text-sm font-medium">{link.dropoffArea || "—"}</p>
        </li>
      </ol>

      {link.item && (
        <p className="mt-5 flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <Package className="h-4 w-4 shrink-0 text-slate-500" aria-hidden /> {link.item}
        </p>
      )}
      {link.expiresAt && (
        <p className="mt-3 text-xs text-slate-400">
          Link valid until {new Date(link.expiresAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
        </p>
      )}
    </div>
  );
}

function StatusBlock({
  icon,
  tone,
  title,
  body,
  children,
}: {
  icon: React.ReactNode;
  tone: "success" | "danger" | "warning" | "neutral";
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  const bg = { success: "bg-emerald-500", danger: "bg-[#e11d2e]", warning: "bg-amber-500", neutral: "bg-slate-100" }[tone];
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center" role="status" aria-live="polite">
      <div className={`mb-5 flex h-16 w-16 items-center justify-center rounded-full ${bg}`}>{icon}</div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">{body}</p>
      {children && <div className="mt-5 flex w-full flex-col items-center gap-3">{children}</div>}
    </div>
  );
}

function WhatsAppButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:brightness-95"
    >
      {label}
    </a>
  );
}

function AppDownload() {
  return (
    <div className="w-full rounded-2xl bg-slate-50 p-4 text-left">
      <p className="text-sm font-semibold">Get the Pickars app</p>
      <p className="mt-0.5 text-xs text-slate-500">Live rider tracking, faster booking and rewards on every delivery.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a href={IOS_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#121212] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-black">
          App Store
        </a>
        <a href={ANDROID_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#121212] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-black">
          Google Play
        </a>
      </div>
    </div>
  );
}
