/**
 * Draws the social-share (Open Graph) images in public/opengraphs.
 *
 *   node scripts/generate-og-images.mjs [outDir]
 *
 * outDir defaults to public/opengraphs. File names match OG_IMAGES in
 * utils/seo/config.ts. This does NOT touch public/ride-status: the server
 * attaches those to WhatsApp ride-status messages by URL.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.resolve(process.argv[2] || path.join(root, "public/opengraphs"));

const RED = "#ff0000";
const W = 1200;
const H = 630;

/* tiny element helper: h("div", style, ...children) */
const h = (type, style = {}, ...children) => ({
  type,
  props: { style: { display: "flex", ...style }, children: children.flat().filter((c) => c !== null && c !== false) },
});
const img = (src, style) => ({ type: "img", props: { src, style } });
const svg = (viewBox, size, paths) => ({
  type: "svg",
  props: {
    width: size,
    height: size,
    viewBox,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    children: paths.map((d) => ({ type: "path", props: { d } })),
  },
});

/* lucide icon paths (24 x 24) */
const ICON = {
  pin: ["M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z", "M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"],
  phone: ["M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"],
  check: ["M20 6 9 17l-5-5"],
  badge: ["M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z", "m9 12 2 2 4-4"],
  wallet: ["M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1", "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"],
  lock: ["M7 11V7a5 5 0 0 1 10 0v4", "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"],
  plus: ["M5 12h14", "M12 5v14"],
  minus: ["M5 12h14"],
  arrow: ["M5 12h14", "m12 5 7 7-7 7"],
  up: ["m22 7-8.5 8.5-5-5L2 17", "M16 7h6v6"],
};
const icon = (name, size = 24, color = "#000") => h("div", { color, width: size, height: size }, svg("0 0 24 24", size, ICON[name]));

/* ---------------- shared bits ---------------- */

/* Lufga has no naira sign, so draw it: an N with two bars through it */
const naira = (amount, size) =>
  h(
    "div",
    { alignItems: "center", fontSize: size, fontWeight: 900 },
    h(
      "div",
      { position: "relative" },
      "N",
      h("div", { position: "absolute", left: -size * 0.06, right: -size * 0.06, top: "42%", height: Math.max(2, size * 0.07), backgroundColor: "currentColor" }),
      h("div", { position: "absolute", left: -size * 0.06, right: -size * 0.06, top: "58%", height: Math.max(2, size * 0.07), backgroundColor: "currentColor" })
    ),
    amount
  );

const card = (style, ...children) => h("div", { backgroundColor: "#fff", borderRadius: 26, padding: 24, flexDirection: "column", color: "#000", ...style }, ...children);
const pill = (text, bg, color, style = {}) =>
  h("div", { backgroundColor: bg, color, borderRadius: 999, padding: "8px 16px", fontSize: 16, fontWeight: 700, ...style }, text);
const mono = { fontFamily: "Lufga", letterSpacing: 1 };
const avatar = (size = 56) =>
  h("div", { width: size, height: size, borderRadius: 999, backgroundColor: "#ffd75e", alignItems: "center", justifyContent: "center", fontSize: size * 0.4, fontWeight: 700, color: "#000" }, "C");
const stageBar = (done) =>
  h("div", { gap: 6, marginTop: 16 }, ...[0, 1, 2, 3].map((i) => h("div", { flex: 1, height: 8, borderRadius: 9, backgroundColor: i < done ? RED : "#e6e6e6" })));

/* ---------------- art for each page (fits 420 x 486) ---------------- */

