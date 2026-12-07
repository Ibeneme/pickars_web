import type { Metadata } from "next";
import PayLinkClient from "@/components/pay/PayLinkClient";

/**
 * pickars.com/pay/<token> — pay-by-link for orders booked on WhatsApp.
 * The token in the URL is the only credential (unguessable, expires, one
 * order). Amount and status always come from the Pickars server; payment is
 * taken by Paystack and verified server-side.
 */
export const metadata: Metadata = {
  title: "Pay for your delivery",
  description: "Secure payment for your Pickars delivery.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer", // keep the token out of Referer headers
};

export default function PayPage() {
  return <PayLinkClient />;
}
