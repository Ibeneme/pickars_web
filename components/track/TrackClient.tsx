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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Bike, Check, CircleSlash, Clock3, CreditCard, Loader2, Lock, MapPin, Package, RefreshCw, ShieldCheck, Smartphone, X } from "lucide-react";
import navImage from "@/public/logo.svg";
import GoogleMap from "@/components/track/GoogleMap";
import type { LatLng } from "@/components/track/TileMap";
import { ANDROID_URL, API_ORIGIN, IOS_URL } from "@/utils/constants";
import { decodePolyline } from "@/utils/polyline";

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
  /** Encoded polylines along the streets (null → straight line through the stops). */
  route?: { planned: string | null; live: string | null };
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

  const centered = state.kind !== "ok";

  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] pb-32 text-[#121212] antialiased lg:pb-28">
      <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Image src={navImage} alt="Pickars" className="h-7 w-auto" priority />
          {state.kind === "ok" && (
            <div className="flex items-center gap-2">
              {state.t.live && (
                <span className="hidden items-center gap-1.5 rounded-full bg-[#FF0000]/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#D40000] sm:flex">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF0000]" /> Live
                </span>
              )}
              {state.t.code && (
                <span className="rounded-full bg-[#F1F1F3] px-3 py-1.5 font-mono text-xs font-semibold tracking-[0.12em] text-slate-700">{state.t.code}</span>
              )}
            </div>
          )}
        </div>
      </header>

      <main className={`mx-auto px-4 pt-4 sm:px-6 sm:pt-6 ${centered ? "max-w-lg" : "max-w-6xl"}`}>
        {state.kind === "loading" && <Skeleton />}
        {state.kind === "invalid" && <Notice icon={<X className="h-6 w-6 text-white" />} title="Link not found" text="This tracking link isn't valid. Ask the sender to share it again." />}
        {state.kind === "unavailable" && (
          <Notice icon={<RefreshCw className="h-6 w-6 text-white" />} title="Tracking is temporarily unavailable" text="We couldn't reach live tracking right now. Your link is fine — please try again in a few minutes.">
            <RetryButton onClick={() => (setState({ kind: "loading" }), load())} />
          </Notice>
        )}
        {state.kind === "expired" && <Notice icon={<Clock3 className="h-6 w-6 text-white" />} title="Link expired" text="Tracking links stop working a few days after the delivery ends." />}
        {state.kind === "error" && (
          <Notice icon={<RefreshCw className="h-6 w-6 text-white" />} title="Can't load tracking" text="Check your connection and try again.">
            <RetryButton onClick={() => (setState({ kind: "loading" }), load())} />
          </Notice>
        )}
        {state.kind === "ok" && <TrackingView t={state.t} at={state.at} onPhoto={setViewer} pay={pay} onPay={startPayment} />}
      </main>

      {/* Download banner */}
      <div className="fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(env(safe-area-inset-bottom),12px)]">
        <div className="mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-white/10 bg-[#121212] px-4 py-3 text-white">
          <Smartphone className="h-5 w-5 shrink-0 text-[#FF0000]" />
          <p className="flex-1 text-xs leading-snug text-white/75">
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
        <button className="fixed inset-0 z-30 flex items-center justify-center bg-black/90 p-4" onClick={() => setViewer(null)} aria-label="Close photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={viewer} alt="Parcel photo" className="max-h-full max-w-full rounded-xl object-contain" referrerPolicy="no-referrer" />
        </button>
      )}
    </div>
  );
}

/** Route line joined to the pins at both ends (Google snaps routes to the nearest road). */
const joined = (start: LatLng | null, path: LatLng[], end: LatLng | null): LatLng[] | null => {
  if (path.length < 2) return null;
  const same = (a: LatLng, b: LatLng) => Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lng - b.lng) < 1e-6;
  const out = [...path];
  if (start && !same(start, out[0])) out.unshift(start);
  if (end && !same(end, out[out.length - 1])) out.push(end);
  return out;
};

const CARD = "rounded-[22px] border border-black/[0.06] bg-white";
const LABEL = "text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400";