const ART = {
  default: () =>
    h(
      "div",
      { flexDirection: "column", gap: 16, width: "100%" },
      card(
        {},
        h("div", { justifyContent: "space-between", alignItems: "center" }, pill("IN TRANSIT", RED, "#fff", { fontSize: 14, letterSpacing: 2 }), h("div", { fontSize: 16, color: "#888", ...mono }, "PK-4C21B8")),
        h("div", { fontSize: 26, fontWeight: 700, marginTop: 16 }, "On the way to Trans Amadi"),
        stageBar(3)
      ),
      card(
        { flexDirection: "row", alignItems: "center", gap: 16, padding: 20 },
        avatar(),
        h("div", { flexDirection: "column", flex: 1 }, h("div", { fontSize: 22, fontWeight: 700 }, "Chinedu O."), h("div", { fontSize: 16, color: "#777" }, "Bajaj Boxer · RSH-482-KP")),
        h("div", { width: 52, height: 52, borderRadius: 999, backgroundColor: RED, alignItems: "center", justifyContent: "center" }, icon("phone", 22, "#fff"))
      ),
      card(
        { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 20 },
        h("div", { alignItems: "center", gap: 12, fontSize: 18, color: "#555" }, icon("wallet", 22, "#555"), "Upfront price"),
        naira("5,000", 32)
      )
    ),

  about: () => {
    const areas = ["GRA Phase 2", "Trans Amadi", "Woji", "Rumuola", "Rumuokoro", "Mile 1", "Diobu", "Rumuomasi", "Elelenwo"];
    return h(
      "div",
      { flexDirection: "column", width: "100%" },
      h("div", { fontSize: 18, color: "rgba(255,255,255,.5)", fontWeight: 500, marginBottom: 20 }, "Delivering across"),
      h(
        "div",
        { flexWrap: "wrap", gap: 10 },
        ...areas.map((a, i) =>
          h(
            "div",
            {
              borderRadius: 999,
              padding: "11px 18px",
              fontSize: 19,
              fontWeight: 700,
              backgroundColor: i === 1 ? RED : i % 3 === 0 ? "#fff" : "transparent",
              color: i === 1 ? "#fff" : i % 3 === 0 ? "#000" : "#fff",
              border: i % 3 === 0 || i === 1 ? "2px solid transparent" : "2px solid rgba(255,255,255,.25)",
            },
            a
          )
        )
      ),
      h("div", { marginTop: 28, alignItems: "center", gap: 10, fontSize: 18, color: "rgba(255,255,255,.6)" }, icon("pin", 22, RED), "Port Harcourt, Rivers")
    );
  },

  admin: () =>
    h(
      "div",
      { flexDirection: "column", gap: 14, width: "100%" },
      h(
        "div",
        { gap: 14 },
        ...["Deliveries", "Riders", "Payments"].map((t, i) =>
          card({ flex: 1, padding: 20, backgroundColor: i === 0 ? RED : "#fff", color: i === 0 ? "#fff" : "#000" }, h("div", { fontSize: 15, opacity: 0.7, fontWeight: 500 }, t), h("div", { marginTop: 14, height: 12, width: "70%", borderRadius: 9, backgroundColor: i === 0 ? "rgba(255,255,255,.6)" : "#e6e6e6" }))
        )
      ),
      card(
        { padding: 24 },
        h("div", { fontSize: 16, fontWeight: 700 }, "This week"),
        h(
          "div",
          { alignItems: "flex-end", gap: 12, height: 170, marginTop: 18 },
          ...[0.45, 0.6, 0.4, 0.75, 0.65, 0.9, 0.55].map((v, i) => h("div", { flex: 1, height: `${v * 100}%`, borderRadius: 10, backgroundColor: i === 5 ? RED : "#ececec" }))
        )
      ),
      card(
        { flexDirection: "row", alignItems: "center", gap: 14, padding: 18 },
        avatar(44),
        h("div", { flexDirection: "column", flex: 1 }, h("div", { fontSize: 18, fontWeight: 700 }, "Chinedu O."), h("div", { fontSize: 14, color: "#777" }, "Online · RSH-482-KP")),
        pill("Assigned", "#000", "#fff", { fontSize: 14 })
      )
    ),

  investors: () =>
    h(
      "div",
      { flexDirection: "column", width: "100%" },
      card(
        { padding: 28 },
        h("div", { justifyContent: "space-between", alignItems: "center" }, h("div", { fontSize: 18, fontWeight: 700 }, "Investor portal"), h("div", { width: 44, height: 44, borderRadius: 999, backgroundColor: RED, alignItems: "center", justifyContent: "center" }, icon("up", 22, "#fff"))),
        h(
          "div",
          { alignItems: "flex-end", gap: 14, height: 250, marginTop: 28 },
          ...[0.25, 0.35, 0.42, 0.55, 0.68, 0.85, 1].map((v, i, a) => h("div", { flex: 1, height: `${v * 100}%`, borderRadius: 12, backgroundColor: i === a.length - 1 ? RED : i > 3 ? "#111" : "#e6e6e6" }))
        ),
        h("div", { marginTop: 22, gap: 10 }, pill("Updates", "#f1f1f1", "#000", { fontSize: 15 }), pill("Reports", "#f1f1f1", "#000", { fontSize: 15 }), pill("Documents", "#f1f1f1", "#000", { fontSize: 15 }))
      )
    ),

  features: () => {
    const f = [
      ["pin", "Live tracking", "Follow every turn"],
      ["phone", "In-app calls", "Over data, no airtime"],
      ["badge", "Verified riders", "Name, bike and plate"],
      ["wallet", "Upfront prices", "Know before you book"],
    ];
    return h(
      "div",
      { flexWrap: "wrap", gap: 14, width: 410 },
      ...f.map(([ic, t, s], i) =>
        card(
          { width: 198, height: 200, padding: 22, justifyContent: "space-between", backgroundColor: i === 0 ? RED : "#fff", color: i === 0 ? "#fff" : "#000" },
          h("div", { width: 56, height: 56, borderRadius: 18, backgroundColor: i === 0 ? "rgba(255,255,255,.18)" : "#f1f1f1", alignItems: "center", justifyContent: "center" }, icon(ic, 26, i === 0 ? "#fff" : "#000")),
          h("div", { flexDirection: "column" }, h("div", { fontSize: 24, fontWeight: 700, lineHeight: 1.1 }, t), h("div", { fontSize: 15, marginTop: 8, opacity: 0.6 }, s))
        )
      )
    );
  },

  faq: () => {
    const q = ["How do I book a rider?", "How much does it cost?", "Can I track my package?", "How do I pay?"];
    return h(
      "div",
      { flexDirection: "column", gap: 12, width: "100%" },
      card(
        { backgroundColor: RED, color: "#fff", padding: 26 },
        h("div", { justifyContent: "space-between", alignItems: "center" }, h("div", { fontSize: 22, fontWeight: 700 }, q[0]), icon("minus", 24, "#fff")),
        h("div", { fontSize: 17, marginTop: 12, lineHeight: 1.45, opacity: 0.9 }, "Open the Pickars app, add pickup and drop-off, and confirm. A nearby rider accepts in seconds.")
      ),
      ...q.slice(1).map((t) => card({ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: "22px 26px" }, h("div", { fontSize: 20, fontWeight: 700 }, t), icon("plus", 22, "#000")))
    );
  },

  privacy: () =>
    h(
      "div",
      { flexDirection: "column", alignItems: "center", width: "100%" },
      h(
        "div",
        { width: 200, height: 200, borderRadius: 999, border: "2px solid rgba(255,255,255,.12)", alignItems: "center", justifyContent: "center" },
        h("div", { width: 140, height: 140, borderRadius: 999, backgroundColor: RED, alignItems: "center", justifyContent: "center" }, icon("lock", 60, "#fff"))
      ),
      h(
        "div",
        { flexDirection: "column", gap: 12, marginTop: 30, width: "100%" },
        ...["What we collect and why", "How your data is used", "Delete your account anytime"].map((t) =>
          card({ flexDirection: "row", alignItems: "center", gap: 14, padding: "18px 22px" }, h("div", { width: 32, height: 32, borderRadius: 999, backgroundColor: "#000", alignItems: "center", justifyContent: "center" }, icon("check", 18, "#fff")), h("div", { fontSize: 19, fontWeight: 700 }, t))
        )
      )
    ),

  terms: () =>
    h(
      "div",
      { width: "100%", position: "relative" },
      card(
        { padding: 34, width: "100%" },
        h("div", { fontSize: 15, fontWeight: 700, color: RED, letterSpacing: 3 }, "PICKARS"),
        h("div", { fontSize: 30, fontWeight: 900, marginTop: 8 }, "Terms of use"),
        ...[1, 0.92, 0.97, 0.7, 0, 1, 0.86, 0.94, 0.6].map((w) => (w === 0 ? h("div", { height: 18 }) : h("div", { height: 12, width: `${w * 100}%`, borderRadius: 9, backgroundColor: "#ececec", marginTop: 14 }))),
        h("div", { marginTop: 30, alignItems: "center", gap: 12 }, h("div", { width: 30, height: 30, borderRadius: 8, backgroundColor: "#000", alignItems: "center", justifyContent: "center" }, icon("check", 18, "#fff")), h("div", { fontSize: 17, fontWeight: 700 }, "I agree to the terms"))
      ),
      h("div", { position: "absolute", right: -18, top: -18, width: 96, height: 96, borderRadius: 999, backgroundColor: RED, alignItems: "center", justifyContent: "center", border: "8px solid #000" }, icon("check", 40, "#fff"))
    ),

  track: () =>
    h(
      "div",
      { flexDirection: "column", gap: 14, width: "100%" },
      card(
        { padding: 26 },
        h("div", { fontSize: 15, color: "#888", fontWeight: 500 }, "Tracking code"),
        h(
          "div",
          { marginTop: 12, alignItems: "center", justifyContent: "space-between", backgroundColor: "#f3f3f3", borderRadius: 18, padding: "14px 14px 14px 22px" },
          h("div", { fontSize: 30, fontWeight: 900, letterSpacing: 2 }, "PK-4C21B8"),
          h("div", { width: 54, height: 54, borderRadius: 14, backgroundColor: RED, alignItems: "center", justifyContent: "center" }, icon("arrow", 24, "#fff"))
        )
      ),
      card(
        { padding: 26 },
        ...[
          ["Rider assigned", "Chinedu O. · RSH-482-KP", 1],
          ["Picked up", "12 Aba Road, GRA Phase 2", 1],
          ["In transit", "On the way to Trans Amadi", 2],
          ["Delivered", "Hand over with your PIN", 0],
        ].map(([t, s, st], i, a) =>
          h(
            "div",
            { gap: 16 },
            h(
              "div",
              { flexDirection: "column", alignItems: "center" },
              h("div", { width: 28, height: 28, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: st === 1 ? "#000" : st === 2 ? RED : "#fff", border: st === 0 ? "3px solid #ddd" : "3px solid transparent" }, st === 1 ? icon("check", 15, "#fff") : st === 2 ? h("div", { width: 9, height: 9, borderRadius: 9, backgroundColor: "#fff" }) : null),
              i < a.length - 1 ? h("div", { width: 3, height: 26, backgroundColor: st === 1 ? "#000" : "#e6e6e6" }) : null
            ),
            h("div", { flexDirection: "column", paddingTop: 2 }, h("div", { fontSize: 19, fontWeight: 700, color: st === 0 ? "#aaa" : "#000" }, t), h("div", { fontSize: 14, color: "#888" }, s))
          )
        )
      )
    ),
};

