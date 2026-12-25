import type { Metadata } from "next";
import Link from "next/link";
import { API_ORIGIN } from "@/utils/constants";

/**
 * pickars.com/receipt/<token>: opened by the scan code on a receipt from the app.
 * Everything shown comes from the Pickars server at that moment, so an edited
 * picture of a receipt won't match this page.
 */
export const metadata: Metadata = {
  title: "Check a receipt",
  description: "Check that a Pickars receipt is real.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer", // keep the token out of Referer headers
};

type Receipt = {
  code: string | null;
  paid: boolean;
  amount: number;
  discount: number;
  date: string | null;
  status: "delivered" | "in_progress" | "cancelled";
  customer: string | null;
  from: string[];
  to: string[];
};

/** null = not one of ours; "down" = we couldn't check. */
async function check(token: string): Promise<Receipt | null | "down"> {
  try {
    const res = await fetch(`${API_ORIGIN}/api/v1/receipts/${encodeURIComponent(token)}`, { cache: "no-store" });
    const body = await res.json();
    if (res.ok) return body.receipt;
    // Only the server's own "not found" means fake; anything else is our problem, not the receipt's.
    return body.code === "NOT_FOUND" ? null : "down";
  } catch {
    return "down";
  }
}

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const STATUS = { delivered: "Delivered", in_progress: "Not delivered yet", cancelled: "Cancelled" };

function Message({ title, text }: { title: string; text: string }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-4xl font-medium leading-tight text-black">{title}</h1>
      <p className="mt-4 text-lg text-black/65">{text}</p>
      <Link href="/app/support" className="mt-8 self-start rounded-full bg-black px-6 py-3.5 text-base text-white">
        Contact Pickars
      </Link>
    </main>
  );
}

export default async function ReceiptPage({ params }: { params: Promise<{ token: string }> }) {
  const r = await check((await params).token);
  if (r === "down") return <Message title="We can't check this right now" text="This says nothing about the receipt. Please scan it again in a few minutes." />;
  if (!r) return <Message title="This is not a Pickars receipt" text="We have no receipt with this code. Don't accept it as proof of payment." />;

  const rows = [
    ["Tracking code", r.code],
    ["Customer", r.customer],
    ["From", r.from.join(" and ")],
    ["To", r.to.join(" and ")],
    ["Delivery", STATUS[r.status]],
    ["Discount", r.discount > 0 ? naira(r.discount) : null],
  ].filter((row): row is [string, string] => !!row[1]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16 text-black">
      <h1 className="text-3xl font-medium leading-tight">{r.paid ? "This receipt is real" : "This delivery is not paid for yet"}</h1>
      <p className="mt-3 text-base text-black/65">Check that the amount and code below match the receipt you were shown.</p>
      <div className="mt-8 rounded-3xl bg-black p-6 text-white">
        <p className="text-sm text-white/70">{r.paid ? "Paid" : "To pay"}</p>
        <p className="mt-1 font-mono text-5xl">{naira(r.amount)}</p>
        {r.date && (
          <p className="mt-3 text-sm text-white/70">
            {new Date(r.date).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}
          </p>
        )}
      </div>
      <dl className="mt-6">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-b border-black/10 py-3.5">
            <dt className="text-black/60">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
