/**
 * Sends an email for the Pickars server, whose host blocks normal email.
 * The server signs each request with ZOHO_PASS, which both sides hold and neither sends.
 */
import { createHmac, timingSafeEqual } from "crypto";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_AGE_MS = 5 * 60 * 1000;
const FROM = "support@pickars.com";
const no = (status: number, message: string) => Response.json({ success: false, message }, { status });

export async function POST(req: Request) {
  const { ZOHO_USER, ZOHO_PASS } = process.env;
  if (!ZOHO_USER || !ZOHO_PASS) return no(503, "ZOHO_USER and ZOHO_PASS are not set on the website.");

  const time = req.headers.get("x-time") || "";
  const body = await req.text();
  const expected = createHmac("sha256", ZOHO_PASS).update(`${time}.${body}`).digest();
  const given = Buffer.from(req.headers.get("x-signature") || "", "hex");
  const signed = given.length === expected.length && timingSafeEqual(given, expected);
  if (!signed || !(Math.abs(Date.now() - Number(time)) < MAX_AGE_MS)) return no(401, "Not signed with the same ZOHO_PASS, or too old.");

  const { to, subject, text, html } = JSON.parse(body);
  try {
    await nodemailer
      .createTransport({ host: "smtp.zoho.com", port: 465, secure: true, auth: { user: ZOHO_USER, pass: ZOHO_PASS }, connectionTimeout: 10_000 })
      .sendMail({
        from: `"Team Pickars" <${FROM}>`,
        replyTo: FROM,
        to,
        subject,
        text,
        html,
        headers: { "X-Auto-Response-Suppress": "All", "Auto-Submitted": "auto-generated" },
      });
    return Response.json({ success: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown";
    console.error("[email]", message);
    return no(502, `Zoho: ${message}`);
  }
}
