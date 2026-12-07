"use client";

/**
 * Public live tracking page (pickars.com/track/<token>).
 *   GET  /api/v1/track/:token          safe tracking view, polled every ~10 s
 *        while live (paused when the tab is hidden, stopped once delivered or
 *        cancelled — the server also stops sending the rider's position then)
 *   POST /api/v1/track/:token/pay      "Pay Now" for an unpaid delivery → Paystack
 *   POST /api/v1/track/:token/verify   on return from Paystack (?reference=…),
 *        the server verifies the payment, marks the ride Paid (live in the
 *        apps too) and emails the receipt to the booker.
 * The page never sees phone numbers, emails, card data or Delivery PINs.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Bike, Check, CircleSlash, Clock3, CreditCard, Loader2, Lock, MapPin, Package, RefreshCw, ShieldCheck, Smartphone, X } from "lucide-react";
import navImage from "@/public/logo.svg";
import GoogleMap from "@/components/track/GoogleMap";
import type { LatLng } from "@/components/track/TileMap";
import { ANDROID_URL, API_ORIGIN, IOS_URL } from "@/utils/constants";

type Phase = "requested" | "assigned" | "in_transit" | "delivered" | "cancelled";
type Point = Partial<LatLng> & { area?: string | null };
type Tracking = {
  code: string | null;
  phase: Phase;
  steps: { key: string; label: string; done: boolean; current: boolean }[];
  live: boolean;
  mode?: "multi_dropoff" | "multi_pickup";
  pickup: Point;
  pickups?: Point[];
  dropoffs: Point[];
  payment?: { paid: boolean; amountDue: number; currency: string; canPay: boolean };
  rider: { firstName: string | null; plateNumber: string | null } | null;
  riderLocation: LatLng | null;
  eta: { minutes: number; to: "pickup" | "dropoff" } | null;
  pickupPhotos: { url: string; uploadedAt: string | null }[];
  timestamps: { requestedAt: string | null; startedAt: string | null; deliveredAt: string | null; cancelledAt: string | null };
  refreshAfterSeconds: number | null;
};
type State = { kind: "loading" } | { kind: "ok"; t: Tracking; at: number } | { kind: "invalid" } | { kind: "expired" } | { kind: "error" } | { kind: "unavailable" };

const TOKEN_RE = /^[A-Za-z0-9_-]{24,64}$/;
/**
 * Chat apps sometimes damage auto-linked URLs: "%20", a trailing "." / ")" /
 * "," from the sentence, or (old links) a cut-off trailing "-". Clean what we
 * can here; the server also tolerates these and returns the canonical token.
 */
const cleanToken = (raw: string) => {
  let t = String(raw || "").trim();
  try {
    t = decodeURIComponent(t);
  } catch {
    /* keep as is */
  }
  t = t.trim().replace(/[^A-Za-z0-9_-]+$/, "");
  return TOKEN_RE.test(t) ? t : (t.match(/^[A-Za-z0-9_-]{24,64}/)?.[0] ?? t);
};
const REF_RE = /^PL-[A-Za-z0-9-]{6,60}$/;
const naira = (n: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n || 0);
type PayState = { kind: "idle" } | { kind: "starting" } | { kind: "verifying" } | { kind: "paid" } | { kind: "pending" } | { kind: "failed"; message: string };

