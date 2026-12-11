/**
 * pickars.com/app/support — the support URL given to Apple and Google.
 * Two ways to reach us: email and WhatsApp.
 */
import Link from "next/link";
import { Mail, MessageCircle, ShieldCheck, ArrowUpRight } from "lucide-react";

const EMAIL = "support@pickars.com";
const WHATSAPP = "https://wa.me/2349164860591?text=" + encodeURIComponent("Hi Pickars, I need help with ");

const TOPICS = [
  { q: "A delivery or rider", a: "Include your tracking code (e.g. PK-7Q2M9X) so we can find it fast." },
  { q: "Payments and refunds", a: "Tell us the amount, date and how you paid. Never send card details or PINs." },
  { q: "Your account", a: "Sign-in codes, changing your phone or email, or deleting your account." },
  { q: "Riding with Pickars", a: "Questions about signing up, verification or your rider account." },
];

export default function SupportPage() {
  return (
    <main className="min-h-[100dvh] bg-[#F4F4F6] px-4 pb-20 pt-28 text-[#121212] antialiased sm:px-6">
      <div className="mx-auto max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FF0000]">Support</p>
        <h1 className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">How can we help?</h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
          Questions about a delivery, a payment or your account? Reach the Pickars team by email or WhatsApp.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <a
            href={`mailto:${EMAIL}`}
            className="group rounded-[22px] border border-black/[0.06] bg-white p-6 transition hover:border-black/20"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#121212]">
              <Mail className="h-5 w-5 text-white" />
            </span>
            <div className="mt-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Email us</h2>
              <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:text-[#121212]" />
            </div>
            <p className="mt-1 text-sm text-slate-500">Best for detailed questions and receipts.</p>
            <p className="mt-4 font-medium text-[#121212]">{EMAIL}</p>
          </a>

          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-[22px] border border-black/[0.06] bg-white p-6 transition hover:border-black/20"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#25D366]">
              <MessageCircle className="h-5 w-5 text-white" />
            </span>
            <div className="mt-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Message us on WhatsApp</h2>
              <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:text-[#121212]" />
            </div>
            <p className="mt-1 text-sm text-slate-500">Quickest for a delivery that&apos;s happening now.</p>
            <p className="mt-4 font-medium text-[#121212]">+234 916 486 0591</p>
          </a>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> We will never ask for your card PIN or sign-in code
          </span>
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight">What to include</h2>
          <div className="mt-5 divide-y divide-black/[0.06] rounded-[22px] border border-black/[0.06] bg-white">
            {TOPICS.map((t) => (
              <div key={t.q} className="p-5 sm:p-6">
                <h3 className="font-medium">{t.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">{t.a}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 text-sm text-slate-500">
          Looking for answers right away? See the{" "}
          <Link href="/app/faqs" className="font-medium text-[#121212] underline underline-offset-4">
            FAQs
          </Link>{" "}
          or{" "}
          <Link href="/app/help-center" className="font-medium text-[#121212] underline underline-offset-4">
            Help Center
          </Link>
          . To delete your account, use{" "}
          <Link href="/app/delete-account" className="font-medium text-[#121212] underline underline-offset-4">
            this form
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
