"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaSearch,
  FaBicycle,
  FaBoxOpen,
  FaCheckCircle,
  FaUser,
  FaMapMarkerAlt,
  FaHistory,
  FaTimes,
  FaCreditCard,
  FaCheck,
} from "react-icons/fa";
import { ArrowRight, MapPin, UserRound, CreditCard } from "lucide-react";
import { LiveMap } from "@/components/landing-page/home-sections/home-with-map-section";
import { useDispatch, useSelector } from "react-redux";

import { getManualRide } from "@/api/slices/manualRideSlice";
import { API_ORIGIN } from "@/utils/constants";
import type { AppDispatch, RootState } from "@/api/store";

const TRACKING_HISTORY_KEY = "recentTrackingIds";

const TrackingPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { currentRide, loading, error } = useSelector(
    (state: RootState) => state.manualRide || {},
  );

  const [trackingId, setTrackingId] = useState("");
  const [searched, setSearched] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [demoDelivered, setDemoDelivered] = useState(false); // example map in the hero
  const [paying, setPaying] = useState(false);
  const [payNote, setPayNote] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const codeApi = (code: string, action: "pay" | "verify") =>
    `${API_ORIGIN}/api/v1/admin/manual-ride-tracking/${encodeURIComponent(code)}/${action}`;

  // load saved searches; open ?code=… (e.g. back from Paystack with ?reference=…)
  useEffect(() => {
    const saved = localStorage.getItem(TRACKING_HISTORY_KEY);
    const list: string[] = saved ? JSON.parse(saved) : [];
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const ref = params.get("reference") || params.get("trxref");
    const run = async () => {
      setRecentSearches(list);
      if (!code) return;
      setTrackingId(code);
      setSearched(true);
      if (ref) {
        try {
          const r = await fetch(codeApi(code, "verify"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reference: ref }),
          });
          const j = await r.json().catch(() => ({}));
          setPayNote(
            r.ok && j.status === "paid"
              ? { ok: true, text: "Payment received. Thank you!" }
              : {
                  ok: false,
                  text:
                    j.message ||
                    "We couldn't confirm that payment yet. It can take a minute; refresh to check again.",
                },
          );
        } catch {
          setPayNote({
            ok: false,
            text: "We couldn't confirm that payment yet. Refresh to check again.",
          });
        }
        window.history.replaceState(
          null,
          "",
          `/app/tracking?code=${encodeURIComponent(code)}`,
        );
      }
      dispatch(getManualRide(code));
    };
    run();
  }, [dispatch]);

  const startPayment = async () => {
    const code = currentRide?.trackingCode || currentRide?.trackingId;
    if (!code || paying) return;
    setPaying(true);
    setPayNote(null);
    try {
      const r = await fetch(codeApi(code, "pay"), { method: "POST" });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.authorizationUrl) {
        window.location.href = j.authorizationUrl;
        return;
      }
      setPayNote({
        ok: false,
        text:
          j.message || "Payments are unavailable right now. Please try again.",
      });
      if (j.code === "ALREADY_PAID") dispatch(getManualRide(code));
    } catch {
      setPayNote({
        ok: false,
        text: "Payments are unavailable right now. Please try again.",
      });
    }
    setPaying(false);
  };

  const saveToHistory = (id: string) => {
    if (!id.trim()) return;
    const updated = [
      id.trim(),
      ...recentSearches.filter((item) => item !== id),
    ].slice(0, 6);
    setRecentSearches(updated);
    localStorage.setItem(TRACKING_HISTORY_KEY, JSON.stringify(updated));
  };

  const handleSearch = async (e?: React.FormEvent, id?: string) => {
    e?.preventDefault();
    const searchId = id || trackingId.trim();
    if (!searchId) return;
    setTrackingId(searchId);
    setSearched(true);
    await dispatch(getManualRide(searchId));
    saveToHistory(searchId);
  };

  const removeFromHistory = (idToRemove: string) => {
    const updated = recentSearches.filter((id) => id !== idToRemove);
    setRecentSearches(updated);
    localStorage.setItem(TRACKING_HISTORY_KEY, JSON.stringify(updated));
  };

  const clearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem(TRACKING_HISTORY_KEY);
  };

  const getStatus = (ride: any) => {
    if (ride?.cancelRide?.isCancelled)
      return { label: "Cancelled", color: "text-gray-500", bg: "bg-gray-100" };
    if (ride?.endRide?.isEnded)
      return {
        label: "Delivered",
        color: "text-emerald-600",
        bg: "bg-emerald-50",
      };
    if (ride?.startRide?.isStarted)
      return {
        label: "Ride Started",
        color: "text-blue-600",
        bg: "bg-blue-50",
      };
    if (ride?.acceptRide)
      return {
        label: "Rider Assigned",
        color: "text-amber-600",
        bg: "bg-amber-50",
      };
    if (ride?.isAwaiting)
      return {
        label: "Awaiting Rider",
        color: "text-purple-600",
        bg: "bg-purple-50",
      };
    if (ride?.isManual)
      return {
        label: "Manual Booking",
        color: "text-orange-600",
        bg: "bg-orange-50",
      };
    return {
      label: "Order Confirmed",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    };
  };

  const statusInfo = currentRide ? getStatus(currentRide) : null;

  const cancelled = !!currentRide?.cancelRide?.isCancelled;
  const ended = !!currentRide?.endRide?.isEnded;
  const started = !!currentRide?.startRide?.isStarted || ended;
  const steps = [
    {
      label: "Booked",
      icon: FaCheckCircle,
      active: !!currentRide,
      time: currentRide?.createdAt,
      text: "Your delivery was booked.",
      bad: false,
    },
    {
      label: "Rider assigned",
      icon: FaUser,
      active: !!currentRide?.acceptRide || started,
      time: undefined,
      text: "A rider accepted and headed to the pickup.",
      bad: false,
    },
    {
      label: "On the way",
      icon: FaBicycle,
      active: started,
      time: currentRide?.startRide?.timestamp,
      text: "Your package was picked up and is on its way.",
      bad: false,
    },
    cancelled
      ? {
          label: "Cancelled",
          icon: FaTimes,
          active: true,
          time: currentRide?.cancelRide?.timestamp,
          text: "This delivery was cancelled.",
          bad: true,
        }
      : {
          label: "Delivered",
          icon: FaBoxOpen,
          active: ended,
          time: currentRide?.endRide?.timestamp,
          text: "Your package was handed over.",
          bad: false,
        },
  ];
  const when = (t?: string) => (t ? formatDate(t) : null);

  const payment = currentRide?.payment as
    { paid: boolean; amountDue: number; canPay: boolean } | undefined;

  const formatDate = (dateString?: string) => {
    if (!dateString)
      return new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <main className="min-h-screen bg-[#f4f4f4] pt-[120px] font-['Lufga'] text-[#111]">
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-16">
        {/* Hero: search on the left, a live example map on the right (until you search) */}
        <div
          className={`mb-16 grid items-center gap-12 ${searched ? "" : "lg:grid-cols-[1.05fr_1fr] lg:gap-16"}`}
        >
          <div
            className={searched ? "mx-auto w-full max-w-2xl text-center" : ""}
          >
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/45 ${searched ? "justify-center" : ""}`}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#ff0000]" />
                <span className="relative h-2 w-2 rounded-full bg-[#ff0000]" />
              </span>
              Live tracking
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mt-5 text-[52px] font-black leading-[0.92] tracking-tight sm:text-7xl lg:text-[92px]"
            >
              Track your
              <br />
              <span className="whitespace-nowrap">
                <motion.span
                  initial={{ rotate: 0, scale: 0.7, opacity: 0 }}
                  animate={{ rotate: -3, scale: 1, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 14,
                    delay: 0.3,
                  }}
                  className="inline-block rounded-[18px] bg-[#ff0000] px-4 pb-2 text-white sm:rounded-[26px] sm:px-5"
                >
                  package
                </motion.span>
                <span className="text-[#ff0000]">.</span>
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={`mt-5 max-w-lg text-[17px] leading-relaxed text-black/60 ${searched ? "mx-auto" : ""}`}
            >
              Enter your tracking ID to see your rider, every stage of the trip,
              and the moment it&apos;s delivered.
            </motion.p>

            {/* Search */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              onSubmit={handleSearch}
              className="relative mt-8"
            >
              <input
                type="text"
                aria-label="Tracking ID"
                placeholder="Enter tracking ID"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="h-[68px] w-full rounded-full border-2 border-black/10 bg-white pl-7 pr-[150px] text-[17px] font-medium outline-none transition-colors placeholder:text-black/35 focus:border-black"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 flex h-[52px] -translate-y-1/2 items-center gap-2 rounded-full bg-black px-6 text-[15px] font-bold text-white transition-colors hover:bg-[#ff0000] disabled:opacity-70"
              >
                {loading ? (
                  "Searching…"
                ) : (
                  <>
                    Track <ArrowRight size={17} />
                  </>
                )}
              </button>
            </motion.form>

            {recentSearches.length > 0 && (
              <div className="mt-5">
                <div
                  className={`mb-2.5 flex items-center gap-3 px-1 text-[13px] text-black/45 ${searched ? "justify-center" : "justify-between"}`}
                >
                  <span className="flex items-center gap-2">
                    <FaHistory /> Recent
                  </span>
                  <button
                    onClick={clearHistory}
                    className="text-[12px] text-black/40 transition-colors hover:text-[#ff0000]"
                  >
                    Clear all
                  </button>
                </div>
                <div
                  className={`flex flex-wrap gap-2 ${searched ? "justify-center" : ""}`}
                >
                  {recentSearches.map((id) => (
                    <button
                      key={id}
                      onClick={() => handleSearch(undefined, id)}
                      className="group flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 font-mono text-[13px] font-semibold text-black/70 transition-colors hover:border-black hover:text-black"
                    >
                      {id}
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromHistory(id);
                        }}
                        className="text-black/30 transition-colors hover:text-[#ff0000]"
                      >
                        <FaTimes size={12} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!searched && (
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[14px] font-medium text-black/60">
                {[
                  { Icon: MapPin, label: "Live rider location" },
                  { Icon: UserRound, label: "Rider details" },
                  { Icon: CreditCard, label: "Pay securely" },
                ].map(({ Icon, label }) => (
                  <span key={label} className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-black/[.05]">
                      <Icon size={15} />
                    </span>
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>

          {!searched && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="relative h-[420px] overflow-hidden rounded-[32px] border border-black/[.06] sm:h-[500px]"
            >
              <LiveMap onArrive={setDemoDelivered} />
              <div className="absolute left-3 right-3 top-3 rounded-[20px] border border-black/[.06] bg-white p-4 sm:left-5 sm:right-auto sm:top-5 sm:w-[290px]">
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white transition-colors duration-500"
                    style={{
                      backgroundColor: demoDelivered ? "#111" : "#ff0000",
                    }}
                  >
                    {demoDelivered ? "Delivered" : "In transit"}
                  </span>
                  <span className="text-[11px] font-medium text-black/40">
                    Example
                  </span>
                </div>
                <p className="mt-2.5 text-[16px] font-bold">
                  {demoDelivered
                    ? "Delivered at Trans Amadi"
                    : "On the way to Trans Amadi"}
                </p>
                <p className="mt-0.5 text-[12px] text-black/50">
                  Chinedu O. · Bajaj Boxer · RSH-482-KP
                </p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results */}
        {searched && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-5xl"
          >
            {loading && !currentRide && !error ? (
              <div className="rounded-[32px] bg-white p-10 text-center">
                <div className="mx-auto h-2 w-40 overflow-hidden rounded-full bg-black/[.06]">
                  <div className="h-full w-1/3 animate-[trkLoad_1.1s_ease-in-out_infinite] rounded-full bg-[#ff0000]" />
                </div>
                <p className="mt-5 text-[15px] font-medium text-black/55">
                  Looking up{" "}
                  <span className="font-mono font-semibold text-black">
                    {trackingId}
                  </span>
                  …
                </p>
                <style>{`@keyframes trkLoad { 0% { transform: translateX(-100%) } 100% { transform: translateX(300%) } }`}</style>
              </div>
            ) : error ? (
              <div className="rounded-[32px] bg-white px-6 py-16 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-black/[.05]">
                  <FaSearch className="text-2xl text-black/40" />
                </div>
                <p className="mt-6 text-[28px] font-black tracking-tight">
                  We couldn&apos;t find that delivery
                  <span className="text-[#ff0000]">.</span>
                </p>
                <p className="mx-auto mt-2 max-w-sm text-[15px] text-black/55">
                  Check the tracking ID and try again.
                </p>
              </div>
            ) : currentRide ? (
              <div className="space-y-4">
                {/* status card */}
                <div className="overflow-hidden rounded-[32px] bg-black text-white">
                  <div className="flex flex-col gap-6 p-7 sm:p-10 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/45">
                        Tracking ID
                      </p>
                      <p className="mt-2 font-mono text-[32px] font-bold tracking-tight sm:text-[40px]">
                        {currentRide.trackingCode || currentRide.trackingId}
                      </p>
                      {currentRide.createdAt && (
                        <p className="mt-1 text-[14px] text-white/50">
                          Booked {formatDate(currentRide.createdAt)}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-[15px] font-bold text-black md:self-auto">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            statusInfo?.label === "Delivered"
                              ? "#22c55e"
                              : statusInfo?.label === "Cancelled"
                                ? "#9ca3af"
                                : "#ff0000",
                        }}
                      />
                      {statusInfo?.label}
                    </span>
                    {payment?.paid && (
                      <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/10 px-4 py-2.5 text-[14px] font-bold md:self-auto">
                        <FaCheck size={12} /> Paid
                      </span>
                    )}
                  </div>

                  {/* stage track */}
                  <ol className="grid grid-cols-4 gap-1.5 px-7 pb-8 sm:px-10 sm:pb-10">
                    {steps.map((step, i) => (
                      <li key={step.label} className="flex flex-col gap-2.5">
                        <span className="h-1.5 overflow-hidden rounded-full bg-white/15">
                          <motion.span
                            className={`block h-full rounded-full ${step.bad ? "bg-white/60" : "bg-[#ff0000]"}`}
                            initial={{ width: 0 }}
                            animate={{ width: step.active ? "100%" : 0 }}
                            transition={{
                              delay: 0.25 + i * 0.18,
                              duration: 0.5,
                            }}
                          />
                        </span>
                        <span
                          className={`text-[10px] font-semibold leading-tight sm:text-[12px] ${step.active ? "text-white" : "text-white/40"}`}
                        >
                          {step.label}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* payment */}
                {payNote && (
                  <div
                    role="status"
                    className={`flex items-center gap-3 rounded-[22px] px-5 py-4 text-[15px] font-semibold ${
                      payNote.ok
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-[#ff0000]/[.07] text-[#b00000]"
                    }`}
                  >
                    {payNote.ok ? <FaCheckCircle /> : <FaCreditCard />}{" "}
                    {payNote.text}
                  </div>
                )}
                {payment?.canPay && (
                  <div className="flex flex-col items-start justify-between gap-5 rounded-[28px] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-black/40">
                        Payment due
                      </p>
                      <p className="mt-2 flex items-baseline gap-1">
                        <span className="text-[22px] font-bold text-[#ff0000]">
                          ₦
                        </span>
                        <span className="text-[44px] font-black leading-none tracking-tight">
                          {Number(payment.amountDue || 0).toLocaleString()}
                        </span>
                      </p>
                      <p className="mt-2 text-[14px] text-black/55">
                        Pay securely by card, bank transfer or USSD with
                        Paystack.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={startPayment}
                      disabled={paying}
                      className="flex w-full items-center justify-between gap-6 rounded-full bg-[#ff0000] py-2 pl-7 pr-2 text-[16px] font-bold text-white transition-colors hover:bg-black disabled:opacity-70 sm:w-auto"
                    >
                      {paying ? "Opening Paystack…" : "Pay now"}
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-black/15">
                        <ArrowRight size={18} />
                      </span>
                    </button>
                  </div>
                )}

                {/* route */}
                <div className="rounded-[28px] bg-white p-6 sm:p-8">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-black/40">
                    Route
                  </p>
                  <div className="mt-5 flex gap-4">
                    <div className="flex flex-col items-center pt-1.5">
                      <span className="h-3.5 w-3.5 rounded-full border-[3px] border-black" />
                      <span className="my-1 w-px flex-1 border-l-2 border-dotted border-black/20" />
                      <FaMapMarkerAlt className="text-[#ff0000]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-semibold text-black/45">
                        Pickup
                      </p>
                      <p className="text-[17px] font-semibold">
                        {currentRide.pickup?.pickupAddress || "—"}
                      </p>
                      <div className="my-4 h-px bg-black/[.06]" />
                      <p className="text-[12px] font-semibold text-black/45">
                        Drop-off
                      </p>
                      <p className="text-[17px] font-semibold">
                        {currentRide.deliveryDropoff?.[0]?.deliveryAddress ||
                          "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* rider + delivery */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[28px] bg-white p-6 sm:p-8">
                    <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/40">
                      <FaBicycle /> Rider
                    </p>
                    {currentRide.rider ? (
                      <div className="mt-4 flex items-center gap-4">
                        {currentRide.rider.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={currentRide.rider.imageUrl}
                            alt=""
                            className="h-14 w-14 rounded-full object-cover"
                          />
                        ) : (
                          <span className="grid h-14 w-14 place-items-center rounded-full bg-black text-[20px] font-bold text-white">
                            {String(currentRide.rider.firstName || "R").charAt(
                              0,
                            )}
                          </span>
                        )}
                        <div>
                          <p className="text-[22px] font-bold capitalize">
                            {currentRide.rider.firstName || "Your rider"}
                          </p>
                          <p className="text-[14px] text-black/55">
                            {[
                              currentRide.typeOfVehicle?.name,
                              currentRide.rider.plateNumber,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Pickars rider"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-[16px] text-black/55">
                        {cancelled
                          ? "No rider was assigned."
                          : "Waiting for a rider to accept."}
                      </p>
                    )}
                  </div>
                  <div className="rounded-[28px] bg-white p-6 sm:p-8">
                    <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-black/40">
                      <FaBoxOpen /> Delivery
                    </p>
                    {currentRide.deliveryDropoff?.map(
                      (drop: any, i: number) => (
                        <div
                          key={i}
                          className="mt-4 border-t border-black/[.06] pt-4 first-of-type:border-0 first-of-type:pt-0"
                        >
                          <p className="text-[16px] font-semibold">
                            {drop.deliveryAddress}
                          </p>
                          {drop.receiverName && (
                            <p className="mt-1 text-[14px] text-black/55">
                              For {drop.receiverName}
                            </p>
                          )}
                        </div>
                      ),
                    )}
                  </div>
                </div>

                {/* Delivery Progress */}
                <div className="rounded-[28px] bg-white p-6 sm:p-8">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-black/40">
                    Timeline
                  </p>
                  <ol className="mt-5">
                    {steps.map((step, i) => (
                      <li
                        key={step.label}
                        className="relative flex gap-4 pb-6 last:pb-0"
                      >
                        {i < steps.length - 1 && (
                          <span
                            className={`absolute left-5 top-10 h-[calc(100%-40px)] w-0.5 ${steps[i + 1].active ? "bg-black" : "bg-black/10"}`}
                          />
                        )}
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                            step.bad
                              ? "bg-[#ff0000] text-white"
                              : step.active
                                ? "bg-black text-white"
                                : "bg-black/[.05] text-black/35"
                          }`}
                        >
                          {step.active && !step.bad ? (
                            <FaCheck size={14} />
                          ) : (
                            <step.icon size={15} />
                          )}
                        </span>
                        <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4 pt-2">
                          <div>
                            <p
                              className={`text-[16px] font-bold ${step.active ? "" : "text-black/40"}`}
                            >
                              {step.label}
                            </p>
                            {step.active && (
                              <p className="text-[14px] text-black/55">
                                {step.text}
                              </p>
                            )}
                          </div>
                          {step.active && when(step.time) && (
                            <p className="text-[13px] text-black/45">
                              {when(step.time)}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            ) : null}
          </motion.div>
        )}
      </div>
    </main>
  );
};

export default TrackingPage;