async function postJson(path: string, body?: unknown) {
  const res = await fetch(`${API_ORIGIN}/api/v1/track/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  const json = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, body: json };
}
const ll = (p?: Point | null): LatLng | null => (p && typeof p.lat === "number" && typeof p.lng === "number" ? { lat: p.lat, lng: p.lng } : null);
const time = (iso?: string | null) => (iso ? new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit", day: "numeric", month: "short" }).format(new Date(iso)) : "");

const HEADLINE: Record<Phase, { title: string; sub: string }> = {
  requested: { title: "Finding a rider", sub: "We're matching this delivery with a nearby rider." },
  assigned: { title: "Rider on the way to pickup", sub: "The rider is heading to collect the parcel." },
  in_transit: { title: "Parcel on the way", sub: "The rider has the parcel and is heading to the drop-off." },
  delivered: { title: "Delivered", sub: "This delivery has been completed." },
  cancelled: { title: "Delivery cancelled", sub: "This delivery was cancelled." },
};

export default function TrackClient() {
  const params = useParams<{ token: string }>();
  const [token, setToken] = useState(() => cleanToken(String(params?.token || "")));
  const [state, setState] = useState<State>({ kind: "loading" });
  const [viewer, setViewer] = useState<string | null>(null);
  const [pay, setPay] = useState<PayState>({ kind: "idle" });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (): Promise<Tracking | null> => {
    if (!TOKEN_RE.test(token)) {
      setState({ kind: "invalid" });
      return null;
    }
    try {
      const res = await fetch(`${API_ORIGIN}/api/v1/track/${encodeURIComponent(token)}`, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
      const body = await res.json().catch(() => null);
      if (res.status === 404) {
        // Only the tracking service's own "NOT_FOUND" means the token is unknown. A 404
        // without it means the API at API_ORIGIN has no /api/v1/track route (old deploy
        // or NEXT_PUBLIC_API_URL pointing at the wrong server) — not a bad link.
        if (body?.code === "NOT_FOUND") return setState({ kind: "invalid" }), null;
        console.error(`[track] ${API_ORIGIN} has no /api/v1/track route — deploy the latest pickars-server or fix NEXT_PUBLIC_API_URL.`);
        return setState((s) => (s.kind === "ok" ? s : { kind: "unavailable" })), null;
      }
      if (res.status === 410) return setState({ kind: "expired" }), null;
      if (!res.ok || !body?.tracking) throw new Error("bad response");
      // Damaged link opened → put the canonical token in the address bar and use it.
      if (typeof body.token === "string" && TOKEN_RE.test(body.token) && body.token !== token) {
        window.history.replaceState(null, "", `/track/${body.token}${window.location.search}`);
        setToken(body.token);
      }
      setState({ kind: "ok", t: body.tracking, at: Date.now() });
      return body.tracking as Tracking;
    } catch {
      setState((s) => (s.kind === "ok" ? s : { kind: "error" })); // keep last good view on a blip
      return null;
    }
  }, [token]);

  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      const t = await load();
      if (stopped) return;
      const every = t?.refreshAfterSeconds ?? (t ? null : 20);
      if (every) timer.current = setTimeout(() => (document.hidden ? waitVisible() : tick()), every * 1000);
    };
    const waitVisible = () => {
      const on = () => {
        if (!document.hidden) {
          document.removeEventListener("visibilitychange", on);
          tick();
        }
      };
      document.addEventListener("visibilitychange", on);
    };
    tick();
    return () => {
      stopped = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [load]);

  // Back from Paystack (?reference=…): verify on the server, then show Paid.
  useEffect(() => {
    if (typeof window === "undefined" || !TOKEN_RE.test(token)) return;
    const url = new URL(window.location.href);
    const reference = url.searchParams.get("reference") || url.searchParams.get("trxref");
    if (!reference) return;
    url.searchParams.delete("reference");
    url.searchParams.delete("trxref");
    window.history.replaceState(null, "", url.pathname + url.search); // reference out of the address bar
    if (!REF_RE.test(reference)) return;
    let cancelled = false;
    (async () => {
      setPay({ kind: "verifying" });
      for (let attempt = 0; attempt < 6 && !cancelled; attempt++) {
        const r = await postJson(`${encodeURIComponent(token)}/verify`, { reference }).catch(() => null);
        const status = r?.body?.status;
        if (status === "paid") {
          setPay({ kind: "paid" });
          load();
          return;
        }
        if (status === "failed" || (r && !r.ok && r.status !== 429)) {
          setPay({ kind: "failed", message: r?.body?.message || "The payment didn't go through. You weren't charged — please try again." });
          return;
        }
        await new Promise((x) => setTimeout(x, 3000)); // pending — Paystack still processing
      }
      if (!cancelled) setPay({ kind: "pending" });
    })();
    return () => {
      cancelled = true;
    };
  }, [token, load]);

  const startPayment = async () => {
    setPay({ kind: "starting" });
    const r = await postJson(`${encodeURIComponent(token)}/pay`).catch(() => null);
    if (r?.ok && typeof r.body?.authorizationUrl === "string" && r.body.authorizationUrl.startsWith("https://")) {
      window.location.assign(r.body.authorizationUrl);
      return;
    }
    if (r?.body?.code === "ALREADY_PAID") {
      setPay({ kind: "paid" });
      load();
      return;
    }
    setPay({ kind: "failed", message: r?.body?.message || "Payments are unavailable right now. Please try again." });
  };

  return (
    <div className="min-h-[100dvh] bg-[#f8f9fa] pb-28 text-[#121212]">
      <header className="mx-auto flex max-w-lg items-center justify-between px-5 pt-5">
        <Image src={navImage} alt="Pickars" className="h-8 w-auto" priority />
        {state.kind === "ok" && state.t.code && (
          <span className="rounded-full bg-white px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-slate-700 shadow-sm ring-1 ring-black/5">{state.t.code}</span>
        )}
      </header>

      <main className="mx-auto max-w-lg px-4 pt-4">
        {state.kind === "loading" && <Skeleton />}
        {state.kind === "invalid" && <Notice icon={<X className="h-7 w-7 text-white" />} title="Link not found" text="This tracking link isn't valid. Ask the sender to share it again." />}
        {state.kind === "unavailable" && (
          <Notice icon={<RefreshCw className="h-7 w-7 text-white" />} title="Tracking is temporarily unavailable" text="We couldn't reach live tracking right now. Your link is fine — please try again in a few minutes.">
            <button onClick={() => (setState({ kind: "loading" }), load())} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#121212] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
          </Notice>
        )}
        {state.kind === "expired" && <Notice icon={<Clock3 className="h-7 w-7 text-white" />} title="Link expired" text="Tracking links stop working a few days after the delivery ends." />}
        {state.kind === "error" && (
          <Notice icon={<RefreshCw className="h-7 w-7 text-white" />} title="Can't load tracking" text="Check your connection and try again.">
            <button onClick={() => (setState({ kind: "loading" }), load())} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#121212] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
          </Notice>
        )}
        {state.kind === "ok" && <TrackingView t={state.t} at={state.at} onPhoto={setViewer} pay={pay} onPay={startPayment} />}
      </main>

      {/* Download banner */}
      <div className="fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(env(safe-area-inset-bottom),12px)]">
        <div className="mx-auto flex max-w-lg items-center gap-3 rounded-2xl bg-[#121212] px-4 py-3 text-white shadow-[0_10px_40px_-12px_rgba(0,0,0,0.6)]">
          <Smartphone className="h-5 w-5 shrink-0 text-[#FF0000]" />
          <p className="flex-1 text-xs leading-snug text-white/80">
            <span className="font-semibold text-white">Send with Pickars.</span> Fast, trackable deliveries.
          </p>
          <a href={IOS_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121212] hover:bg-slate-100">
            iOS
          </a>
          <a href={ANDROID_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121212] hover:bg-slate-100">
            Android
          </a>
        </div>
      </div>

      {viewer && (
        <button className="fixed inset-0 z-30 flex items-center justify-center bg-black/85 p-4" onClick={() => setViewer(null)} aria-label="Close photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={viewer} alt="Parcel photo" className="max-h-full max-w-full rounded-xl object-contain" referrerPolicy="no-referrer" />
        </button>
      )}
    </div>
  );
}

function TrackingView({ t, at, onPhoto, pay, onPay }: { t: Tracking; at: number; onPhoto: (u: string) => void; pay: PayState; onPay: () => void }) {
  const head = HEADLINE[t.phase];
  const finished = t.phase === "delivered" || t.phase === "cancelled";
  const rider = t.riderLocation;
  const pickups = t.pickups && t.pickups.length ? t.pickups : [t.pickup];
  const multiPickup = t.mode === "multi_pickup" && pickups.length > 1;
  const pickupPts = pickups.map(ll).filter((p): p is LatLng => !!p);
  const heading = t.eta?.to === "pickup" ? ll(pickups[0]) : ll(t.dropoffs[0]);
  const hasMap = pickupPts.length > 0 || t.dropoffs.some((d) => ll(d));

  return (
    <div className="space-y-3">
      <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
        {hasMap && (
          <div className="h-[42vh] min-h-[260px]">
            <GoogleMap pickups={pickupPts} dropoffs={t.dropoffs.map(ll).filter((p): p is LatLng => !!p)} rider={finished ? null : rider} heading={finished ? null : heading} />
          </div>
        )}

        <div className="px-5 pb-5 pt-4">
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.phase === "delivered" ? "bg-emerald-500" : t.phase === "cancelled" ? "bg-slate-400" : "bg-[#121212]"}`}>
              {t.phase === "delivered" ? <Check className="h-5 w-5 text-white" /> : t.phase === "cancelled" ? <CircleSlash className="h-5 w-5 text-white" /> : <Bike className="h-5 w-5 text-white" />}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-bold leading-tight">{head.title}</h1>
              <p className="mt-0.5 text-sm text-slate-500">
                {t.phase === "delivered" && t.timestamps.deliveredAt ? `Delivered ${time(t.timestamps.deliveredAt)}` : t.phase === "cancelled" && t.timestamps.cancelledAt ? `Cancelled ${time(t.timestamps.cancelledAt)}` : head.sub}
              </p>
            </div>
            {t.eta && !finished && (
              <div className="text-right">
                <div className="text-xl font-bold leading-none">~{t.eta.minutes}</div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500">min</div>
              </div>
            )}
          </div>

          {t.phase !== "cancelled" && <Steps steps={t.steps} />}

          {t.rider && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-black/5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-sm font-bold text-white">{(t.rider.firstName || "R").charAt(0)}</span>
              <div className="flex-1">
                <div className="text-sm font-semibold">{t.rider.firstName || "Your rider"}</div>
                <div className="text-xs text-slate-500">Pickars rider</div>
              </div>
              {t.rider.plateNumber && <span className="rounded-md bg-white px-2 py-1 font-mono text-xs font-bold tracking-wider ring-1 ring-black/10">{t.rider.plateNumber}</span>}
            </div>
          )}
        </div>
      </section>

      <PaymentCard t={t} pay={pay} onPay={onPay} />

      <section className="rounded-[24px] bg-white px-5 py-4 shadow-sm ring-1 ring-black/5">
        {multiPickup && (
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {pickups.length} pickups → 1 drop-off
          </div>
        )}
        {pickups.map((p, i) => (
          <Stop
            key={`p${i}`}
            icon={
              multiPickup ? (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#121212] text-[10px] font-bold text-white">{i + 1}</span>
              ) : (
                <span className="h-2.5 w-2.5 rounded-full bg-[#121212]" />
              )
            }
            label={multiPickup ? `Pickup ${i + 1}` : "Pickup"}
            value={p.area || "Pickup point"}
          />
        ))}
        {t.dropoffs.map((d, i) => (
          <Stop key={i} icon={<MapPin className="h-4 w-4 text-[#FF0000]" />} label={t.dropoffs.length > 1 ? `Drop-off ${i + 1}` : "Drop-off"} value={d.area || "Drop-off point"} />
        ))}
      </section>

      {t.pickupPhotos.length > 0 && (
        <section className="rounded-[24px] bg-white px-5 py-4 shadow-sm ring-1 ring-black/5">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Package className="h-4 w-4" /> Parcel photos ({t.pickupPhotos.length})
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {t.pickupPhotos.map((p) => (
              <button key={p.url} onClick={() => onPhoto(p.url)} className="shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10" aria-label="View parcel photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="Parcel photo taken at pickup" className="h-20 w-20 object-cover" referrerPolicy="no-referrer" loading="lazy" />
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-xs text-slate-400">
        {t.live ? (
          <>
            <Loader2 className="h-3 w-3 animate-spin" /> Live · updated {new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit", second: "2-digit" }).format(at)}
          </>
        ) : (
          "Live tracking has ended for this delivery."
        )}
      </p>
    </div>
  );
}

function PaymentCard({ t, pay, onPay }: { t: Tracking; pay: PayState; onPay: () => void }) {
  const p = t.payment;
  if (!p) return null;
  const paid = p.paid || pay.kind === "paid";
  if (!paid && !p.canPay && pay.kind !== "verifying") return null;
  return (
    <section className="rounded-[24px] bg-white px-5 py-4 shadow-sm ring-1 ring-black/5" aria-live="polite">
      {paid ? (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500">
            <Check className="h-5 w-5 text-white" strokeWidth={3} />
          </span>
          <div>
            <div className="text-sm font-bold">Paid</div>
            <div className="text-xs text-slate-500">This delivery is paid — thank you!</div>
          </div>
        </div>
      ) : pay.kind === "verifying" ? (
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin" /> Confirming your payment with Paystack…
        </div>
      ) : (
        <>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Amount due</div>
              <div className="text-2xl font-bold">{naira(p.amountDue)}</div>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">Unpaid</span>
          </div>
          {pay.kind === "failed" && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{pay.message}</p>}
          {pay.kind === "pending" && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Your payment is still processing. This page updates automatically once it&apos;s confirmed.
            </p>
          )}
          <button
            onClick={onPay}
            disabled={pay.kind === "starting"}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#121212] px-6 py-3.5 text-base font-semibold text-white transition hover:bg-black disabled:cursor-wait disabled:opacity-70"
          >
            {pay.kind === "starting" ? <Loader2 className="h-5 w-5 animate-spin" /> : <CreditCard className="h-5 w-5" />}
            {pay.kind === "starting" ? "Opening secure checkout…" : `Pay ${naira(p.amountDue)} now`}
          </button>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5" /> Card, bank transfer or USSD via Paystack <ShieldCheck className="h-3.5 w-3.5" />
          </p>
        </>
      )}
    </section>
  );
}

function Steps({ steps }: { steps: Tracking["steps"] }) {
  const current = Math.max(0, steps.findIndex((s) => s.current));
  const allDone = steps.every((s, i) => s.done || (i === steps.length - 1 && s.current));
  const pct = allDone ? 100 : (current / (steps.length - 1)) * 100;
  return (
    <div className="relative mt-5" aria-label={`Progress: ${steps.find((s) => s.current)?.label ?? ""}`}>
      <div className="absolute left-[12.5%] right-[12.5%] top-[10px] h-[3px] rounded bg-slate-200">
        <div className="h-full rounded bg-[#FF0000] transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      <ol className="relative grid grid-cols-4">
        {steps.map((s) => (
          <li key={s.key} className="flex flex-col items-center gap-1.5">
            <span
              className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 ${
                s.done ? "border-[#121212] bg-[#121212]" : s.current ? "border-[#FF0000] bg-white shadow-[0_0_0_4px_rgba(255,0,0,0.12)]" : "border-slate-300 bg-white"
              }`}
            >
              {s.done ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : s.current ? <span className="h-2 w-2 rounded-full bg-[#FF0000]" /> : null}
            </span>
            <span className={`text-center text-[11px] ${s.current ? "font-bold text-[#121212]" : s.done ? "font-medium text-slate-600" : "text-slate-400"}`}>{s.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stop({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100">{icon}</span>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</div>
        <div className="truncate text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}

function Notice({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[28px] bg-white px-6 py-14 text-center shadow-sm ring-1 ring-black/5">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#121212]">{icon}</span>
      <h1 className="mt-4 text-lg font-bold">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
      {children}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[28px] bg-white ring-1 ring-black/5">
      <div className="h-[42vh] min-h-[260px] bg-slate-200" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="h-4 w-1/2 rounded bg-slate-200" />
        <div className="h-10 rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}