function TrackingView({ t, at, onPhoto, pay, onPay }: { t: Tracking; at: number; onPhoto: (u: string) => void; pay: PayState; onPay: () => void }) {
  const head = HEADLINE[t.phase];
  const finished = t.phase === "delivered" || t.phase === "cancelled";
  const rider = finished ? null : t.riderLocation;
  const pickups = t.pickups && t.pickups.length ? t.pickups : [t.pickup];
  const multiPickup = t.mode === "multi_pickup" && pickups.length > 1;

  // Stable objects between polls (keyed by value), so the map only redraws what changed.
  const pickupsKey = JSON.stringify(pickups.map((p) => [p.lat, p.lng]));
  const dropoffsKey = JSON.stringify(t.dropoffs.map((p) => [p.lat, p.lng]));
  const pickupPts = useMemo(() => pickups.map(ll).filter((p): p is LatLng => !!p), [pickupsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const dropoffPts = useMemo(() => t.dropoffs.map(ll).filter((p): p is LatLng => !!p), [dropoffsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const riderPt = useMemo(() => (rider ? { lat: rider.lat, lng: rider.lng } : null), [rider?.lat, rider?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  const heading = useMemo(
    () => (finished ? null : t.eta?.to === "pickup" ? pickupPts[0] ?? null : dropoffPts[0] ?? null),
    [finished, t.eta?.to, pickupPts, dropoffPts],
  );
  // Every delivery gets a line: along the streets when the server has one,
  // otherwise straight through the stops (drawn along the earth's curve, so
  // city-to-city and country-to-country routes still show).
  const plannedRoute = useMemo(() => {
    const stops = [...pickupPts, ...dropoffPts];
    return joined(stops[0] ?? null, decodePolyline(t.route?.planned), stops[stops.length - 1] ?? null) ?? (stops.length > 1 ? stops : null);
  }, [t.route?.planned, pickupPts, dropoffPts]);
  const liveRoute = useMemo(
    () => (riderPt ? joined(riderPt, decodePolyline(t.route?.live), heading) ?? (heading ? [riderPt, heading] : null) : null),
    [t.route?.live, riderPt, heading],
  );
  const hasMap = pickupPts.length > 0 || dropoffPts.length > 0;

  return (
    <div className={hasMap ? "grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-6" : "mx-auto max-w-lg"}>
      {hasMap && (
        <section className={`${CARD} overflow-hidden lg:sticky lg:top-20`}>
          <div className="h-[48vh] min-h-[300px] lg:h-[calc(100dvh-12rem)] lg:min-h-[520px]">
            <GoogleMap pickups={pickupPts} dropoffs={dropoffPts} rider={riderPt} heading={heading} route={plannedRoute} liveRoute={liveRoute} />
          </div>
          <MapLegend live={!!riderPt} />
        </section>
      )}

      <div className="space-y-4">
        <section className={`${CARD} p-6`}>
          <div className="flex items-start gap-4">
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                t.phase === "delivered" ? "bg-emerald-600" : t.phase === "cancelled" ? "bg-slate-400" : "bg-[#121212]"
              }`}
            >
              {t.phase === "delivered" ? <Check className="h-5 w-5 text-white" /> : t.phase === "cancelled" ? <CircleSlash className="h-5 w-5 text-white" /> : <Bike className="h-5 w-5 text-white" />}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-[22px] font-bold leading-tight tracking-tight">{head.title}</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                {t.phase === "delivered" && t.timestamps.deliveredAt
                  ? `Delivered ${time(t.timestamps.deliveredAt)}`
                  : t.phase === "cancelled" && t.timestamps.cancelledAt
                    ? `Cancelled ${time(t.timestamps.cancelledAt)}`
                    : head.sub}
              </p>
            </div>
          </div>

          {t.phase !== "cancelled" && <Steps steps={t.steps} />}

          {t.rider && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-[#F6F6F8] p-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#121212] text-sm font-bold text-white">{(t.rider.firstName || "R").charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{t.rider.firstName || "Your rider"}</div>
                <div className="text-xs text-slate-500">Pickars rider</div>
              </div>
              {t.rider.plateNumber && <span className="rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold tracking-wider">{t.rider.plateNumber}</span>}
            </div>
          )}
        </section>

        <PaymentCard t={t} pay={pay} onPay={onPay} />

        <section className={`${CARD} p-5`}>
          <div className="mb-3 flex items-center justify-between">
            <span className={LABEL}>Route</span>
            <span className="text-xs font-medium text-slate-500">
              {multiPickup ? `${pickups.length} pickups → 1 drop-off` : t.dropoffs.length > 1 ? `1 pickup → ${t.dropoffs.length} drop-offs` : "1 pickup → 1 drop-off"}
            </span>
          </div>
          <ol>
            {pickups.map((p, i) => (
              <Stop
                key={`p${i}`}
                kind="pickup"
                number={multiPickup ? i + 1 : null}
                label={multiPickup ? `Pickup ${i + 1}` : "Pickup"}
                value={p.area || "Pickup point"}
                last={false}
              />
            ))}
            {t.dropoffs.map((d, i) => (
              <Stop
                key={`d${i}`}
                kind="dropoff"
                number={t.dropoffs.length > 1 ? i + 1 : null}
                label={t.dropoffs.length > 1 ? `Drop-off ${i + 1}` : "Drop-off"}
                value={d.area || "Drop-off point"}
                last={i === t.dropoffs.length - 1}
              />
            ))}
          </ol>
        </section>

        {t.pickupPhotos.length > 0 && (
          <section className={`${CARD} p-5`}>
            <div className="mb-3 flex items-center gap-2">
              <Package className="h-4 w-4 text-slate-400" />
              <span className={LABEL}>Parcel photos ({t.pickupPhotos.length})</span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-4">
              {t.pickupPhotos.map((p, i) => (
                <button
                  key={p.url}
                  onClick={() => onPhoto(p.url)}
                  className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100 transition hover:opacity-90 focus:outline-none focus-visible:border-[#121212]"
                  aria-label={`View parcel photo ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={`Parcel photo ${i + 1} taken at pickup`} className="h-full w-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                </button>
              ))}
            </div>
          </section>
        )}

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
          {t.live ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF0000] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF0000]" />
              </span>
              Live · updated {new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit", second: "2-digit" }).format(at)}
            </>
          ) : (
            "Live tracking has ended for this delivery."
          )}
        </p>
      </div>
    </div>
  );
}

