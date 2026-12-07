import type { Metadata } from "next";
import TrackClient from "@/components/track/TrackClient";

/**
 * pickars.com/track/<token> — public live tracking shared from the Pickars app.
 * Read-only. The token is the only credential (unguessable, one delivery).
 * Shows status, the rider's live position (while on the job), pickup /
 * drop-off areas, rider first name + plate and parcel photos — never phone
 * numbers, emails, payment details or the Delivery PIN.
 */
export const metadata: Metadata = {
  title: "Track your delivery",
  description: "Live tracking for a Pickars delivery.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer", // keep the token out of Referer headers
};

export default function TrackPage() {
  return <TrackClient />;
}