/* ---------------- pages ---------------- */

// headline parts: [text, dim?]; the red full stop is added at the end
const PAGES = [
  { file: "box.png", art: "default", label: "Pickars", head: [["Just "], ["send", true], [" it"]], sub: "Doorstep deliveries in Port Harcourt with verified riders, upfront prices and live tracking." },
  { file: "about-us.png", art: "about", label: "About us", head: [["Built for "], ["Port Harcourt", true]], sub: "Pickars connects senders, stores and trained riders for fast, reliable doorstep deliveries." },
  { file: "admin.png", art: "admin", label: "Admin", head: [["Pickars "], ["Admin", true]], sub: "Riders, deliveries and payments, managed in one place." },
  { file: "investor-auth.png", art: "investors", label: "Investors", head: [["Invest in "], ["Pickars", true]], sub: "Sign in to the investor portal for updates, reports and documents." },
  { file: "app-features.png", art: "features", label: "App features", head: [["One app, "], ["every", true], [" delivery"]], sub: "Book, track, call your rider and pay, all in the Pickars app." },
  { file: "faq.png", art: "faq", label: "FAQs", head: [["Questions, "], ["answered", true]], sub: "Quick answers about sending, receiving and getting around with Pickars." },
  { file: "privacy.png", art: "privacy", label: "Privacy policy", head: [["Your privacy "], ["matters", true]], sub: "How Pickars collects, uses and protects your information." },
  { file: "terms.png", art: "terms", label: "Terms", head: [["Terms of "], ["use", true]], sub: "The rules for using Pickars as a sender, receiver or rider." },
  { file: "track.png", art: "track", label: "Track", head: [["Track your "], ["package", true]], sub: "Enter your tracking code and follow your rider live, from pickup to your door." },
];

