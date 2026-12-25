import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ANDROID_URL, IOS_URL } from "@/utils/constants";

/** pickars.com/invite/<code>: opens the app with a friend's invite code, or helps them install it first. */
export const metadata: Metadata = {
  title: "You're invited to Pickars",
  description: "A friend invited you to send packages with Pickars.",
  robots: { index: false, follow: false },
};

export default async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toUpperCase();
  if (!/^[A-Z0-9]{6,12}$/.test(code)) notFound();
  const store = "rounded-full border border-black/15 px-6 py-3.5 text-center text-base text-black";

  return (
    <section className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-32">
      <h1 className="text-4xl font-medium leading-tight text-black">A friend invited you to Pickars</h1>
      <p className="mt-4 text-lg text-black/65">Get the app, then come back to this page and open it from here, so your friend is thanked.</p>
      <div className="mt-8 flex flex-col gap-3">
        <a href={`pickars://invite/${code}`} className="rounded-full bg-[#ff0000] px-6 py-3.5 text-center text-base text-white">
          I have the app, open it
        </a>
        <a href={IOS_URL} className={store}>
          Download for iPhone
        </a>
        <a href={ANDROID_URL} className={store}>
          Download for Android
        </a>
      </div>
    </section>
  );
}
