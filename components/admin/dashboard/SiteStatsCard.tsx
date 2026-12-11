"use client";

/**
 * Admin → Overview: pickars.com visitors (from the site's own anonymous
 * counts, sent only for visitors who accepted analytics cookies).
 */
import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import axiosInstance from "@/api/axiosInstance";

type Summary = {
  totals: { today: { visitors: number; views: number }; last7: { visitors: number; views: number }; period: { visitors: number; views: number }; trackingOpens: number };
  series: { day: string; visitors: number; views: number }[];
  topPages: { path: string; views: number }[];
  referrers: { site: string; visits: number }[];
  note: string;
};

const apiRoot = () => String(axiosInstance.defaults.baseURL || "").replace(/\/api\/v1\/admin\/?$/, "");
const n = (x: number) => new Intl.NumberFormat("en-NG").format(x || 0);
const PAGE_NAMES: Record<string, string> = { "/": "Home", "/track/*": "Tracking links", "/pay/*": "Pay links", "/app/support": "Support" };

export default function SiteStatsCard() {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get(`${apiRoot()}/api/v1/site-stats/summary?days=30`, { headers: { Authorization: `Bearer ${Cookies.get("adminToken") || ""}` } })
      .then((r) => setData(r.data))
      .catch((e) => setError(e?.response?.status === 404 ? "Visit counts aren't on the server yet (deploy pending)." : "Couldn't load website visits."));
  }, []);

  const tiles = data
    ? [
        { label: "Visitors today", val: data.totals.today.visitors },
        { label: "Visitors · 7 days", val: data.totals.last7.visitors },
        { label: "Visitors · 30 days", val: data.totals.period.visitors },
        { label: "Page views · 30 days", val: data.totals.period.views },
      ]
    : [];

  return (
    <section className="mt-10 rounded-[32px] border border-gray-100 bg-white p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black tracking-tighter text-[#0A0A0A]">Website visitors</h2>
          <p className="text-sm font-bold text-gray-400">pickars.com · last 30 days</p>
        </div>
        {data && <p className="text-xs font-semibold text-gray-400">{data.note}</p>}
      </div>

      {error && <p className="mt-6 text-sm font-semibold text-red-600">{error}</p>}
      {!data && !error && <p className="mt-6 text-sm text-gray-400">Loading…</p>}

      {data && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {tiles.map((t) => (
              <div key={t.label} className="rounded-3xl bg-gray-50 p-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t.label}</p>
                <p className="mt-1 text-3xl font-black tracking-tighter text-[#0A0A0A]">{n(t.val)}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.series} margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="visitorsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF0000" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#FF0000" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tickFormatter={(d: string) => d.slice(8)} tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} interval={4} />
                <Tooltip formatter={(v) => n(Number(v))} labelFormatter={(d) => String(d)} />
                <Area type="monotone" dataKey="visitors" name="Visitors" stroke="#FF0000" strokeWidth={2} fill="url(#visitorsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <List title="Top pages" rows={data.topPages.map((p) => [PAGE_NAMES[p.path] || p.path, p.views])} />
            <List title="Where visitors came from" rows={data.referrers.map((r) => [r.site, r.visits])} empty="Mostly direct visits so far." />
          </div>
          <p className="mt-4 text-xs font-semibold text-gray-400">Tracking links opened (30 days): {n(data.totals.trackingOpens)}</p>
        </>
      )}
    </section>
  );
}

function List({ title, rows, empty = "No visits yet." }: { title: string; rows: [string, number][]; empty?: string }) {
  return (
    <div>
      <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-gray-400">{title}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-400">{empty}</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {rows.map(([k, v]) => (
            <li key={k} className="flex items-center justify-between py-2 text-sm">
              <span className="truncate font-semibold text-[#0A0A0A]">{k}</span>
              <span className="font-bold text-gray-500">{n(v)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