function page({ art, label, head, sub }, logo) {
  return h(
    "div",
    { width: W, height: H, backgroundColor: "#000", color: "#fff", fontFamily: "Lufga", padding: 64, position: "relative" },
    // left column
    h(
      "div",
      { flexDirection: "column", width: 600, height: "100%", justifyContent: "space-between" },
      h(
        "div",
        { flexDirection: "column" },
        h("div", { alignItems: "center", gap: 14, fontSize: 17, fontWeight: 600, letterSpacing: 4, color: "rgba(255,255,255,.5)" }, h("div", { width: 40, height: 2, backgroundColor: "rgba(255,255,255,.35)" }), label.toUpperCase()),
        h(
          "div",
          { flexWrap: "wrap", marginTop: 26, fontSize: 82, fontWeight: 900, lineHeight: 0.98, letterSpacing: -3 },
          ...(() => {
            const words = head.flatMap(([t, dim]) => t.split(/(\s+)/).filter(Boolean).map((w) => ({ w, dim })));
            const last = words.map((x) => x.w.trim() !== "").lastIndexOf(true);
            return words.map(({ w, dim }, i) =>
              w.trim()
                ? h("span", { color: dim ? "rgba(255,255,255,.35)" : "#fff" }, w, i === last ? h("span", { color: RED }, ".") : null)
                : h("span", { width: 20 }, " ")
            );
          })()
        ),
        h("div", { marginTop: 24, fontSize: 25, lineHeight: 1.45, color: "rgba(255,255,255,.6)", maxWidth: 540 }, sub)
      ),
      h("div", { alignItems: "center", gap: 14 }, img(logo, { width: 52, height: 52, borderRadius: 14 }), h("div", { fontSize: 26, fontWeight: 700 }, "pickars.com"))
    ),
    // right art panel
    h(
      "div",
      { position: "absolute", right: 64, top: 64, width: 468, height: H - 128, borderRadius: 36, backgroundColor: "#141414", border: "2px solid rgba(255,255,255,.08)", padding: 24, alignItems: "center", justifyContent: "center" },
      ART[art]()
    )
  );
}

const font = (f) => readFile(path.join(root, "public/fonts", f));
const fonts = [
  { name: "Lufga", data: await font("LufgaRegular.ttf"), weight: 400, style: "normal" },
  { name: "Lufga", data: await font("LufgaMedium.ttf"), weight: 500, style: "normal" },
  { name: "Lufga", data: await font("LufgaSemiBold.ttf"), weight: 600, style: "normal" },
  { name: "Lufga", data: await font("LufgaBold.ttf"), weight: 700, style: "normal" },
  { name: "Lufga", data: await font("LufgaBlack.ttf"), weight: 900, style: "normal" },
];
const logo = `data:image/svg+xml;base64,${(await readFile(path.join(root, "public/logo.svg"))).toString("base64")}`;

await mkdir(outDir, { recursive: true });
for (const p of PAGES) {
  const res = new ImageResponse(page(p, logo), { width: W, height: H, fonts });
  await writeFile(path.join(outDir, p.file), Buffer.from(await res.arrayBuffer()));
  console.log("wrote", path.join(outDir, p.file));
}
