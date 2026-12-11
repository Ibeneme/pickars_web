import type { Metadata } from "next";
import JsonLd from "@/components/seo/json-ld";
import SupportPage from "@/components/landing-page/support/support";
import { createPageMetadata } from "@/utils/seo/metadata";
import { pageSchema } from "@/utils/seo/schema";

const PATH = "/app/support";
const DESCRIPTION =
  "Get help with Pickars deliveries, payments, riders and your account. Email support@pickars.com or message us on WhatsApp.";

export const metadata: Metadata = createPageMetadata({
  title: "Support",
  description: DESCRIPTION,
  path: PATH,
  imageAlt: "Pickars customer support",
});

const schema = pageSchema({
  path: PATH,
  name: "Pickars Support",
  description: DESCRIPTION,
  breadcrumbs: [{ name: "Support", path: PATH }],
});

export default function SupportRoute() {
  return (
    <>
      <JsonLd data={schema} />
      <SupportPage />
    </>
  );
}
