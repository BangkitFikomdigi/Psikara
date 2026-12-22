"use client";

import { useMemo } from "react";
import { BarChart3, Sparkles } from "lucide-react";

export type InsightEntry = { id: string; mood_score: number; created_at: string };

export type InsightCategory = {
  label: string;
  emoji: string;
  min: number;
  max: number;
  color: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const SHORT_DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function MoodInsights({
  entries,
  categories,
  loading,
}: {
  entries: InsightEntry[];
  categories: InsightCategory[];
  loading?: boolean;
}) {
  const data = useMemo(() => {
    const catOf = (s: number) => categories.find((c) => s >= c.min && s <= c.max) ?? categories[2];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const items = entries.map((e) => ({ score: e.mood_score ?? 5, date: new Date(e.created_at) }));
    const total = items.length;

    const overallAvg = avg(items.map((e) => e.score));

    // Tren: 7 hari terakhir vs 7 hari sebelumnya
    const last7 = items.filter((e) => e.date.getTime() >= todayStart - 6 * DAY_MS);
    const prev7 = items.filter(
      (e) => e.date.getTime() >= todayStart - 13 * DAY_MS && e.date.getTime() < todayStart - 6 * DAY_MS
    );
    const a7 = avg(last7.map((e) => e.score));
    const p7 = avg(prev7.map((e) => e.score));
    const delta = a7 !== null && p7 !== null ? a7 - p7 : null;

    // Streak hari berturut-turut
    const days = new Set(items.map((e) => dayKey(e.date)));
    let streak = 0;
    let cursor = new Date(todayStart);
    if (!days.has(dayKey(cursor))) cursor = new Date(todayStart - DAY_MS);
    while (days.has(dayKey(cursor))) {
      streak++;
      cursor = new Date(cursor.getTime() - DAY_MS);
    }

    // Perasaan yang paling sering muncul
    const dist = categories.map((c) => ({ ...c, count: items.filter((e) => catOf(e.score).label === c.label).length }));
    const dominant = dist.reduce((a, b) => (b.count > a.count ? b : a), dist[0]);

    // Grafik 7 hari
    const week = Array.from({ length: 7 }, (_, i) => {
      const start = todayStart - (6 - i) * DAY_MS;
      const a = avg(
        items.filter((e) => e.date.getTime() >= start && e.date.getTime() < start + DAY_MS).map((e) => e.score)
      );
      return {
        label: SHORT_DAYS[new Date(start).getDay()],
        avg: a,
        color: a !== null ? catOf(Math.round(a)).color : undefined,
        isToday: i === 6,
      };
    });

    const lowShare = last7.length ? last7.filter((e) => e.score <= 4).length / last7.length : 0;

    return { total, overallAvg, delta, streak, dominant, week, lowShare, last7Count: last7.length, catOf };
  }, [entries, categories]);

  const shell = "flex h-full flex-col gap-4 rounded-[2rem] border border-gray-100 bg-white p-5 shadow-sm xl:p-6";

  if (loading) {
    return <div className={`${shell} items-center justify-center text-sm text-ink-muted`}>Menghitung statistik...</div>;
  }

  if (data.total === 0) {
    return (
      <div className={`${shell} items-center justify-center text-center`}>
        <BarChart3 className="h-7 w-7 text-primary" />
        <p className="text-base font-semibold text-ink">Belum ada statistik</p>
        <p className="max-w-xs text-sm text-ink-muted">Isi mood pertamamu, lalu akuarium terisi dan analisis muncul di sini.</p>
      </div>
    );
  }

  const { overallAvg, delta, dominant } = data;
  const avgCat = overallAvg !== null ? data.catOf(Math.round(overallAvg)) : undefined;

  // Analisis singkat: maksimal 2 kalimat
  const trend =
    delta === null
      ? "Terus isi mood tiap hari agar tren mingguanmu terlihat."
      : delta >= 0.7
      ? "Moodmu membaik dibanding minggu lalu."
      : delta <= -0.7
      ? "Moodmu sedikit menurun dibanding minggu lalu."
      : "Moodmu relatif stabil dibanding minggu lalu.";
  const common =
    dominant && dominant.count > 0 ? `Paling sering kamu rasakan: ${dominant.emoji} ${dominant.label}.` : "";
  const needsCare = data.lowShare >= 0.4 && data.last7Count >= 3;

  return (
    <div className={shell}>
      <h3 className="flex items-center justify-center gap-2 text-center text-base font-semibold text-gray-700 sm:text-lg">
        <BarChart3 className="h-4 w-4 text-primary" /> Statistik Mood
      </h3>

      {/* 3 ANGKA UTAMA */}
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Catatan" value={String(data.total)} />
        <Stat label="Rata-rata" value={overallAvg !== null ? overallAvg.toFixed(1) : "-"} sub={avgCat?.emoji} />
        <Stat label="Streak" value={`${data.streak} hr`} sub="🔥" />
      </div>

      {/* GRAFIK 7 HARI */}
      <div>
        <div className="flex h-20 items-end gap-1.5">
          {data.week.map((d, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1" title={d.avg !== null ? `Rata-rata ${d.avg.toFixed(1)}` : "Belum ada catatan"}>
              <div className="flex h-14 w-full items-end">
                <div
                  className="w-full rounded-t-md transition-all duration-700"
                  style={{
                    height: d.avg !== null ? `${Math.max(10, (d.avg / 10) * 100)}%` : "8%",
                    backgroundColor: d.color ?? "#e5e7eb",
                  }}
                />
              </div>
              <span className={`text-[10px] ${d.isToday ? "font-bold text-primary" : "text-ink-muted"}`}>{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ANALISIS SINGKAT */}
      <div className="rounded-2xl bg-primary-bg/70 p-4">
        <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
          <Sparkles className="h-3.5 w-3.5" /> Analisis singkat
        </p>
        <p className="text-sm leading-relaxed text-gray-600">
          {trend} {common}
        </p>
        {needsCare && (
          <p className="mt-2 text-sm leading-relaxed text-rose-500">
            Beberapa hari terakhir terasa berat. Coba istirahat sejenak atau ngobrol dengan Kawan Psikara.
          </p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-slate-50/70 px-3 py-2.5 text-center">
      <div className="text-[11px] font-medium text-ink-muted">{label}</div>
      <div className="text-xl font-bold text-ink">
        {value} {sub && <span className="text-base">{sub}</span>}
      </div>
    </div>
  );
}