function MapLegend({ live }: { live: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 px-4 py-2.5 text-[11px] font-medium text-slate-500">
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#121212]" /> Pickup
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF0000]" /> Drop-off
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-[3px] w-4 rounded bg-[#121212]/60" /> Route
      </span>
      {live && (
        <span className="flex items-center gap-1.5">
          <span className="h-[3px] w-4 rounded bg-[#FF0000]" /> Rider
        </span>
      )}
    </div>
  );
}

function PaymentCard({ t, pay, onPay }: { t: Tracking; pay: PayState; onPay: () => void }) {
  const p = t.payment;
  if (!p) return null;
  const paid = p.paid || pay.kind === "paid";
  if (!paid && !p.canPay && pay.kind !== "verifying") return null;
  return (
    <section className={`${CARD} p-5`} aria-live="polite">
      {paid ? (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600">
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
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className={LABEL}>Amount due</div>
              <div className="mt-1 text-2xl font-bold leading-none">{naira(p.amountDue)}</div>
            </div>
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">Unpaid</span>
          </div>
          {pay.kind === "failed" && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{pay.message}</p>}
          {pay.kind === "pending" && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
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
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5" /> Card, bank transfer or USSD via Paystack <ShieldCheck className="h-3.5 w-3.5" />
          </p>
        </>
      )}
    </section>
  );
}

function Steps({ steps }: { steps: Tracking["steps"] }) {
  const n = Math.max(steps.length, 1);
  const current = Math.max(0, steps.findIndex((s) => s.current));
  const allDone = steps.every((s, i) => s.done || (i === steps.length - 1 && s.current));
  const pct = allDone ? 100 : n > 1 ? (current / (n - 1)) * 100 : 0;
  const inset = `${50 / n}%`; // the rail runs from the centre of the first dot to the centre of the last
  return (
    <div className="relative mt-6" aria-label={`Progress: ${steps.find((s) => s.current)?.label ?? ""}`}>
      <div className="absolute top-[10px] h-[2px] bg-slate-200" style={{ left: inset, right: inset }}>
        <div className="h-full bg-[#FF0000] transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {steps.map((s) => (
          <li key={s.key} className="flex flex-col items-center gap-2">
            <span
              className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 ${
                s.done ? "border-[#121212] bg-[#121212]" : s.current ? "border-[#FF0000] bg-white" : "border-slate-300 bg-white"
              }`}
            >
              {s.done ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : s.current ? <span className="h-2 w-2 rounded-full bg-[#FF0000]" /> : null}
            </span>
            <span className={`px-0.5 text-center text-[11px] leading-tight ${s.current ? "font-bold text-[#121212]" : s.done ? "font-medium text-slate-600" : "text-slate-400"}`}>{s.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stop({ kind, number, label, value, last }: { kind: "pickup" | "dropoff"; number: number | null; label: string; value: string; last: boolean }) {
  return (
    <li className="relative flex gap-3 pb-4 last:pb-0">
      {!last && <span className="absolute bottom-0 left-[13px] top-7 w-px bg-slate-200" aria-hidden />}
      <span
        className={`relative z-[1] flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
          kind === "pickup" ? "bg-[#121212]" : "bg-[#FF0000]"
        }`}
      >
        {number ?? (kind === "pickup" ? <span className="h-2 w-2 rounded-full bg-white" /> : <MapPin className="h-3.5 w-3.5" />)}
      </span>
      <div className="min-w-0 pt-0.5">
        <div className={LABEL}>{label}</div>
        <div className="truncate text-sm font-medium">{value}</div>
      </div>
    </li>
  );
}

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#121212] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
      <RefreshCw className="h-4 w-4" /> Try again
    </button>
  );
}

function Notice({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className={`${CARD} flex flex-col items-center px-6 py-14 text-center`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#121212]">{icon}</span>
      <h1 className="mt-4 text-lg font-bold">{title}</h1>
      <p className="mt-1 max-w-xs text-sm text-slate-500">{text}</p>
      {children}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className={`${CARD} h-[46vh] min-h-[280px] bg-slate-100`} />
      <div className={`${CARD} space-y-3 p-5`}>
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="h-4 w-1/2 rounded bg-slate-200" />
        <div className="h-10 rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}
