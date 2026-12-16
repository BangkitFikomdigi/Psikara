"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { Card } from "@/components/ui/card";
import { BookHeart, ClipboardCheck } from "lucide-react";
import { tests, type TestId } from "@/lib/screening-data";
import { InteractiveAquarium } from "./interactive-aquarium";
import { MoodInsights } from "./mood-insights";

type Entry = {
  id: string;
  mood_score: number;
  stress_score: number;
  sleep_score: number;
  note: string | null;
  created_at: string;
};

type ScreeningResult = {
  id: string;
  test_id: TestId;
  total_score: number;
  severity: string;
  created_at: string;
};

export default function DashboardHome() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<ScreeningResult[]>([]);
  const [loadingResults, setLoadingResults] = useState(true);

  useEffect(() => {
    fetchEntries();
    fetchResults();
  }, []);

  async function fetchResults() {
    try {
      const res = await fetch("/api/screening");
      const data = await res.json();
      setResults(data.results || []);
    } catch (error) {
      console.error("Gagal fetch hasil tes:", error);
    } finally {
      setLoadingResults(false);
    }
  }

  async function fetchEntries() {
    try {
      const res = await fetch("/api/diary");
      const data = await res.json();
      setEntries(data.entries || []);
    } catch (error) {
      console.error("Gagal fetch entries:", error);
    } finally {
      setLoading(false);
    }
  }

  const savedMoodCount = entries?.length ?? 0;

  // Kategori mood berdasarkan skor 0–10 (skala yang sama dipakai di halaman Diary)
  // "color" dipakai untuk lapisan air di akuarium & warna kalender, biar konsisten satu sama lain.
  const moodCategories = [
    { label: "Sangat Sedih", emoji: "😭", min: 0, max: 2, ring: "border-purple-200", text: "text-purple-500", color: "#8b5cf6" },
    { label: "Sedih", emoji: "😢", min: 3, max: 4, ring: "border-blue-200", text: "text-blue-500", color: "#3b82f6" },
    { label: "Netral", emoji: "😐", min: 5, max: 6, ring: "border-gray-200", text: "text-gray-500", color: "#9ca3af" },
    { label: "Bahagia", emoji: "😌", min: 7, max: 8, ring: "border-green-200", text: "text-green-500", color: "#22c55e" },
    { label: "Sangat Bahagia", emoji: "🥰", min: 9, max: 10, ring: "border-yellow-200", text: "text-yellow-500", color: "#eab308" },
  ];
  const categoryOf = (score: number) =>
    moodCategories.find((c) => score >= c.min && score <= c.max) ?? moodCategories[2];

  // Emoji & ekspresi mood terakhir yang ditambahkan (entri paling baru)
  const lastCategory = entries && entries.length > 0 ? categoryOf(entries[0].mood_score ?? 5) : undefined;
  const lastMoodExpression: "senang" | "netral" | "sedih" | undefined = lastCategory
    ? lastCategory.label === "Bahagia" || lastCategory.label === "Sangat Bahagia"
      ? "senang"
      : lastCategory.label === "Sedih" || lastCategory.label === "Sangat Sedih"
      ? "sedih"
      : "netral"
    : undefined;

  // Warna tiap mood yang pernah ditambahkan, diurutkan dari yang PALING LAMA ke PALING BARU,
  // supaya di akuarium tiap mood jadi lapisan warna sendiri yang menumpuk (bukan hanya warna terakhir).
  const moodColors: string[] = (entries ?? [])
    .slice()
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((e) => categoryOf(e.mood_score ?? 5).color);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Minggu
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = now.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  const calendarCells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const weekDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  // Warna mood per tanggal di bulan berjalan, diurutkan lama -> baru per hari,
  // supaya jika ada beberapa mood di hari yang sama, warnanya ikut menumpuk (tidak hanya warna terakhir).
  const moodColorsByDay: Record<number, string[]> = {};
  (entries ?? [])
    .filter((e) => {
      const d = new Date(e.created_at);
      return d.getFullYear() === year && d.getMonth() === month;
    })
    .slice()
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .forEach((e) => {
      const day = new Date(e.created_at).getDate();
      const color = categoryOf(e.mood_score ?? 5).color;
      (moodColorsByDay[day] ??= []).push(color);
    });

  const daysLogged = Object.keys(moodColorsByDay).length;
  const entriesThisMonth = Object.values(moodColorsByDay).reduce((n, c) => n + c.length, 0);

  // Bangun style tumpukan warna untuk satu sel kalender.
  function buildDayStackStyle(colors?: string[]): CSSProperties | undefined {
    if (!colors || colors.length === 0) return undefined;
    if (colors.length === 1) return { backgroundColor: colors[0] };
    const step = 100 / colors.length;
    const stops = colors.map((c, i) => `${c} ${i * step}%, ${c} ${(i + 1) * step}%`).join(", ");
    return { backgroundImage: `linear-gradient(to top, ${stops})` };
  }

  return (
    <div className="space-y-6">
      {/* ================= BARIS 1: MOOD + KALENDER ================= */}
      <div className="grid gap-4 lg:grid-cols-3 items-stretch">

        {/* MOOD TRACKER */}
        <Card className="lg:col-span-2 border-none p-4 sm:p-6 shadow-softLg transition-all duration-300 ease-out motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 bg-white/50 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-6 xl:flex-row xl:items-center xl:justify-between">

            {/* SISI KIRI: Karakter Bola Air Bulat & Total Data */}
            <div className="flex w-full flex-col items-center justify-center gap-4 xl:w-1/3">

              <Link href="/dashboard/diary" aria-label="Isi mood sekarang">
                <InteractiveAquarium
                  totalMoods={savedMoodCount}
                  lastMoodExpression={lastMoodExpression}
                  moodColors={moodColors}
                />
              </Link>

              <Link href="/dashboard/diary">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition-transform duration-200 ease-out hover:scale-105 active:scale-95">
                  + Isi Mood
                </span>
              </Link>
            </div>

            {/* SISI KANAN: Statistik & analisis singkat */}
            <div className="w-full xl:w-2/3">
              <MoodInsights entries={entries} categories={moodCategories} loading={loading} />
            </div>

          </div>
        </Card>

        {/* KALENDER */}
        <Card className="flex flex-col border-none p-5 shadow-sm sm:p-6">
          <div className="mb-1 flex items-center justify-between">
            <div className="text-base font-bold capitalize text-ink">{monthName}</div>
            <div className="rounded-full bg-primary-bg px-2.5 py-1 text-[11px] font-semibold text-primary">
              {daysLogged} hari tercatat
            </div>
          </div>
          <p className="mb-4 text-xs text-ink-muted">
            {entriesThisMonth > 0
              ? `${entriesThisMonth} catatan mood bulan ini`
              : "Belum ada catatan bulan ini"}
          </p>

          {/* Grid tanggal: baris ikut meregang supaya kartu terisi penuh */}
          <div className="grid flex-1 grid-cols-7 auto-rows-fr gap-y-1 text-center">
            {weekDays.map((d) => (
              <div key={d} className="pb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                {d}
              </div>
            ))}
            {calendarCells.map((day, idx) => {
              const dayColors = day ? moodColorsByDay[day] : undefined;
              const hasMood = !!dayColors?.length;
              return (
                <div key={idx} className="flex items-center justify-center">
                  {day && (
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition-all ${
                        hasMood
                          ? "font-bold text-white shadow-sm"
                          : day === todayDate
                          ? "bg-primary font-bold text-white"
                          : "text-ink-muted hover:bg-primary-bg"
                      } ${day === todayDate ? "ring-2 ring-primary ring-offset-2" : ""}`}
                      style={{
                        ...buildDayStackStyle(dayColors),
                        ...(hasMood ? { textShadow: "0 1px 2px rgba(0,0,0,0.35)" } : {}),
                      }}
                      title={hasMood ? `${dayColors!.length} mood tercatat` : undefined}
                    >
                      {day}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Keterangan warna mood */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-gray-100 pt-4">
            {moodCategories.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.label}
              </span>
            ))}
          </div>
        </Card>
      </div>

      {/* ================= BARIS 2: RIWAYAT JURNAL + RIWAYAT HASIL TES ================= */}
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        {/* RIWAYAT JURNAL */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-ink sm:text-xl">Riwayat Jurnal</h3>
            <Link href="/dashboard/diary" className="text-sm font-semibold text-primary hover:underline">
              Lihat Semua
            </Link>
          </div>

          <Card className="border-none p-5 shadow-sm sm:p-6">
            {loading ? (
              <p className="py-6 text-center text-sm text-ink-muted">Memuat riwayat jurnal...</p>
            ) : entries.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-lighter bg-primary-bg/40 px-6 py-8 text-center">
                <BookHeart className="h-7 w-7 text-primary" />
                <p className="text-base font-semibold text-ink">Belum ada jurnal</p>
                <p className="max-w-xs text-sm text-ink-muted">
                  Catatan moodmu akan muncul di sini setelah kamu mengisi diary.
                </p>
                <Link href="/dashboard/diary" className="mt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-secondary px-5 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition-transform duration-200 ease-out hover:scale-105 active:scale-95">
                    + Isi Jurnal
                  </span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {entries.slice(0, 5).map((e) => {
                  const cat = categoryOf(e.mood_score ?? 5);
                  const date = new Date(e.created_at);
                  return (
                    <div key={e.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="text-xl leading-none">{cat.emoji}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-semibold ${cat.text}`}>{cat.label}</span>
                          <span className="text-xs text-ink-muted">
                            {date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                            {" · "}
                            {date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        {e.note && <p className="mt-1 text-sm text-ink-muted">{e.note}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* RIWAYAT HASIL TES */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-ink sm:text-xl">Riwayat Hasil Tes</h3>
            <Link href="/dashboard/screening" className="text-sm font-semibold text-primary hover:underline">
              Lihat Semua
            </Link>
          </div>

          <Card className="border-none p-5 shadow-sm sm:p-6">
            {loadingResults ? (
              <p className="py-6 text-center text-sm text-ink-muted">Memuat hasil tes...</p>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-lighter bg-primary-bg/40 px-6 py-8 text-center">
                <ClipboardCheck className="h-7 w-7 text-primary" />
                <p className="text-base font-semibold text-ink">Belum ada hasil tes</p>
                <p className="max-w-xs text-sm text-ink-muted">
                  Hasil tes screening PHQ-9 dan GAD-7 akan muncul di sini.
                </p>
                <Link href="/dashboard/screening" className="mt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-secondary px-5 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition-transform duration-200 ease-out hover:scale-105 active:scale-95">
                    + Mulai Tes
                  </span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {results.slice(0, 5).map((r) => {
                  const t = tests[r.test_id];
                  const ranges = t?.ranges ?? [];
                  const maxScore = ranges.length ? ranges[ranges.length - 1].max : 0;
                  const color = ranges.find((x) => x.label === r.severity)?.color ?? "#9ca3af";
                  const date = new Date(r.created_at);
                  return (
                    <div key={r.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="text-xl leading-none">{t?.emoji ?? "📋"}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-ink">
                            {t?.title ?? r.test_id.toUpperCase()}
                            <span className="ml-1.5 font-normal text-ink-muted">{t?.subtitle}</span>
                          </span>
                          <span className="shrink-0 text-xs text-ink-muted">
                            {date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                            style={{ backgroundColor: color }}
                          >
                            {r.severity}
                          </span>
                          <span className="text-xs text-ink-muted">
                            Skor {r.total_score}
                            {maxScore ? `/${maxScore}` : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* QUICK LINKS */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed border-primary-light bg-primary-bg p-4 text-xs text-ink-muted transition-colors duration-300 hover:border-primary/50 mt-4">
        {loading ? (
          <span>Memuat data...</span>
        ) : (entries?.length ?? 0) === 0 ? (
          <span>
            Belum ada data mood. Isi Diary Mood untuk mulai melihat dashboard terisi.
          </span>
        ) : (
          <span>
            Statistik dihitung dari {entries.length} catatan mood terakhir.
          </span>
        )}
      </div>
    </div>
  );
}